import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  attendance,
  feePayments,
  notices,
  routes,
  salaryPayments,
  schoolSettings,
  staff,
  students,
  users,
} from './schema.ts';

function sanitizeError(context: string, error: unknown): Error {
  console.error(`${context}:`, error);
  return new Error('Database operation failed. Please try again later.', { cause: error });
}

export async function getOrCreateUser(uid: string, email: string, fullName?: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({ email })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }
    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: fullName || 'Dr. Tariq Mehmood',
        role: 'admin',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw sanitizeError('User upsert failed', error);
  }
}

export async function updateUserRole(uid: string, role: 'admin' | 'clerk' | 'teacher') {
  try {
    const updated = await db.update(users).set({ role }).where(eq(users.uid, uid)).returning();
    return updated[0];
  } catch (error) {
    throw sanitizeError('Role update failed', error);
  }
}

export async function getBootstrapData(userRole: string) {
  try {
    const [studentRows, routeRows, noticeRows, attendanceRows, settingRows, staffRows] =
      await Promise.all([
        db.select().from(students).orderBy(desc(students.createdAt)),
        db.select().from(routes).orderBy(routes.id),
        db.select().from(notices).orderBy(desc(notices.createdAt)),
        db
          .select()
          .from(attendance)
          .where(eq(attendance.attendanceDate, '2026-12-21'))
          .orderBy(attendance.roll),
        db.select().from(schoolSettings).where(eq(schoolSettings.key, 'school_open')).limit(1),
        userRole === 'admin'
          ? db.select().from(staff).orderBy(desc(staff.createdAt))
          : Promise.resolve([]),
      ]);

    const staffCountsRows =
      userRole === 'admin'
        ? staffRows
        : await db.select({ id: staff.id, payrollStatus: staff.payrollStatus }).from(staff);

    return {
      students: studentRows,
      routes: routeRows,
      notices: noticeRows,
      attendance: attendanceRows,
      staff: staffRows,
      staffCountSummary: {
        paid: staffCountsRows.filter((s) => s.payrollStatus === 'paid').length,
        pending: staffCountsRows.filter((s) => s.payrollStatus === 'pending').length,
        total: staffCountsRows.length,
      },
      schoolOpen: settingRows.length === 0 ? true : settingRows[0].value === 'true',
    };
  } catch (error) {
    throw sanitizeError('Bootstrap fetch failed', error);
  }
}

export async function createStudentRecord(input: {
  id: string;
  rollNo: string;
  name: string;
  fatherName: string;
  className: string;
  category: string;
  phone: string;
  monthlyFee: number;
  annualFundAmount: number;
  busRouteId: string | null;
}) {
  try {
    const inserted = await db
      .insert(students)
      .values({
        id: input.id,
        rollNo: input.rollNo,
        name: input.name,
        fatherName: input.fatherName,
        className: input.className,
        category: input.category,
        phone: input.phone,
        monthlyFee: input.monthlyFee,
        annualFundAmount: input.annualFundAmount,
        annualFundDue: input.annualFundAmount,
        annualFundStatus: 'unpaid',
        monthlyFeeStatus: 'unpaid',
        busRouteId: input.busRouteId === 'none' ? null : input.busRouteId,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw sanitizeError('Create student failed', error);
  }
}

export async function updateStudentRecord(
  id: string,
  input: {
    name?: string;
    fatherName?: string;
    className?: string;
    category?: string;
    phone?: string;
    monthlyFee?: number;
    annualFundAmount?: number;
    busRouteId?: string | null;
  }
) {
  try {
    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.name = input.name;
    if (input.fatherName !== undefined) payload.fatherName = input.fatherName;
    if (input.className !== undefined) payload.className = input.className;
    if (input.category !== undefined) payload.category = input.category;
    if (input.phone !== undefined) payload.phone = input.phone;
    if (input.monthlyFee !== undefined) payload.monthlyFee = input.monthlyFee;
    if (input.annualFundAmount !== undefined) payload.annualFundAmount = input.annualFundAmount;
    if (input.busRouteId !== undefined) {
      payload.busRouteId = input.busRouteId === 'none' ? null : input.busRouteId;
    }

    const updated = await db
      .update(students)
      .set(payload)
      .where(eq(students.id, id))
      .returning();
    return updated[0];
  } catch (error) {
    throw sanitizeError('Update student failed', error);
  }
}

export async function markStudentFeePaid(studentId: string, billingMonth = '2026-12') {
  try {
    const existing = await db.select().from(students).where(eq(students.id, studentId)).limit(1);
    if (existing.length === 0) return null;
    const target = existing[0];

    const updated = await db
      .update(students)
      .set({
        monthlyFeeStatus: 'paid',
        annualFundStatus: 'paid',
        annualFundDue: 0,
        lastPaymentDate: 'Dec 21, 2026',
      })
      .where(eq(students.id, studentId))
      .returning();

    const receiptNo = `#REC-${Date.now().toString().slice(-6)}`;
    await db
      .insert(feePayments)
      .values({
        receiptNo,
        studentId,
        billingMonth,
        tuitionAmount: target.monthlyFee,
        annualFundPaid: target.annualFundDue,
        totalPaid: target.monthlyFee + target.annualFundDue,
        paymentMethod: 'Cash',
        paymentDate: 'Dec 21, 2026',
      })
      .onConflictDoNothing();

    return updated[0];
  } catch (error) {
    throw sanitizeError('Mark fee paid failed', error);
  }
}

export async function createStaffRecord(input: {
  id: string;
  name: string;
  role: string;
  joiningDate: string;
  baseSalary: number;
  deduction: number;
  statusTag: string;
}) {
  try {
    const inserted = await db
      .insert(staff)
      .values({
        ...input,
        payrollStatus: 'pending',
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw sanitizeError('Create staff failed', error);
  }
}

export async function updateStaffRecord(
  id: string,
  input: {
    name?: string;
    role?: string;
    joiningDate?: string;
    baseSalary?: number;
    deduction?: number;
    statusTag?: string;
  }
) {
  try {
    const updated = await db.update(staff).set(input).where(eq(staff.id, id)).returning();
    return updated[0];
  } catch (error) {
    throw sanitizeError('Update staff failed', error);
  }
}

export async function toggleStaffPayrollStatus(id: string) {
  try {
    const existing = await db.select().from(staff).where(eq(staff.id, id)).limit(1);
    if (existing.length === 0) return null;
    const target = existing[0];
    const nextStatus = target.payrollStatus === 'paid' ? 'pending' : 'paid';
    const updated = await db
      .update(staff)
      .set({ payrollStatus: nextStatus })
      .where(eq(staff.id, id))
      .returning();

    if (nextStatus === 'paid') {
      await db.insert(salaryPayments).values({
        staffId: id,
        payrollMonth: '2026-12',
        baseSalary: target.baseSalary,
        deduction: target.deduction,
        netPaid: Math.max(0, target.baseSalary - target.deduction),
        status: 'paid',
      });
    }

    return updated[0];
  } catch (error) {
    throw sanitizeError('Toggle staff payroll failed', error);
  }
}

export async function createRouteRecord(input: {
  id: string;
  vehicleLabel: string;
  routeTitle: string;
  driverName: string;
  driverPhone: string;
}) {
  try {
    const inserted = await db
      .insert(routes)
      .values({ ...input, baseStudentCount: 0 })
      .returning();
    return inserted[0];
  } catch (error) {
    throw sanitizeError('Create route failed', error);
  }
}

export async function setSchoolOpenSetting(isOpen: boolean) {
  try {
    const value = isOpen ? 'true' : 'false';
    await db
      .insert(schoolSettings)
      .values({ key: 'school_open', value })
      .onConflictDoUpdate({
        target: schoolSettings.key,
        set: { value, updatedAt: new Date() },
      });
    return isOpen;
  } catch (error) {
    throw sanitizeError('Update school status failed', error);
  }
}

export async function createNoticeRecord(input: {
  id: string;
  category: string;
  title: string;
  description: string;
  dateLabel: string;
}) {
  try {
    const inserted = await db.insert(notices).values(input).returning();
    return inserted[0];
  } catch (error) {
    throw sanitizeError('Create notice failed', error);
  }
}

export async function updateNoticeRecord(
  id: string,
  input: { category?: string; title?: string; description?: string; dateLabel?: string }
) {
  try {
    const updated = await db.update(notices).set(input).where(eq(notices.id, id)).returning();
    return updated[0];
  } catch (error) {
    throw sanitizeError('Update notice failed', error);
  }
}

export async function deleteNoticeRecord(id: string) {
  try {
    await db.delete(notices).where(eq(notices.id, id));
    return true;
  } catch (error) {
    throw sanitizeError('Delete notice failed', error);
  }
}

export async function upsertAttendanceRows(
  rows: {
    roll: string;
    studentName: string;
    parentLine: string;
    status: string;
    leaveType?: string | null;
    leaveDuration?: string | null;
    leaveReason?: string | null;
  }[],
  attendanceDate = '2026-12-21'
) {
  try {
    const now = new Date();
    for (const row of rows) {
      await db
        .insert(attendance)
        .values({
          attendanceDate,
          roll: row.roll,
          studentName: row.studentName,
          parentLine: row.parentLine,
          status: row.status,
          leaveType: row.leaveType ?? null,
          leaveDuration: row.leaveDuration ?? null,
          leaveReason: row.leaveReason ?? null,
          syncedAt: now,
        })
        .onConflictDoUpdate({
          target: [attendance.attendanceDate, attendance.roll],
          set: {
            status: row.status,
            leaveType: row.leaveType ?? null,
            leaveDuration: row.leaveDuration ?? null,
            leaveReason: row.leaveReason ?? null,
            syncedAt: now,
          },
        });
    }
    return await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.attendanceDate, attendanceDate)))
      .orderBy(attendance.roll);
  } catch (error) {
    throw sanitizeError('Sync attendance failed', error);
  }
}
