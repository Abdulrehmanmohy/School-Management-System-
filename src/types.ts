export type UserRole = 'admin' | 'clerk' | 'teacher';

export type ScreenId =
  | 'login'
  | 'dashboard'
  | 'students'
  | 'fees'
  | 'staff'
  | 'transport'
  | 'notices'
  | 'attendance';

export type ClassCategory = 'playgroup' | 'nursery' | 'prep' | 'class1-10';

export type FeeStatus = 'paid' | 'unpaid';

export type StaffStatusTag = 'Active' | 'Upgraded' | 'Terminated';

export type PayrollStatus = 'paid' | 'pending';

export type NoticeCategory = 'urgent' | 'exam' | 'holiday' | 'event';

export type AttendanceStatus = 'P' | 'A' | 'L';

export interface StudentRecord {
  id: string;
  rollNo: string;
  name: string;
  initials: string;
  fatherName: string;
  className: string;
  category: ClassCategory;
  phone: string;
  monthlyFee: number;
  annualFundAmount: number;
  annualFundDue: number;
  annualFundStatus: FeeStatus;
  monthlyFeeStatus: FeeStatus;
  busRouteId: string;
  lastPaymentDate?: string;
}

export interface MonthlyCollectionPoint {
  month: string;
  invoiced: number;
  collected: number;
  isCurrent?: boolean;
}

export interface StaffRecord {
  id: string;
  name: string;
  initials: string;
  role: string;
  joiningDate: string;
  baseSalary: number;
  deduction: number;
  statusTag: StaffStatusTag;
  payrollStatus: PayrollStatus;
}

export interface BusRoute {
  id: string;
  vehicleLabel: string;
  routeTitle: string;
  driverName: string;
  driverPhone: string;
  baseStudentCount: number;
}

export interface NoticeRecord {
  id: string;
  category: NoticeCategory;
  title: string;
  description: string;
  dateLabel: string;
}

export interface AttendanceRecord {
  roll: string;
  name: string;
  parentLine: string;
  phone?: string;
  status: AttendanceStatus;
  leaveType?: string;
  leaveDuration?: string;
  leaveReason?: string;
}

export interface UserSession {
  role: UserRole;
  name: string;
  title: string;
  initials: string;
  email: string;
}
