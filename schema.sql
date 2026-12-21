-- School Management System
-- PostgreSQL / Supabase compatible schema with Pakistani seed data (PKR Rs.)

-- 1. Users (RBAC: admin, clerk/reception, teacher)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Dr. Tariq Mehmood',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'clerk', 'teacher')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Classes & Sections
CREATE TABLE IF NOT EXISTS classes (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('playgroup', 'nursery', 'prep', 'class1-10')),
  section TEXT NOT NULL DEFAULT 'A',
  monthly_fee INTEGER NOT NULL DEFAULT 18500,
  annual_fund INTEGER NOT NULL DEFAULT 12000
);

-- 3. Bus Routes
CREATE TABLE IF NOT EXISTS routes (
  id TEXT PRIMARY KEY,
  vehicle_label TEXT NOT NULL,
  route_title TEXT NOT NULL,
  driver_name TEXT NOT NULL,
  driver_phone TEXT NOT NULL,
  base_student_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Students & Admissions
CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  roll_no TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  father_name TEXT NOT NULL,
  class_id INTEGER REFERENCES classes(id) ON DELETE SET NULL,
  class_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('playgroup', 'nursery', 'prep', 'class1-10')),
  phone TEXT NOT NULL,
  monthly_fee INTEGER NOT NULL DEFAULT 18500,
  annual_fund_amount INTEGER NOT NULL DEFAULT 12000,
  annual_fund_due INTEGER NOT NULL DEFAULT 0,
  annual_fund_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (annual_fund_status IN ('paid', 'unpaid')),
  monthly_fee_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (monthly_fee_status IN ('paid', 'unpaid')),
  bus_route_id TEXT REFERENCES routes(id) ON DELETE SET NULL,
  last_payment_date TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Fee Payments Ledger
CREATE TABLE IF NOT EXISTS fee_payments (
  id SERIAL PRIMARY KEY,
  receipt_no TEXT NOT NULL UNIQUE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  billing_month TEXT NOT NULL,
  tuition_amount INTEGER NOT NULL,
  annual_fund_paid INTEGER NOT NULL DEFAULT 0,
  total_paid INTEGER NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'Cash',
  payment_date TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Staff Directory
CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  joining_date TEXT NOT NULL,
  base_salary INTEGER NOT NULL,
  deduction INTEGER NOT NULL DEFAULT 0,
  status_tag TEXT NOT NULL DEFAULT 'Active' CHECK (status_tag IN ('Active', 'Upgraded', 'Terminated')),
  payroll_status TEXT NOT NULL DEFAULT 'pending' CHECK (payroll_status IN ('paid', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Staff Salary Payments
CREATE TABLE IF NOT EXISTS salary_payments (
  id SERIAL PRIMARY KEY,
  staff_id TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  payroll_month TEXT NOT NULL,
  base_salary INTEGER NOT NULL,
  deduction INTEGER NOT NULL DEFAULT 0,
  net_paid INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('paid', 'pending')),
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Daily Attendance Records
CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  attendance_date TEXT NOT NULL DEFAULT '2026-12-21',
  roll TEXT NOT NULL,
  student_name TEXT NOT NULL,
  parent_line TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'P' CHECK (status IN ('P', 'A', 'L')),
  leave_type TEXT,
  leave_duration TEXT,
  leave_reason TEXT,
  synced_at TIMESTAMPTZ,
  UNIQUE (attendance_date, roll)
);

-- 9. Notices, Calendar & Events
CREATE TABLE IF NOT EXISTS notices (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('urgent', 'exam', 'holiday', 'event')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  date_label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- School operational settings (OPEN / CLOSED status banner)
CREATE TABLE IF NOT EXISTS school_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- Pakistani Seed Data (PKR Rs.)
-- ==========================================

INSERT INTO users (uid, email, full_name, role) VALUES
  ('demo-admin-uid', 'principal@school.edu', 'Dr. Tariq Mehmood', 'admin'),
  ('demo-clerk-uid', 'clerk@school.edu', 'Adeel Riaz', 'clerk'),
  ('demo-teacher-uid', 'teacher@school.edu', 'Prof. Nadia Hussain', 'teacher')
ON CONFLICT (uid) DO NOTHING;

INSERT INTO classes (name, category, section, monthly_fee, annual_fund) VALUES
  ('Playgroup-A', 'playgroup', 'A', 13500, 10000),
  ('Nursery-B', 'nursery', 'B', 14000, 10000),
  ('Prep-A', 'prep', 'A', 14500, 10000),
  ('Class 5-A', 'class1-10', 'A', 15500, 10000),
  ('Class 6-B', 'class1-10', 'B', 16500, 10000),
  ('Class 8-A', 'class1-10', 'A', 18500, 12000),
  ('Class 9-A', 'class1-10', 'A', 19500, 12000),
  ('Class 10-B', 'class1-10', 'B', 22000, 12000)
ON CONFLICT (name) DO NOTHING;

INSERT INTO routes (id, vehicle_label, route_title, driver_name, driver_phone, base_student_count) VALUES
  ('route-1', 'Van #01 - Hiace', 'Bahria Town → Main Campus', 'Muhammad Imran', '0300-4412890', 16),
  ('route-2', 'Van #02 - Coaster', 'DHA Phase 1–4 → Main Campus', 'Rashid Mehmood', '0321-7789234', 23),
  ('route-3', 'Van #03 - Hiace', 'Model Town & Gulberg → Main Campus', 'Tariq Aziz', '0333-5120987', 15),
  ('route-4', 'Bus #04 - Coaster', 'Johar Town & Wapda Town → Main Campus', 'Khalid Pervez', '0345-6634120', 25),
  ('route-5', 'Van #05 - Bolan', 'Cantt & Cavalry Ground → Main Campus', 'Naveed Akhtar', '0301-8890412', 11),
  ('route-6', 'Van #06 - Hiace', 'Garden Town & Muslim Town → Main Campus', 'Zahid Hussain', '0312-3345678', 17)
ON CONFLICT (id) DO NOTHING;

INSERT INTO students (id, roll_no, name, father_name, class_name, category, phone, monthly_fee, annual_fund_amount, annual_fund_due, annual_fund_status, monthly_fee_status, bus_route_id, last_payment_date) VALUES
  ('stu-1', '#2026-0412', 'Ayesha Khan', 'Salman Khan', 'Class 8-A', 'class1-10', '0300-4128901', 18500, 12000, 0, 'paid', 'paid', 'route-1', 'Dec 21, 2026'),
  ('stu-2', '#2026-0189', 'Hamza Raza', 'Asif Raza', 'Class 10-B', 'class1-10', '0321-8845120', 22000, 12000, 12000, 'unpaid', 'unpaid', 'route-2', NULL),
  ('stu-3', '#2026-0604', 'Maryam Ali', 'Kamran Ali', 'Playgroup-A', 'playgroup', '0333-9012344', 13500, 10000, 0, 'paid', 'paid', 'route-3', 'Dec 18, 2026'),
  ('stu-4', '#2026-0571', 'Zainab Imran', 'Imran Qureshi', 'Nursery-B', 'nursery', '0345-5521098', 14000, 10000, 0, 'paid', 'paid', 'route-4', 'Dec 19, 2026'),
  ('stu-5', '#2026-0538', 'Usman Farooq', 'Farooq Hassan', 'Prep-A', 'prep', '0301-7734210', 14500, 10000, 10000, 'unpaid', 'unpaid', 'route-5', NULL),
  ('stu-6', '#2026-0305', 'Bilal Ahmed', 'Nadeem Ahmed', 'Class 9-A', 'class1-10', '0312-6619043', 19500, 12000, 0, 'paid', 'paid', 'route-6', 'Dec 15, 2026'),
  ('stu-7', '#2026-0478', 'Fatima Noor', 'Waqar Noor', 'Class 6-B', 'class1-10', '0302-9914231', 16500, 10000, 5000, 'unpaid', 'unpaid', 'route-1', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO fee_payments (receipt_no, student_id, billing_month, tuition_amount, annual_fund_paid, total_paid, payment_method, payment_date) VALUES
  ('#REC-1212', 'stu-1', '2026-12', 18500, 0, 18500, 'Cash', 'Dec 21, 2026'),
  ('#REC-1204', 'stu-3', '2026-12', 13500, 0, 13500, 'Bank Transfer', 'Dec 18, 2026'),
  ('#REC-1271', 'stu-4', '2026-12', 14000, 0, 14000, 'JazzCash', 'Dec 19, 2026'),
  ('#REC-1205', 'stu-6', '2026-12', 19500, 0, 19500, 'Cash', 'Dec 15, 2026')
ON CONFLICT (receipt_no) DO NOTHING;

INSERT INTO staff (id, name, role, joining_date, base_salary, deduction, status_tag, payroll_status) VALUES
  ('stf-1', 'Prof. Nadia Hussain', 'Senior Mathematics', 'Aug 14, 2021', 75000, 5000, 'Active', 'pending'),
  ('stf-2', 'Sajid Mahmood', 'Physics & Computer', 'Mar 02, 2020', 82000, 0, 'Upgraded', 'paid'),
  ('stf-3', 'Hina Javed', 'English Literature', 'Jan 10, 2023', 64000, 4000, 'Active', 'pending'),
  ('stf-4', 'Adeel Riaz', 'Front-Office Clerk', 'Sep 01, 2022', 48000, 0, 'Active', 'paid'),
  ('stf-5', 'Faisal Qadir', 'Chemistry Lab', 'May 18, 2019', 58000, 8000, 'Terminated', 'paid')
ON CONFLICT (id) DO NOTHING;

INSERT INTO salary_payments (staff_id, payroll_month, base_salary, deduction, net_paid, status) VALUES
  ('stf-2', '2026-12', 82000, 0, 82000, 'paid'),
  ('stf-4', '2026-12', 48000, 0, 48000, 'paid'),
  ('stf-5', '2026-12', 58000, 8000, 50000, 'paid');

INSERT INTO attendance (attendance_date, roll, student_name, parent_line, status, leave_type, leave_duration, leave_reason) VALUES
  ('2026-12-21', '01', 'Hamza Tariq', 'S/O Tariq Mahmood', 'P', NULL, NULL, NULL),
  ('2026-12-21', '02', 'Zainab Fatima', 'D/O Kamran Qureshi', 'A', NULL, NULL, NULL),
  ('2026-12-21', '03', 'Bilal Ahmed', 'S/O Sohail Ahmed', 'P', NULL, NULL, NULL),
  ('2026-12-21', '04', 'Ayesha Siddiqui', 'D/O Naveed Siddiqui', 'P', NULL, NULL, NULL),
  ('2026-12-21', '05', 'Usman Ali', 'S/O Farooq Ali', 'A', NULL, NULL, NULL),
  ('2026-12-21', '06', 'Hira Nawaz', 'D/O Khalid Nawaz', 'L', 'Sick Leave', '1 Day (21 Dec)', 'Fever — parent called office'),
  ('2026-12-21', '07', 'Saadullah Khan', 'S/O Tariq Khan', 'A', NULL, NULL, NULL),
  ('2026-12-21', '08', 'Mariam Raza', 'D/O Hasan Raza', 'P', NULL, NULL, NULL),
  ('2026-12-21', '09', 'Daniyal Hussain', 'S/O Altaf Hussain', 'A', NULL, NULL, NULL),
  ('2026-12-21', '10', 'Fatima Noor', 'D/O Waqar Noor', 'L', NULL, NULL, NULL)
ON CONFLICT (attendance_date, roll) DO NOTHING;

INSERT INTO notices (id, category, title, description, date_label) VALUES
  ('not-1', 'urgent', 'Winter Fog Timing Adjustment', 'Due to dense morning fog, school gates will open at 8:30 AM from Dec 22 until further notice. Bus routes will depart 30 minutes later.', 'Dec 21, 2026'),
  ('not-2', 'exam', 'Mid-Term Exam Date Sheet (Classes 1–10)', 'Mid-term assessments begin January 12, 2027. Roll number slips will be issued to students with cleared December tuition.', 'Jan 12 – Jan 22, 2027'),
  ('not-3', 'holiday', 'Winter Vacation Break', 'Campus remains closed for winter break from Dec 25 through Jan 3. Front-office fee counter stays open 9:00 AM – 1:00 PM on weekdays.', 'Dec 25, 2026 – Jan 03, 2027'),
  ('not-4', 'event', 'Annual Prize Distribution & Science Fair', 'Parents are invited to the Main Auditorium at 10:00 AM for student science exhibits, awards, and cultural performances.', 'Feb 14, 2027')
ON CONFLICT (id) DO NOTHING;

INSERT INTO school_settings (key, value) VALUES
  ('school_open', 'true')
ON CONFLICT (key) DO NOTHING;
