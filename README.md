# Worker Deployment Tracker — System Setup & Deployment Guide

This repository contains the complete codebase for a highly secure, role-based, multi-project **Worker Deployment Tracker** application designed to replace manual spreadsheet processes with automated quota gates, operations stage tracking, and real-time dashboard analytics.

---

## 🛠️ Tech Stack & Architecture

- **Frontend Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Database & API Layer:** Supabase (PostgreSQL, hosted auth system, Auto-REST, PostgreSQL Realtime)
- **Styling:** Tailwind CSS using custom warm terracotta editorial design tokens
- **Excel/CSV Exports:** SheetJS (`xlsx`) for client-side viewport exports

---

## 🚀 Setup & Deployment Instructions

Follow these step-by-step instructions to get the application fully deployed:

### Step 1: Set Up Supabase Project

1. Go to [Supabase](https://supabase.com) and create a new project.
2. Once the project is active, open the **SQL Editor** in the left sidebar.
3. Click **New Query**, copy the complete contents of `schema.sql` (located in the root of this workspace), and paste it into the editor.
4. Click **Run** to execute the script. This will scaffold:
   - All relational tables (`profiles`, `projects`, `companies`, `project_companies`, `categories`, `project_quotas`, `dropdown_options`, `workers`).
   - Performance indexing and foreign key locks.
   - The `project_category_vacancy` view tracking category quotas.
   - The PostgreSQL triggers (auto-stamping changes, blocking engineer activations when remaining quota drops to 0).
   - Strict Row Level Security (RLS) policies enforcing multi-role permissions.
   - Pre-populated selection options for status drop-downs and global categories.

### Step 2: Configure Supabase Auth Settings

1. In Supabase, navigate to **Project Settings** -> **Authentication**.
2. **Disable** "Confirm email" to support immediate credential registration.
3. Since our user profiles are matched Relational-style via usernames (e.g. `username` -> `username@workerdeploy.local` email), employees log in using their simple username and password in our custom login page.

### Step 3: Stand Up Your Initial Admin Account

In order to log in as the System Admin (`sysadmin`) to set up initial projects, quotas, and other employee accounts, run the following SQL command inside the Supabase SQL editor:

```sql
-- 1. Create a virtual auth user for the administrator in Supabase Auth (Replace password and UUID)
-- Note: It is best to create the user directly via standard Supabase Auth UI or through
-- our signup server action. Alternatively, run this SQL insert into the public profiles:
INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, email_confirmed_at)
VALUES (
  '00000000-0000-0000-0000-000000000000', -- Generate any valid UUID
  'admin@workerdeploy.local',
  crypt('AdminPassword123', gen_salt('bf')), -- Your desired password
  '{"role": "sysadmin"}',
  now()
);

-- 2. Insert into the public profiles table
INSERT INTO public.profiles (id, username, role)
VALUES ('00000000-0000-0000-0000-000000000000', 'admin', 'sysadmin');
```

Once the admin account is active, log in as `admin` / `AdminPassword123` to start creating projects, adding companies, defining quotas, and creating other employee profiles!

### Step 4: Configure Environment Variables

Create a `.env.local` file in the root of your Next.js project containing your Supabase endpoint and public anon key:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

### Step 5: Run the Project Locally

To run the Next.js development server locally:

1. Install dependencies:
   ```bash
   npm install
   ```
2. Launch dev server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your web browser.

### Step 6: Deploy to Vercel

1. Push your code repository to GitHub, GitLab, or Bitbucket.
2. Log in to [Vercel](https://vercel.com) and click **Add New** -> **Project**.
3. Import your repository.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy**. Vercel will build, optimize, and serve your app.

---

## 🔒 Security & Role Overview

The system strictly locks screens, fields, and operations based on five login types:

1. **System Admin (`sysadmin`):** Full database access. Manages projects, recruiting companies, category quotas, dropdown choices, and creates/deletes employee accounts.
2. **Recruiter (`recruiter`):** Can bulk-intake pending candidates (saves as `pending`, does not deduct quota). Updates `bureau` status (Complete / Reject) for workers whose visa status has been approved.
3. **Engineer (`engineer`):** The quota gatekeeper. Can approve pending candidates by entering the `sending_batch` batch identifier, which stamps `visa_doc_date` to today, activates the worker, and deducts 1 from the project category quota. **Approvals are automatically blocked if quota remaining reaches 0.**
4. **Operations / Admin2 (`admin2`):** Updates active workers over time, including uploading WA documents (`doc_upload_wa` stamps current date in `last_updated`), progressing Visa Status, and setting Final Status (Booked, Arrived).
5. **Dashboard (`dashboard`):** Read-only overview. Displays live funnel pipelines, category progress indicators, and exports data grids to Excel/CSV using SheetJS.
