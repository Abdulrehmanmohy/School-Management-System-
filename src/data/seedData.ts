import type {
  AttendanceRecord,
  BusRoute,
  ClassCategory,
  MonthlyCollectionPoint,
  NoticeRecord,
  StaffRecord,
  StudentRecord,
} from '../types';

export const BASE_ENROLLED_OFFSET = 413; // + 7 seeded records = 420 Students
export const BASE_MONTHLY_INVOICED = 840000;
export const BASE_MONTHLY_COLLECTED = 710000;
export const BASE_PAID_COUNT = 382;
export const BASE_DEFAULTERS_COUNT = 38;
export const BASE_ANNUAL_FUND_DUE = 145000;
export const BASE_TUITION_PENDING = 130000;

export const BASE_STAFF_TOTAL_OFFSET = 17; // + 5 seeded records = 22 Staff
export const BASE_STAFF_PAID_OFFSET = 15; // + 3 paid seeded records = 18 Paid
export const BASE_STAFF_PENDING_OFFSET = 2; // + 2 pending seeded records = 4 Pending
export const BASE_STAFF_PAID_AMOUNT_OFFSET = 960000; // + (82k+48k+50k=180k) = 1,140,000
export const BASE_STAFF_PENDING_AMOUNT_OFFSET = 115000; // + (70k+60k=130k) = 245,000

export const BASE_ATTENDANCE_HIDDEN_PRESENT = 22; // + 10 visible = 32 Total

export const SEED_STUDENTS: StudentRecord[] = [
  {
    id: 'stu-1',
    rollNo: '#2026-0412',
    name: 'Ayesha Khan',
    initials: 'AK',
    fatherName: 'Salman Khan',
    className: 'Class 8-A',
    category: 'class1-10',
    phone: '0300-4128901',
    monthlyFee: 18500,
    annualFundAmount: 12000,
    annualFundDue: 0,
    annualFundStatus: 'paid',
    monthlyFeeStatus: 'paid',
    busRouteId: 'route-1',
    lastPaymentDate: 'Dec 21, 2026',
  },
  {
    id: 'stu-2',
    rollNo: '#2026-0189',
    name: 'Hamza Raza',
    initials: 'HR',
    fatherName: 'Asif Raza',
    className: 'Class 10-B',
    category: 'class1-10',
    phone: '0321-8845120',
    monthlyFee: 22000,
    annualFundAmount: 12000,
    annualFundDue: 12000,
    annualFundStatus: 'unpaid',
    monthlyFeeStatus: 'unpaid',
    busRouteId: 'route-2',
  },
  {
    id: 'stu-3',
    rollNo: '#2026-0604',
    name: 'Maryam Ali',
    initials: 'MA',
    fatherName: 'Kamran Ali',
    className: 'Playgroup-A',
    category: 'playgroup',
    phone: '0333-9012344',
    monthlyFee: 13500,
    annualFundAmount: 10000,
    annualFundDue: 0,
    annualFundStatus: 'paid',
    monthlyFeeStatus: 'paid',
    busRouteId: 'route-3',
    lastPaymentDate: 'Dec 18, 2026',
  },
  {
    id: 'stu-4',
    rollNo: '#2026-0571',
    name: 'Zainab Imran',
    initials: 'ZI',
    fatherName: 'Imran Qureshi',
    className: 'Nursery-B',
    category: 'nursery',
    phone: '0345-5521098',
    monthlyFee: 14000,
    annualFundAmount: 10000,
    annualFundDue: 0,
    annualFundStatus: 'paid',
    monthlyFeeStatus: 'paid',
    busRouteId: 'route-4',
    lastPaymentDate: 'Dec 19, 2026',
  },
  {
    id: 'stu-5',
    rollNo: '#2026-0538',
    name: 'Usman Farooq',
    initials: 'UF',
    fatherName: 'Farooq Hassan',
    className: 'Prep-A',
    category: 'prep',
    phone: '0301-7734210',
    monthlyFee: 14500,
    annualFundAmount: 10000,
    annualFundDue: 10000,
    annualFundStatus: 'unpaid',
    monthlyFeeStatus: 'unpaid',
    busRouteId: 'route-5',
  },
  {
    id: 'stu-6',
    rollNo: '#2026-0305',
    name: 'Bilal Ahmed',
    initials: 'BA',
    fatherName: 'Nadeem Ahmed',
    className: 'Class 9-A',
    category: 'class1-10',
    phone: '0312-6619043',
    monthlyFee: 19500,
    annualFundAmount: 12000,
    annualFundDue: 0,
    annualFundStatus: 'paid',
    monthlyFeeStatus: 'paid',
    busRouteId: 'route-6',
    lastPaymentDate: 'Dec 15, 2026',
  },
  {
    id: 'stu-7',
    rollNo: '#2026-0478',
    name: 'Fatima Noor',
    initials: 'FN',
    fatherName: 'Waqar Noor',
    className: 'Class 6-B',
    category: 'class1-10',
    phone: '0302-9914231',
    monthlyFee: 16500,
    annualFundAmount: 10000,
    annualFundDue: 5000,
    annualFundStatus: 'unpaid',
    monthlyFeeStatus: 'unpaid',
    busRouteId: 'route-1',
  },
];

export const SEED_RECENT_EXTRA_PAYMENTS = [
  {
    id: 'pay-extra-1',
    studentName: 'Zara Siddiqui',
    meta: 'Class 5-C · #2026-0524',
    amount: 15000,
    status: 'paid' as const,
  },
];

export const SEED_COLLECTION_SERIES: MonthlyCollectionPoint[] = [
  { month: 'Jul', invoiced: 810000, collected: 760000 },
  { month: 'Aug', invoiced: 825000, collected: 795000 },
  { month: 'Sep', invoiced: 835000, collected: 810000 },
  { month: 'Oct', invoiced: 820000, collected: 740000 },
  { month: 'Nov', invoiced: 840000, collected: 805000 },
  { month: 'Dec', invoiced: 840000, collected: 710000, isCurrent: true },
];

export const SEED_STAFF: StaffRecord[] = [
  {
    id: 'stf-1',
    name: 'Prof. Nadia Hussain',
    initials: 'NH',
    role: 'Senior Mathematics',
    joiningDate: 'Aug 14, 2021',
    baseSalary: 75000,
    deduction: 5000,
    statusTag: 'Active',
    payrollStatus: 'pending',
  },
  {
    id: 'stf-2',
    name: 'Sajid Mahmood',
    initials: 'SM',
    role: 'Physics & Computer',
    joiningDate: 'Mar 02, 2020',
    baseSalary: 82000,
    deduction: 0,
    statusTag: 'Upgraded',
    payrollStatus: 'paid',
  },
  {
    id: 'stf-3',
    name: 'Hina Javed',
    initials: 'HJ',
    role: 'English Literature',
    joiningDate: 'Jan 10, 2023',
    baseSalary: 64000,
    deduction: 4000,
    statusTag: 'Active',
    payrollStatus: 'pending',
  },
  {
    id: 'stf-4',
    name: 'Adeel Riaz',
    initials: 'AR',
    role: 'Front-Office Clerk',
    joiningDate: 'Sep 01, 2022',
    baseSalary: 48000,
    deduction: 0,
    statusTag: 'Active',
    payrollStatus: 'paid',
  },
  {
    id: 'stf-5',
    name: 'Faisal Qadir',
    initials: 'FQ',
    role: 'Chemistry Lab',
    joiningDate: 'May 18, 2019',
    baseSalary: 58000,
    deduction: 8000,
    statusTag: 'Terminated',
    payrollStatus: 'paid',
  },
];

export const SEED_ROUTES: BusRoute[] = [
  {
    id: 'route-1',
    vehicleLabel: 'Van #01 - Hiace',
    routeTitle: 'Bahria Town → Main Campus',
    driverName: 'Muhammad Imran',
    driverPhone: '0300-4412890',
    baseStudentCount: 16, // + 2 seeded students = 18
  },
  {
    id: 'route-2',
    vehicleLabel: 'Van #02 - Coaster',
    routeTitle: 'DHA Phase 1–4 → Main Campus',
    driverName: 'Rashid Mehmood',
    driverPhone: '0321-7789234',
    baseStudentCount: 23, // + 1 seeded = 24
  },
  {
    id: 'route-3',
    vehicleLabel: 'Van #03 - Hiace',
    routeTitle: 'Model Town & Gulberg → Main Campus',
    driverName: 'Tariq Aziz',
    driverPhone: '0333-5120987',
    baseStudentCount: 15, // + 1 seeded = 16
  },
  {
    id: 'route-4',
    vehicleLabel: 'Bus #04 - Coaster',
    routeTitle: 'Johar Town & Wapda Town → Main Campus',
    driverName: 'Khalid Pervez',
    driverPhone: '0345-6634120',
    baseStudentCount: 25, // + 1 seeded = 26
  },
  {
    id: 'route-5',
    vehicleLabel: 'Van #05 - Bolan',
    routeTitle: 'Cantt & Cavalry Ground → Main Campus',
    driverName: 'Naveed Akhtar',
    driverPhone: '0301-8890412',
    baseStudentCount: 11, // + 1 seeded = 12
  },
  {
    id: 'route-6',
    vehicleLabel: 'Van #06 - Hiace',
    routeTitle: 'Garden Town & Muslim Town → Main Campus',
    driverName: 'Zahid Hussain',
    driverPhone: '0312-3345678',
    baseStudentCount: 17, // + 1 seeded = 18
  },
];

export const SEED_NOTICES: NoticeRecord[] = [
  {
    id: 'not-1',
    category: 'urgent',
    title: 'Winter Fog Timing Adjustment',
    description:
      'Due to dense morning fog, school gates will open at 8:30 AM from Dec 22 until further notice. Bus routes will depart 30 minutes later.',
    dateLabel: 'Dec 21, 2026',
  },
  {
    id: 'not-2',
    category: 'exam',
    title: 'Mid-Term Exam Date Sheet (Classes 1–10)',
    description:
      'Mid-term assessments begin January 12, 2027. Roll number slips will be issued to students with cleared December tuition.',
    dateLabel: 'Jan 12 – Jan 22, 2027',
  },
  {
    id: 'not-3',
    category: 'holiday',
    title: 'Winter Vacation Break',
    description:
      'Campus remains closed for winter break from Dec 25 through Jan 3. Front-office fee counter stays open 9:00 AM – 1:00 PM on weekdays.',
    dateLabel: 'Dec 25, 2026 – Jan 03, 2027',
  },
  {
    id: 'not-4',
    category: 'event',
    title: 'Annual Prize Distribution & Science Fair',
    description:
      'Parents are invited to the Main Auditorium at 10:00 AM for student science exhibits, awards, and cultural performances.',
    dateLabel: 'Feb 14, 2027',
  },
];

export const SEED_ATTENDANCE: AttendanceRecord[] = [
  { roll: '01', name: 'Hamza Tariq', parentLine: 'S/O Tariq Mahmood', phone: '0300-4128901', status: 'P' },
  { roll: '02', name: 'Zainab Fatima', parentLine: 'D/O Kamran Qureshi', phone: '0321-8845120', status: 'A' },
  { roll: '03', name: 'Bilal Ahmed', parentLine: 'S/O Sohail Ahmed', phone: '0312-6619043', status: 'P' },
  { roll: '04', name: 'Ayesha Siddiqui', parentLine: 'D/O Naveed Siddiqui', phone: '0333-9012344', status: 'P' },
  { roll: '05', name: 'Usman Ali', parentLine: 'S/O Farooq Ali', phone: '0301-7734210', status: 'A' },
  {
    roll: '06',
    name: 'Hira Nawaz',
    parentLine: 'D/O Khalid Nawaz',
    phone: '0345-5521098',
    status: 'L',
    leaveType: 'Sick Leave',
    leaveDuration: '1 Day (21 Dec)',
    leaveReason: 'Fever — parent called office',
  },
  { roll: '07', name: 'Saadullah Khan', parentLine: 'S/O Tariq Khan', phone: '0302-9914231', status: 'A' },
  { roll: '08', name: 'Mariam Raza', parentLine: 'D/O Hasan Raza', phone: '0300-5541290', status: 'P' },
  { roll: '09', name: 'Daniyal Hussain', parentLine: 'S/O Altaf Hussain', phone: '0322-7765120', status: 'A' },
  { roll: '10', name: 'Fatima Noor', parentLine: 'D/O Waqar Noor', phone: '0302-9914231', status: 'L' },
];

export function formatPkr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-US')}`;
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/^(Prof\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function parsePkrInput(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

export function getCategoryFromClass(className: string): ClassCategory {
  const normalized = className.toLowerCase();
  if (normalized.includes('playgroup')) return 'playgroup';
  if (normalized.includes('nursery')) return 'nursery';
  if (normalized.includes('prep')) return 'prep';
  return 'class1-10';
}

export function toWhatsAppUrl(phone: string, message: string): string {
  let digits = (phone || '').replace(/\D/g, '');
  if (!digits) digits = '923000000000';
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `92${digits.slice(1)}`;
  else if (!digits.startsWith('92')) digits = `92${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function toTelUrl(phone: string): string {
  const digits = (phone || '').replace(/[^\d+]/g, '');
  return `tel:${digits || '03000000000'}`;
}
