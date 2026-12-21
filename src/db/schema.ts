import { integer, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default('Dr. Tariq Mehmood'),
  role: text('role').notNull().default('admin'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const classes = pgTable('classes', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  category: text('category').notNull(),
  section: text('section').notNull().default('A'),
  monthlyFee: integer('monthly_fee').notNull().default(18500),
  annualFund: integer('annual_fund').notNull().default(12000),
});

export const routes = pgTable('routes', {
  id: text('id').primaryKey(),
  vehicleLabel: text('vehicle_label').notNull(),
  routeTitle: text('route_title').notNull(),
  driverName: text('driver_name').notNull(),
  driverPhone: text('driver_phone').notNull(),
  baseStudentCount: integer('base_student_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const students = pgTable('students', {
  id: text('id').primaryKey(),
  rollNo: text('roll_no').notNull().unique(),
  name: text('name').notNull(),
  fatherName: text('father_name').notNull(),
  classId: integer('class_id').references(() => classes.id, { onDelete: 'set null' }),
  className: text('class_name').notNull(),
  category: text('category').notNull(),
  phone: text('phone').notNull(),
  monthlyFee: integer('monthly_fee').notNull().default(18500),
  annualFundAmount: integer('annual_fund_amount').notNull().default(12000),
  annualFundDue: integer('annual_fund_due').notNull().default(0),
  annualFundStatus: text('annual_fund_status').notNull().default('unpaid'),
  monthlyFeeStatus: text('monthly_fee_status').notNull().default('unpaid'),
  busRouteId: text('bus_route_id').references(() => routes.id, { onDelete: 'set null' }),
  lastPaymentDate: text('last_payment_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feePayments = pgTable('fee_payments', {
  id: serial('id').primaryKey(),
  receiptNo: text('receipt_no').notNull().unique(),
  studentId: text('student_id')
    .notNull()
    .references(() => students.id, { onDelete: 'cascade' }),
  billingMonth: text('billing_month').notNull(),
  tuitionAmount: integer('tuition_amount').notNull(),
  annualFundPaid: integer('annual_fund_paid').notNull().default(0),
  totalPaid: integer('total_paid').notNull(),
  paymentMethod: text('payment_method').notNull().default('Cash'),
  paymentDate: text('payment_date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const staff = pgTable('staff', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  joiningDate: text('joining_date').notNull(),
  baseSalary: integer('base_salary').notNull(),
  deduction: integer('deduction').notNull().default(0),
  statusTag: text('status_tag').notNull().default('Active'),
  payrollStatus: text('payroll_status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const salaryPayments = pgTable('salary_payments', {
  id: serial('id').primaryKey(),
  staffId: text('staff_id')
    .notNull()
    .references(() => staff.id, { onDelete: 'cascade' }),
  payrollMonth: text('payroll_month').notNull(),
  baseSalary: integer('base_salary').notNull(),
  deduction: integer('deduction').notNull().default(0),
  netPaid: integer('net_paid').notNull(),
  status: text('status').notNull().default('paid'),
  paidAt: timestamp('paid_at').defaultNow().notNull(),
});

export const attendance = pgTable(
  'attendance',
  {
    id: serial('id').primaryKey(),
    attendanceDate: text('attendance_date').notNull().default('2026-12-21'),
    roll: text('roll').notNull(),
    studentName: text('student_name').notNull(),
    parentLine: text('parent_line').notNull(),
    status: text('status').notNull().default('P'),
    leaveType: text('leave_type'),
    leaveDuration: text('leave_duration'),
    leaveReason: text('leave_reason'),
    syncedAt: timestamp('synced_at'),
  },
  (table) => [uniqueIndex('attendance_date_roll_idx').on(table.attendanceDate, table.roll)]
);

export const notices = pgTable('notices', {
  id: text('id').primaryKey(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  dateLabel: text('date_label').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const schoolSettings = pgTable('school_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
