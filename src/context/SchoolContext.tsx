import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BASE_ANNUAL_FUND_DUE,
  BASE_ATTENDANCE_HIDDEN_PRESENT,
  BASE_DEFAULTERS_COUNT,
  BASE_ENROLLED_OFFSET,
  BASE_MONTHLY_COLLECTED,
  BASE_MONTHLY_INVOICED,
  BASE_PAID_COUNT,
  BASE_STAFF_PAID_AMOUNT_OFFSET,
  BASE_STAFF_PAID_OFFSET,
  BASE_STAFF_PENDING_AMOUNT_OFFSET,
  BASE_STAFF_PENDING_OFFSET,
  BASE_STAFF_TOTAL_OFFSET,
  BASE_TUITION_PENDING,
  SEED_ATTENDANCE,
  SEED_COLLECTION_SERIES,
  SEED_NOTICES,
  SEED_ROUTES,
  SEED_STAFF,
  SEED_STUDENTS,
  getCategoryFromClass,
  getInitials,
} from '../data/seedData';
import { auth, authFetch, logOutFirebase, signInWithGoogle } from '../lib/firebase';
import type {
  AttendanceRecord,
  AttendanceStatus,
  BusRoute,
  FeeStatus,
  NoticeCategory,
  NoticeRecord,
  PayrollStatus,
  ScreenId,
  StaffRecord,
  StaffStatusTag,
  StudentRecord,
  UserRole,
  UserSession,
} from '../types';

const STORAGE_KEY = 'school_management_app_state_v1';

interface PersistedState {
  session: UserSession | null;
  students: StudentRecord[];
  staff: StaffRecord[];
  routes: BusRoute[];
  notices: NoticeRecord[];
  attendance: AttendanceRecord[];
  schoolOpen: boolean;
  selectedReceiptStudentId: string;
  lastSyncedAttendanceAt: string | null;
}

const DEFAULT_SESSION_BY_ROLE: Record<UserRole, UserSession> = {
  admin: {
    role: 'admin',
    name: 'Dr. Tariq Mehmood',
    title: 'Principal',
    initials: 'TM',
    email: 'principal@school.edu',
  },
  clerk: {
    role: 'clerk',
    name: 'Adeel Riaz',
    title: 'Reception / Clerk',
    initials: 'AR',
    email: 'clerk@school.edu',
  },
  teacher: {
    role: 'teacher',
    name: 'Prof. Nadia Hussain',
    title: 'Class 5-A Teacher',
    initials: 'NH',
    email: 'teacher@school.edu',
  },
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        session: parsed.session ?? null,
        students: Array.isArray(parsed.students) && parsed.students.length > 0 ? parsed.students : SEED_STUDENTS,
        staff: Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : SEED_STAFF,
        routes: Array.isArray(parsed.routes) && parsed.routes.length > 0 ? parsed.routes : SEED_ROUTES,
        notices: Array.isArray(parsed.notices) ? parsed.notices : SEED_NOTICES,
        attendance: Array.isArray(parsed.attendance) && parsed.attendance.length > 0 ? parsed.attendance : SEED_ATTENDANCE,
        schoolOpen: typeof parsed.schoolOpen === 'boolean' ? parsed.schoolOpen : true,
        selectedReceiptStudentId: parsed.selectedReceiptStudentId ?? 'stu-1',
        lastSyncedAttendanceAt: parsed.lastSyncedAttendanceAt ?? null,
      };
    }
  } catch {
    // ignore storage errors
  }

  return {
    session: null,
    students: SEED_STUDENTS,
    staff: SEED_STAFF,
    routes: SEED_ROUTES,
    notices: SEED_NOTICES,
    attendance: SEED_ATTENDANCE,
    schoolOpen: true,
    selectedReceiptStudentId: 'stu-1',
    lastSyncedAttendanceAt: null,
  };
}

interface PendingAction {
  openAdmissionPanel?: boolean;
  feeFilter?: 'all' | 'paid' | 'unpaid';
  openNoticeModal?: boolean;
}

interface BootstrapApiResponse {
  user: { role: UserRole; email: string; fullName: string };
  students: Array<{
    id: string;
    rollNo: string;
    name: string;
    fatherName: string;
    className: string;
    category: StudentRecord['category'];
    phone: string;
    monthlyFee: number;
    annualFundAmount: number;
    annualFundDue: number;
    annualFundStatus: FeeStatus;
    monthlyFeeStatus: FeeStatus;
    busRouteId: string | null;
    lastPaymentDate?: string | null;
  }>;
  routes: BusRoute[];
  notices: NoticeRecord[];
  attendance: Array<{
    roll: string;
    studentName: string;
    parentLine: string;
    status: AttendanceStatus;
    leaveType?: string | null;
    leaveDuration?: string | null;
    leaveReason?: string | null;
  }>;
  staff: Array<{
    id: string;
    name: string;
    role: string;
    joiningDate: string;
    baseSalary: number;
    deduction: number;
    statusTag: StaffStatusTag;
    payrollStatus: PayrollStatus;
  }>;
  schoolOpen: boolean;
}

interface SchoolContextValue {
  screen: ScreenId;
  navigate: (screen: ScreenId, action?: PendingAction) => void;
  pendingAction: PendingAction | null;
  clearPendingAction: () => void;
  session: UserSession | null;
  isGoogleSigningIn: boolean;
  signIn: (role: UserRole, email?: string) => void;
  signInWithGoogleAccount: () => Promise<boolean>;
  signOut: () => void;
  switchRole: (role: UserRole) => void;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;

  students: StudentRecord[];
  addStudent: (input: {
    name: string;
    fatherName: string;
    className: string;
    phone: string;
    monthlyFee: number;
    annualFundAmount: number;
    busRouteId: string;
  }) => StudentRecord;
  updateStudent: (id: string, input: Partial<Omit<StudentRecord, 'id' | 'rollNo'>>) => void;

  markFeePaid: (studentId: string) => StudentRecord | undefined;
  selectedReceiptStudentId: string;
  setSelectedReceiptStudentId: (studentId: string) => void;

  staff: StaffRecord[];
  addStaff: (input: {
    name: string;
    role: string;
    joiningDate: string;
    baseSalary: number;
    deduction: number;
    statusTag: StaffStatusTag;
  }) => StaffRecord;
  updateStaff: (
    id: string,
    input: Partial<Omit<StaffRecord, 'id' | 'initials' | 'payrollStatus'>>
  ) => void;
  toggleStaffPayroll: (staffId: string) => StaffRecord | undefined;

  routes: BusRoute[];
  addRoute: (input: {
    vehicleLabel: string;
    routeTitle: string;
    driverName: string;
    driverPhone: string;
  }) => BusRoute;
  getRouteStudentCount: (routeId: string) => number;

  notices: NoticeRecord[];
  schoolOpen: boolean;
  toggleSchoolOpen: () => void;
  addNotice: (input: {
    category: NoticeCategory;
    title: string;
    description: string;
    dateLabel: string;
  }) => NoticeRecord;
  updateNotice: (id: string, input: Partial<Omit<NoticeRecord, 'id'>>) => void;
  deleteNotice: (id: string) => void;

  attendance: AttendanceRecord[];
  setStudentAttendance: (roll: string, status: AttendanceStatus) => void;
  markAllPresent: () => void;
  saveStudentLeave: (roll: string, leaveType: string, duration: string, reason: string) => AttendanceRecord | undefined;
  syncAttendance: () => void;
  lastSyncedAttendanceAt: string | null;

  toast: { message: string; tone: 'info' | 'success' | 'warning' } | null;
  showToast: (message: string, tone?: 'info' | 'success' | 'warning') => void;
  dismissToast: () => void;

  metrics: {
    totalStudents: number;
    monthlyInvoiced: number;
    monthlyCollected: number;
    collectionPct: number;
    paidCount: number;
    defaultersCount: number;
    pendingAnnualFund: number;
    pendingTuition: number;
    totalPending: number;
    totalStaff: number;
    staffPaidCount: number;
    staffPendingCount: number;
    staffPaidAmount: number;
    staffPendingAmount: number;
    totalPayrollAmount: number;
    totalRouteStudents: number;
    attendanceSummary: {
      total: number;
      present: number;
      absent: number;
      leave: number;
      pct: number;
    };
    collectionSeries: { month: string; invoiced: number; collected: number; isCurrent?: boolean }[];
  };
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

function enforceScreenAccess(role: UserRole, requested: ScreenId): ScreenId {
  if (role === 'teacher') return 'attendance';
  if (role === 'clerk' && requested === 'staff') return 'dashboard';
  return requested;
}

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenId>(() => {
    const initial = loadInitialState();
    if (!initial.session) return 'login';
    return enforceScreenAccess(initial.session.role, initial.session.role === 'teacher' ? 'attendance' : 'dashboard');
  });
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'success' | 'warning' } | null>(null);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const firebaseUserRef = useRef<User | null>(null);

  const showToast = useCallback((message: string, tone: 'info' | 'success' | 'warning' = 'info') => {
    setToast({ message, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const hydrateFromServer = useCallback(async (user: User, showSuccessToast = false) => {
    try {
      const res = await authFetch('/api/bootstrap');
      if (!res.ok) return false;
      const data = (await res.json()) as BootstrapApiResponse;
      const role: UserRole =
        data.user?.role === 'clerk' || data.user?.role === 'teacher' ? data.user.role : 'admin';

      const phoneByRoll = new Map(SEED_ATTENDANCE.map((a) => [a.roll, a.phone]));

      setState((prev) => ({
        ...prev,
        session: {
          role,
          name: user.displayName || data.user?.fullName || DEFAULT_SESSION_BY_ROLE[role].name,
          title: DEFAULT_SESSION_BY_ROLE[role].title,
          initials: getInitials(user.displayName || data.user?.fullName || DEFAULT_SESSION_BY_ROLE[role].name),
          email: user.email || data.user?.email || DEFAULT_SESSION_BY_ROLE[role].email,
        },
        students:
          Array.isArray(data.students) && data.students.length > 0
            ? data.students.map((s) => ({
                id: s.id,
                rollNo: s.rollNo,
                name: s.name,
                initials: getInitials(s.name),
                fatherName: s.fatherName,
                className: s.className,
                category: s.category || getCategoryFromClass(s.className),
                phone: s.phone,
                monthlyFee: Number(s.monthlyFee),
                annualFundAmount: Number(s.annualFundAmount),
                annualFundDue: Number(s.annualFundDue),
                annualFundStatus: s.annualFundStatus,
                monthlyFeeStatus: s.monthlyFeeStatus,
                busRouteId: s.busRouteId || 'none',
                lastPaymentDate: s.lastPaymentDate ?? undefined,
              }))
            : prev.students,
        routes: Array.isArray(data.routes) && data.routes.length > 0 ? data.routes : prev.routes,
        notices: Array.isArray(data.notices) ? data.notices : prev.notices,
        staff:
          role === 'admin' && Array.isArray(data.staff) && data.staff.length > 0
            ? data.staff.map((member) => ({
                id: member.id,
                name: member.name,
                initials: getInitials(member.name),
                role: member.role,
                joiningDate: member.joiningDate,
                baseSalary: Number(member.baseSalary),
                deduction: Number(member.deduction),
                statusTag: member.statusTag,
                payrollStatus: member.payrollStatus,
              }))
            : prev.staff,
        attendance:
          Array.isArray(data.attendance) && data.attendance.length > 0
            ? data.attendance.map((row) => ({
                roll: row.roll,
                name: row.studentName,
                parentLine: row.parentLine,
                phone: phoneByRoll.get(row.roll),
                status: row.status,
                leaveType: row.leaveType ?? undefined,
                leaveDuration: row.leaveDuration ?? undefined,
                leaveReason: row.leaveReason ?? undefined,
              }))
            : prev.attendance,
        schoolOpen: typeof data.schoolOpen === 'boolean' ? data.schoolOpen : prev.schoolOpen,
      }));
      if (showSuccessToast) {
        setScreen(role === 'teacher' ? 'attendance' : 'dashboard');
        showToast('Signed in and workspace data synced.', 'success');
      }
      return true;
    } catch {
      return false;
    }
  }, [showToast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      firebaseUserRef.current = user;
      if (user) {
        void hydrateFromServer(user, false);
      }
    });
    return () => unsubscribe();
  }, [hydrateFromServer]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore persistence failure
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = useCallback(
    (nextScreen: ScreenId, action?: PendingAction) => {
      const role = state.session?.role ?? 'admin';
      const target = nextScreen === 'login' ? 'login' : enforceScreenAccess(role, nextScreen);
      if (role === 'clerk' && nextScreen === 'staff') {
        showToast('Staff & Salaries is restricted to Admin accounts.', 'warning');
      }
      setScreen(target);
      setPendingAction(action ?? null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state.session?.role, showToast]
  );

  const clearPendingAction = useCallback(() => setPendingAction(null), []);

  const signIn = useCallback((role: UserRole, email?: string) => {
    const base = DEFAULT_SESSION_BY_ROLE[role];
    const nextSession: UserSession = {
      ...base,
      email: email && email.trim() ? email.trim() : base.email,
    };
    setState((prev) => ({ ...prev, session: nextSession }));
    setScreen(role === 'teacher' ? 'attendance' : 'dashboard');
    window.scrollTo({ top: 0 });
  }, []);

  const signInWithGoogleAccount = useCallback(async () => {
    setIsGoogleSigningIn(true);
    try {
      const { user } = await signInWithGoogle();
      firebaseUserRef.current = user;
      const synced = await hydrateFromServer(user, true);
      if (!synced) {
        const displayName = user.displayName || 'Dr. Tariq Mehmood';
        setState((prev) => ({
          ...prev,
          session: {
            role: 'admin',
            name: displayName,
            title: 'Principal',
            initials: getInitials(displayName),
            email: user.email || 'principal@school.edu',
          },
        }));
        setScreen('dashboard');
        showToast('Signed in with Google.', 'success');
      }
      window.scrollTo({ top: 0 });
      return true;
    } catch {
      showToast('Google Sign-In was cancelled or unavailable. You can use a quick demo button.', 'warning');
      return false;
    } finally {
      setIsGoogleSigningIn(false);
    }
  }, [hydrateFromServer, showToast]);

  const signOut = useCallback(() => {
    if (firebaseUserRef.current) {
      void logOutFirebase().catch(() => {});
      firebaseUserRef.current = null;
    }
    setState((prev) => ({ ...prev, session: null }));
    setGlobalSearch('');
    setScreen('login');
  }, []);

  const switchRole = useCallback(
    (role: UserRole) => {
      const nextSession = DEFAULT_SESSION_BY_ROLE[role];
      setState((prev) => ({ ...prev, session: nextSession }));
      if (firebaseUserRef.current) {
        void authFetch('/api/session/role', {
          method: 'PATCH',
          body: JSON.stringify({ role }),
        }).catch(() => {});
      }
      if (role === 'teacher') {
        setScreen('attendance');
      } else if (role === 'clerk' && screen === 'staff') {
        setScreen('dashboard');
      } else if (screen === 'attendance' || screen === 'login') {
        setScreen('dashboard');
      }
      showToast(
        `Switched workspace to ${role === 'admin' ? 'Admin / Principal' : role === 'clerk' ? 'Reception / Clerk' : 'Teacher View'}.`,
        'info'
      );
    },
    [screen, showToast]
  );

  const syncIfAuthed = useCallback((path: string, init: RequestInit) => {
    if (!firebaseUserRef.current) return;
    void authFetch(path, init).catch(() => {});
  }, []);

  const addStudent = useCallback(
    (input: {
      name: string;
      fatherName: string;
      className: string;
      phone: string;
      monthlyFee: number;
      annualFundAmount: number;
      busRouteId: string;
    }) => {
      const nextNumber = 605 + state.students.length;
      const newStudent: StudentRecord = {
        id: `stu-${Date.now()}`,
        rollNo: `#2026-0${nextNumber}`,
        name: input.name.trim(),
        initials: getInitials(input.name),
        fatherName: input.fatherName.trim(),
        className: input.className.includes('-') ? input.className : `${input.className}-A`,
        category: getCategoryFromClass(input.className),
        phone: input.phone.trim() || '0300-0000000',
        monthlyFee: input.monthlyFee || 18500,
        annualFundAmount: input.annualFundAmount || 12000,
        annualFundDue: input.annualFundAmount || 12000,
        annualFundStatus: 'unpaid',
        monthlyFeeStatus: 'unpaid',
        busRouteId: input.busRouteId,
      };
      setState((prev) => ({ ...prev, students: [newStudent, ...prev.students] }));
      syncIfAuthed('/api/students', {
        method: 'POST',
        body: JSON.stringify(newStudent),
      });
      return newStudent;
    },
    [state.students.length, syncIfAuthed]
  );

  const updateStudent = useCallback(
    (id: string, input: Partial<Omit<StudentRecord, 'id' | 'rollNo'>>) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => {
          if (s.id !== id) return s;
          const name = input.name ?? s.name;
          const className = input.className ?? s.className;
          return {
            ...s,
            ...input,
            name,
            initials: getInitials(name),
            className,
            category: getCategoryFromClass(className),
          };
        }),
      }));
      syncIfAuthed(`/api/students/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
    [syncIfAuthed]
  );

  const markFeePaid = useCallback(
    (studentId: string) => {
      let updated: StudentRecord | undefined;
      setState((prev) => ({
        ...prev,
        selectedReceiptStudentId: studentId,
        students: prev.students.map((s) => {
          if (s.id !== studentId) return s;
          updated = {
            ...s,
            monthlyFeeStatus: 'paid' as FeeStatus,
            annualFundStatus: 'paid' as FeeStatus,
            annualFundDue: 0,
            lastPaymentDate: 'Dec 21, 2026',
          };
          return updated;
        }),
      }));
      syncIfAuthed(`/api/fees/${studentId}/mark-paid`, { method: 'POST' });
      return updated;
    },
    [syncIfAuthed]
  );

  const setSelectedReceiptStudentId = useCallback((studentId: string) => {
    setState((prev) => ({ ...prev, selectedReceiptStudentId: studentId }));
  }, []);

  const addStaff = useCallback(
    (input: {
      name: string;
      role: string;
      joiningDate: string;
      baseSalary: number;
      deduction: number;
      statusTag: StaffStatusTag;
    }) => {
      const newStaff: StaffRecord = {
        id: `stf-${Date.now()}`,
        name: input.name.trim(),
        initials: getInitials(input.name),
        role: input.role.trim(),
        joiningDate: input.joiningDate.trim() || 'Dec 21, 2026',
        baseSalary: input.baseSalary,
        deduction: input.deduction,
        statusTag: input.statusTag,
        payrollStatus: 'pending',
      };
      setState((prev) => ({ ...prev, staff: [newStaff, ...prev.staff] }));
      syncIfAuthed('/api/staff', {
        method: 'POST',
        body: JSON.stringify(newStaff),
      });
      return newStaff;
    },
    [syncIfAuthed]
  );

  const updateStaff = useCallback(
    (id: string, input: Partial<Omit<StaffRecord, 'id' | 'initials' | 'payrollStatus'>>) => {
      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((member) => {
          if (member.id !== id) return member;
          const nextName = input.name !== undefined ? input.name.trim() : member.name;
          return {
            ...member,
            ...input,
            name: nextName,
            initials: getInitials(nextName),
          };
        }),
      }));
      syncIfAuthed(`/api/staff/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
    [syncIfAuthed]
  );

  const toggleStaffPayroll = useCallback(
    (staffId: string) => {
      let updated: StaffRecord | undefined;
      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((member) => {
          if (member.id !== staffId) return member;
          updated = {
            ...member,
            payrollStatus: member.payrollStatus === 'paid' ? 'pending' : 'paid',
          };
          return updated;
        }),
      }));
      syncIfAuthed(`/api/staff/${staffId}/toggle-paid`, { method: 'POST' });
      return updated;
    },
    [syncIfAuthed]
  );

  const addRoute = useCallback(
    (input: {
      vehicleLabel: string;
      routeTitle: string;
      driverName: string;
      driverPhone: string;
    }) => {
      const newRoute: BusRoute = {
        id: `route-${Date.now()}`,
        vehicleLabel: input.vehicleLabel.trim(),
        routeTitle: input.routeTitle.trim(),
        driverName: input.driverName.trim(),
        driverPhone: input.driverPhone.trim(),
        baseStudentCount: 0,
      };
      setState((prev) => ({ ...prev, routes: [...prev.routes, newRoute] }));
      syncIfAuthed('/api/routes', {
        method: 'POST',
        body: JSON.stringify(newRoute),
      });
      return newRoute;
    },
    [syncIfAuthed]
  );

  const getRouteStudentCount = useCallback(
    (routeId: string) => {
      const route = state.routes.find((r) => r.id === routeId);
      const assigned = state.students.filter((s) => s.busRouteId === routeId).length;
      return (route?.baseStudentCount ?? 0) + assigned;
    },
    [state.routes, state.students]
  );

  const toggleSchoolOpen = useCallback(() => {
    setState((prev) => {
      const next = !prev.schoolOpen;
      syncIfAuthed('/api/settings/school-status', {
        method: 'PATCH',
        body: JSON.stringify({ schoolOpen: next }),
      });
      return { ...prev, schoolOpen: next };
    });
  }, [syncIfAuthed]);

  const addNotice = useCallback(
    (input: { category: NoticeCategory; title: string; description: string; dateLabel: string }) => {
      const newNotice: NoticeRecord = {
        id: `not-${Date.now()}`,
        category: input.category,
        title: input.title.trim(),
        description: input.description.trim(),
        dateLabel: input.dateLabel.trim() || 'Dec 21, 2026',
      };
      setState((prev) => ({ ...prev, notices: [newNotice, ...prev.notices] }));
      syncIfAuthed('/api/notices', {
        method: 'POST',
        body: JSON.stringify(newNotice),
      });
      return newNotice;
    },
    [syncIfAuthed]
  );

  const updateNotice = useCallback(
    (id: string, input: Partial<Omit<NoticeRecord, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        notices: prev.notices.map((n) => (n.id === id ? { ...n, ...input } : n)),
      }));
      syncIfAuthed(`/api/notices/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
    [syncIfAuthed]
  );

  const deleteNotice = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, notices: prev.notices.filter((n) => n.id !== id) }));
      syncIfAuthed(`/api/notices/${id}`, { method: 'DELETE' });
    },
    [syncIfAuthed]
  );

  const setStudentAttendance = useCallback((roll: string, status: AttendanceStatus) => {
    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((item) => (item.roll === roll ? { ...item, status } : item)),
    }));
  }, []);

  const markAllPresent = useCallback(() => {
    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((item) => ({ ...item, status: 'P' })),
    }));
  }, []);

  const saveStudentLeave = useCallback(
    (roll: string, leaveType: string, duration: string, reason: string) => {
      let updated: AttendanceRecord | undefined;
      setState((prev) => ({
        ...prev,
        attendance: prev.attendance.map((item) => {
          if (item.roll !== roll) return item;
          updated = {
            ...item,
            status: 'L',
            leaveType,
            leaveDuration: duration,
            leaveReason: reason,
          };
          return updated;
        }),
      }));
      return updated;
    },
    []
  );

  const syncAttendance = useCallback(() => {
    setState((prev) => {
      syncIfAuthed('/api/attendance/sync', {
        method: 'POST',
        body: JSON.stringify({
          rows: prev.attendance.map((item) => ({
            roll: item.roll,
            studentName: item.name,
            parentLine: item.parentLine,
            status: item.status,
            leaveType: item.leaveType ?? null,
            leaveDuration: item.leaveDuration ?? null,
            leaveReason: item.leaveReason ?? null,
          })),
        }),
      });
      return { ...prev, lastSyncedAttendanceAt: 'Dec 21, 2026' };
    });
  }, [syncIfAuthed]);

  const metrics = useMemo(() => {
    const seedIds = new Set(SEED_STUDENTS.map((s) => s.id));
    const seedMap = new Map(SEED_STUDENTS.map((s) => [s.id, s]));

    let extraInvoiced = 0;
    let deltaCollected = 0;
    let deltaAnnualDue = 0;
    let deltaTuitionPending = 0;
    let deltaPaidCount = 0;
    let deltaDefaulters = 0;

    state.students.forEach((student) => {
      if (!seedIds.has(student.id)) {
        extraInvoiced += student.monthlyFee;
        if (student.monthlyFeeStatus === 'paid') {
          deltaCollected += student.monthlyFee;
          deltaPaidCount += 1;
        } else {
          deltaTuitionPending += student.monthlyFee;
          deltaAnnualDue += student.annualFundDue;
          deltaDefaulters += 1;
        }
      } else {
        const orig = seedMap.get(student.id)!;
        if (orig.monthlyFeeStatus === 'unpaid' && student.monthlyFeeStatus === 'paid') {
          deltaCollected += student.monthlyFee;
          deltaTuitionPending -= orig.monthlyFee;
          deltaAnnualDue -= orig.annualFundDue;
          deltaPaidCount += 1;
          deltaDefaulters -= 1;
        }
      }
    });

    const monthlyInvoiced = BASE_MONTHLY_INVOICED + extraInvoiced;
    const monthlyCollected = BASE_MONTHLY_COLLECTED + deltaCollected;
    const pendingAnnualFund = Math.max(0, BASE_ANNUAL_FUND_DUE + deltaAnnualDue);
    const pendingTuition = Math.max(0, BASE_TUITION_PENDING + deltaTuitionPending);

    const staffPaidSeed = state.staff.filter((s) => s.payrollStatus === 'paid');
    const staffPendingSeed = state.staff.filter((s) => s.payrollStatus === 'pending');

    const staffPaidAmount =
      BASE_STAFF_PAID_AMOUNT_OFFSET +
      staffPaidSeed.reduce((sum, s) => sum + Math.max(0, s.baseSalary - s.deduction), 0);
    const staffPendingAmount =
      BASE_STAFF_PENDING_AMOUNT_OFFSET +
      staffPendingSeed.reduce((sum, s) => sum + Math.max(0, s.baseSalary - s.deduction), 0);

    const totalRouteStudents = state.routes.reduce(
      (sum, route) => sum + route.baseStudentCount + state.students.filter((s) => s.busRouteId === route.id).length,
      0
    );

    const visiblePresent = state.attendance.filter((a) => a.status === 'P').length;
    const visibleAbsent = state.attendance.filter((a) => a.status === 'A').length;
    const visibleLeave = state.attendance.filter((a) => a.status === 'L').length;
    const attTotal = BASE_ATTENDANCE_HIDDEN_PRESENT + state.attendance.length;
    const attPresent = BASE_ATTENDANCE_HIDDEN_PRESENT + visiblePresent;
    const attPct = attTotal > 0 ? Math.round((attPresent / attTotal) * 100) : 0;

    return {
      totalStudents: BASE_ENROLLED_OFFSET + state.students.length,
      monthlyInvoiced,
      monthlyCollected,
      collectionPct: Math.min(100, Math.round((monthlyCollected / monthlyInvoiced) * 1000) / 10),
      paidCount: BASE_PAID_COUNT + deltaPaidCount,
      defaultersCount: Math.max(0, BASE_DEFAULTERS_COUNT + deltaDefaulters),
      pendingAnnualFund,
      pendingTuition,
      totalPending: pendingAnnualFund + pendingTuition,
      totalStaff: BASE_STAFF_TOTAL_OFFSET + state.staff.length,
      staffPaidCount: BASE_STAFF_PAID_OFFSET + staffPaidSeed.length,
      staffPendingCount: BASE_STAFF_PENDING_OFFSET + staffPendingSeed.length,
      staffPaidAmount,
      staffPendingAmount,
      totalPayrollAmount: staffPaidAmount + staffPendingAmount,
      totalRouteStudents,
      attendanceSummary: {
        total: attTotal,
        present: attPresent,
        absent: visibleAbsent,
        leave: visibleLeave,
        pct: attPct,
      },
      collectionSeries: SEED_COLLECTION_SERIES.map((pt) =>
        pt.isCurrent ? { ...pt, invoiced: monthlyInvoiced, collected: monthlyCollected } : pt
      ),
    };
  }, [state.attendance, state.routes, state.staff, state.students]);

  const value: SchoolContextValue = {
    screen,
    navigate,
    pendingAction,
    clearPendingAction,
    session: state.session,
    isGoogleSigningIn,
    signIn,
    signInWithGoogleAccount,
    signOut,
    switchRole,
    globalSearch,
    setGlobalSearch,
    students: state.students,
    addStudent,
    updateStudent,
    markFeePaid,
    selectedReceiptStudentId: state.selectedReceiptStudentId,
    setSelectedReceiptStudentId,
    staff: state.staff,
    addStaff,
    updateStaff,
    toggleStaffPayroll,
    routes: state.routes,
    addRoute,
    getRouteStudentCount,
    notices: state.notices,
    schoolOpen: state.schoolOpen,
    toggleSchoolOpen,
    addNotice,
    updateNotice,
    deleteNotice,
    attendance: state.attendance,
    setStudentAttendance,
    markAllPresent,
    saveStudentLeave,
    syncAttendance,
    lastSyncedAttendanceAt: state.lastSyncedAttendanceAt,
    toast,
    showToast,
    dismissToast,
    metrics,
  };

  return <SchoolContext.Provider value={value}>{children}</SchoolContext.Provider>;
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used within SchoolProvider');
  return ctx;
}
