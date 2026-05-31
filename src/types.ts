export type UserRole = 'sysadmin' | 'recruiter' | 'engineer' | 'admin2' | 'dashboard';

export interface Profile {
  id: string;
  username: string;
  role: UserRole;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  created_at: string;
}

export interface ProjectCompany {
  id: string;
  project_id: string;
  company_id: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface ProjectQuota {
  id: string;
  project_id: string;
  category_id: string;
  max_quota: number;
  created_at: string;
}

export type WorkerState = 'pending' | 'active';

export interface Worker {
  id: string;
  name: string;
  passport: string;
  category: string; // references category.name
  project_id: string;
  supply_company_id: string;
  sending_batch: string | null;
  visa_doc_date: string | null; // Date matching 'YYYY-MM-DD' or null
  state: WorkerState;
  doc_upload_wa: 'Yes' | 'No';
  last_updated: string | null; // Date matching 'YYYY-MM-DD'
  status: string; // dropdown status values
  bureau: string; // dropdown bureau values
  final_status: string; // dropdown final_status values
  created_at: string;
}

export interface DropdownOption {
  id: string;
  field: 'status' | 'bureau' | 'final_status';
  value: string;
  created_at: string;
}
