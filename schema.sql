-- Database Schema for Worker Deployment Tracker

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLES

-- Profiles Table (Linked to Supabase Auth)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('recruiter', 'engineer', 'admin2', 'sysadmin', 'dashboard')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Projects Table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Recruiting / Supply Companies Table
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Project-Companies Association (Many-to-Many junction table)
CREATE TABLE project_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(project_id, company_id)
);

-- Categories Table (Global dictionary of job roles)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Project Category Quotas Table
CREATE TABLE project_quotas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE NOT NULL,
  max_quota INTEGER NOT NULL CHECK (max_quota >= 0) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(project_id, category_id)
);

-- Dropdown Option Lists Table
CREATE TABLE dropdown_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  field TEXT NOT NULL CHECK (field IN ('status', 'bureau', 'final_status')),
  value TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(field, value)
);

-- Workers Table
CREATE TABLE workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  passport TEXT UNIQUE NOT NULL CHECK (char_length(passport) >= 5),
  category TEXT REFERENCES categories(name) ON UPDATE CASCADE ON DELETE SET NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  supply_company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
  sending_batch TEXT,
  visa_doc_date DATE,
  state TEXT NOT NULL CHECK (state IN ('pending', 'active')) DEFAULT 'pending',
  doc_upload_wa TEXT NOT NULL CHECK (doc_upload_wa IN ('Yes', 'No')) DEFAULT 'No',
  last_updated DATE,
  status TEXT,
  bureau TEXT DEFAULT 'Pending',
  final_status TEXT DEFAULT 'Pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. INDEXES FOR PERFORMANCE
CREATE INDEX idx_workers_project ON workers(project_id);
CREATE INDEX idx_workers_company ON workers(supply_company_id);
CREATE INDEX idx_workers_category ON workers(category);
CREATE INDEX idx_workers_state ON workers(state);
CREATE INDEX idx_project_quotas_lookup ON project_quotas(project_id, category_id);

-- 4. VIEWS

-- Quota Vacancy View
CREATE OR REPLACE VIEW project_category_vacancy AS
SELECT 
  pq.project_id,
  p.name AS project_name,
  pq.category_id,
  cat.name AS category_name,
  pq.max_quota,
  COUNT(w.id) FILTER (WHERE w.state = 'active') AS active_count,
  GREATEST(0, pq.max_quota - COUNT(w.id) FILTER (WHERE w.state = 'active')) AS remaining
FROM project_quotas pq
JOIN projects p ON pq.project_id = p.id
JOIN categories cat ON pq.category_id = cat.id
LEFT JOIN workers w ON w.project_id = pq.project_id AND w.category = cat.name
GROUP BY pq.project_id, p.name, pq.category_id, cat.name, pq.max_quota;

-- 5. FUNCTIONS AND TRIGGERS

-- Auto-stamp last_updated on doc_upload_wa change
CREATE OR REPLACE FUNCTION trigger_stamp_worker_update()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') OR (OLD.doc_upload_wa IS DISTINCT FROM NEW.doc_upload_wa) THEN
    NEW.last_updated = CURRENT_DATE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER stamp_worker_update
BEFORE INSERT OR UPDATE OF doc_upload_wa ON workers
FOR EACH ROW EXECUTE FUNCTION trigger_stamp_worker_update();

-- Quota Enforcement Trigger
CREATE OR REPLACE FUNCTION trigger_enforce_worker_quota()
RETURNS TRIGGER AS $$
DECLARE
  v_remaining INTEGER;
  v_category_id UUID;
BEGIN
  -- We only run this quota check when a worker's state transitions to 'active'
  IF (NEW.state = 'active' AND (TG_OP = 'INSERT' OR OLD.state = 'pending')) THEN
    -- Find category UUID
    SELECT id INTO v_category_id FROM categories WHERE name = NEW.category;
    
    -- Read remaining vacancy
    SELECT remaining INTO v_remaining 
    FROM project_category_vacancy 
    WHERE project_id = NEW.project_id AND category_id = v_category_id;
    
    IF v_remaining IS NULL THEN
      RAISE EXCEPTION 'No quota configuration found for category % in this project. Please set quota in admin panel first.', NEW.category;
    ELSIF v_remaining <= 0 THEN
      RAISE EXCEPTION 'Quota limit reached (0 remaining) for category % in this project. Cannot activate worker.', NEW.category;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_worker_quota
BEFORE INSERT OR UPDATE OF state, category, project_id ON workers
FOR EACH ROW EXECUTE FUNCTION trigger_enforce_worker_quota();

-- 6. SECURITY & ROW LEVEL SECURITY (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE dropdown_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;

-- Helper Function to resolve current user's role from JWT metadata or profiles
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
DECLARE
  v_role TEXT;
BEGIN
  -- Retrieve role from profile cache using auth uid
  SELECT role INTO v_role FROM public.profiles WHERE id = auth.uid();
  RETURN v_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS POLICIES

-- Read access for all tables: any authenticated user
CREATE POLICY "Allow authenticated read on profiles" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on projects" ON projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on companies" ON companies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on project_companies" ON project_companies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on categories" ON categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on project_quotas" ON project_quotas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on dropdown_options" ON dropdown_options FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on workers" ON workers FOR SELECT TO authenticated USING (true);

-- System Admin (sysadmin) complete table access
CREATE POLICY "SysAdmin complete control on profiles" ON profiles FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');
CREATE POLICY "SysAdmin complete control on projects" ON projects FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');
CREATE POLICY "SysAdmin complete control on companies" ON companies FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');
CREATE POLICY "SysAdmin complete control on project_companies" ON project_companies FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');
CREATE POLICY "SysAdmin complete control on categories" ON categories FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');
CREATE POLICY "SysAdmin complete control on project_quotas" ON project_quotas FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');
CREATE POLICY "SysAdmin complete control on dropdown_options" ON dropdown_options FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');
CREATE POLICY "SysAdmin complete control on workers" ON workers FOR ALL TO authenticated USING (get_my_role() = 'sysadmin');

-- Recruiter Table Permissions: Insert Workers, and update specific fields (name, passport, category, bureau)
CREATE POLICY "Recruiter insert workers" ON workers FOR INSERT TO authenticated WITH CHECK (
  get_my_role() = 'recruiter' AND state = 'pending'
);
CREATE POLICY "Recruiter update workers" ON workers FOR UPDATE TO authenticated USING (
  get_my_role() = 'recruiter'
) WITH CHECK (
  -- Recruiters can only edit name/passport/category if worker is pending
  (state = 'pending' AND (
    NEW.sending_batch IS NOT DISTINCT FROM OLD.sending_batch AND
    NEW.visa_doc_date IS NOT DISTINCT FROM OLD.visa_doc_date AND
    NEW.state IS NOT DISTINCT FROM OLD.state AND
    NEW.doc_upload_wa IS NOT DISTINCT FROM OLD.doc_upload_wa AND
    NEW.status IS NOT DISTINCT FROM OLD.status AND
    NEW.final_status IS NOT DISTINCT FROM OLD.final_status
  ))
  OR
  -- Or if worker is active and status = 'Visa Approved (xpact)', recruiters can only update 'bureau'
  (state = 'active' AND OLD.status = 'Visa Approved (xpact)' AND (
    NEW.name = OLD.name AND
    NEW.passport = OLD.passport AND
    NEW.category = OLD.category AND
    NEW.project_id IS NOT DISTINCT FROM OLD.project_id AND
    NEW.supply_company_id IS NOT DISTINCT FROM OLD.supply_company_id AND
    NEW.sending_batch IS NOT DISTINCT FROM OLD.sending_batch AND
    NEW.visa_doc_date IS NOT DISTINCT FROM OLD.visa_doc_date AND
    NEW.state = OLD.state AND
    NEW.doc_upload_wa = OLD.doc_upload_wa AND
    NEW.status = OLD.status AND
    NEW.final_status = OLD.final_status
    -- NEW.bureau is allowed to change
  ))
);

-- Engineer Table Permissions: Approve workers (pending -> active) by entering sending_batch and stamping date
CREATE POLICY "Engineer approve workers" ON workers FOR UPDATE TO authenticated USING (
  get_my_role() = 'engineer'
) WITH CHECK (
  -- Engineers can only transition from pending -> active and update sending_batch / visa_doc_date
  OLD.state = 'pending' AND NEW.state = 'active' AND (
    NEW.name = OLD.name AND
    NEW.passport = OLD.passport AND
    NEW.category = OLD.category AND
    NEW.project_id IS NOT DISTINCT FROM OLD.project_id AND
    NEW.supply_company_id IS NOT DISTINCT FROM OLD.supply_company_id AND
    -- NEW.sending_batch can change
    NEW.visa_doc_date = CURRENT_DATE AND -- must stamp to today
    NEW.doc_upload_wa = OLD.doc_upload_wa AND
    NEW.status = OLD.status AND
    NEW.bureau = OLD.bureau AND
    NEW.final_status = OLD.final_status
  )
);

-- Admin2 (Operations) Table Permissions: Update active K-O fields
CREATE POLICY "Admin2 update active fields" ON workers FOR UPDATE TO authenticated USING (
  get_my_role() = 'admin2'
) WITH CHECK (
  -- Admin2 can only update active workers, and only modify: doc_upload_wa, status, final_status
  OLD.state = 'active' AND (
    NEW.name = OLD.name AND
    NEW.passport = OLD.passport AND
    NEW.category = OLD.category AND
    NEW.project_id IS NOT DISTINCT FROM OLD.project_id AND
    NEW.supply_company_id IS NOT DISTINCT FROM OLD.supply_company_id AND
    NEW.sending_batch IS NOT DISTINCT FROM OLD.sending_batch AND
    NEW.visa_doc_date IS NOT DISTINCT FROM OLD.visa_doc_date AND
    NEW.state = OLD.state AND
    -- NEW.doc_upload_wa can change
    -- NEW.status can change
    NEW.bureau = OLD.bureau AND -- Recruiters handle bureau
    -- NEW.final_status can change
    TRUE
  )
);

-- 7. DEFAULT DATA POPULATION (SEEDING SELECTIONS)
INSERT INTO dropdown_options (field, value) VALUES
  ('status', 'Pending'),
  ('status', 'Visa Approved (xpact)'),
  ('status', 'Visa Reject (xpact)'),
  ('status', 'Applied second time'),
  ('bureau', 'Pending'),
  ('bureau', 'Complete'),
  ('bureau', 'Reject'),
  ('final_status', 'Pending'),
  ('final_status', 'Booked'),
  ('final_status', 'Arrived')
ON CONFLICT DO NOTHING;

INSERT INTO categories (name) VALUES
  ('LABOUR'),
  ('MASON'),
  ('CARPENTER - SHUTTERING'),
  ('CARPENTER - FINISHING'),
  ('WALL PAINTER'),
  ('PLUMBER'),
  ('ELECTRICIAN'),
  ('STEEL FIXER'),
  ('RIGGER'),
  ('WELDER'),
  ('BOBCAT OPERATOR'),
  ('EXCAVATOR OPERATOR'),
  ('DRIVERS'),
  ('CLEANER'),
  ('COOK'),
  ('WATER RIGGER'),
  ('Asst. Civil Engineer'),
  ('Site Manager'),
  ('Technical Officer'),
  ('Technical Supervisor')
ON CONFLICT DO NOTHING;
