import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarOff,
  CheckCheck,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  Users,
  X,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useSchool } from '../context/SchoolContext';
import { BASE_ATTENDANCE_HIDDEN_PRESENT, toWhatsAppUrl } from '../data/seedData';
import type { AttendanceStatus } from '../types';

function WhatsAppIcon() {
  return (
    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.03 2C6.5 2 2 6.5 2 12.03c0 1.77.46 3.5 1.34 5.02L2 22l5.09-1.33a9.98 9.98 0 0 0 4.94 1.31h.01c5.52 0 10.02-4.5 10.02-10.02C22.06 6.5 17.56 2 12.03 2zm5.83 14.2c-.25.7-1.44 1.34-1.99 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.12.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.18 1.42z" />
    </svg>
  );
}

export function TeacherAttendanceScreen() {
  const {
    attendance,
    setStudentAttendance,
    markAllPresent,
    saveStudentLeave,
    syncAttendance,
    navigate,
    session,
    signOut,
  } = useSchool();

  const isTeacherOnly = session?.role === 'teacher';

  const [menuOpen, setMenuOpen] = useState(false);
  const [leaveFormOpen, setLeaveFormOpen] = useState(true);
  const [leaveRoll, setLeaveRoll] = useState('06');
  const [leaveType, setLeaveType] = useState('Sick Leave');
  const [leaveDuration, setLeaveDuration] = useState('1 Day (21 Dec)');
  const [leaveReason, setLeaveReason] = useState('Fever — parent called office');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const counts = useMemo(() => {
    let visiblePresent = 0;
    let absent = 0;
    let leave = 0;
    attendance.forEach((row) => {
      if (row.status === 'P') visiblePresent += 1;
      else if (row.status === 'A') absent += 1;
      else leave += 1;
    });
    return {
      total: BASE_ATTENDANCE_HIDDEN_PRESENT + attendance.length,
      present: BASE_ATTENDANCE_HIDDEN_PRESENT + visiblePresent,
      absent,
      leave,
    };
  }, [attendance]);

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = saveStudentLeave(leaveRoll, leaveType, leaveDuration, leaveReason);
    if (updated) {
      setSyncMessage(`${leaveType} logged for ${updated.name} (marked L).`);
    }
  };

  const handleMarkAll = () => {
    markAllPresent();
    setSyncMessage(`All ${counts.total} students marked Present.`);
  };

  const handleSubmitAttendance = () => {
    syncAttendance();
    setSyncMessage('Class 5 - Section A attendance & leave records synced to Reception & Admin Dashboard.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getToggleClass = (active: boolean, status: AttendanceStatus) => {
    if (!active) {
      return 'w-11 h-11 rounded-md bg-surface-container text-on-surface-variant border border-outline-variant font-label text-label-lg flex items-center justify-center transition-colors duration-state-change ease-state-change';
    }
    if (status === 'P') {
      return 'w-11 h-11 rounded-md bg-paid-badge text-on-paid-badge font-label text-label-lg flex items-center justify-center shadow-sm transition-colors duration-state-change ease-state-change';
    }
    if (status === 'A') {
      return 'w-11 h-11 rounded-md bg-due-badge text-on-due-badge font-label text-label-lg flex items-center justify-center shadow-sm transition-colors duration-state-change ease-state-change';
    }
    return 'w-11 h-11 rounded-md bg-holiday-amber text-on-holiday-amber font-label text-label-lg flex items-center justify-center shadow-sm transition-colors duration-state-change ease-state-change';
  };

  return (
    <div className="min-h-screen w-full bg-background text-on-background flex justify-center">
      {/* Mobile-First PWA Container (412px max) */}
      <div className="w-full max-w-[420px] min-h-screen flex flex-col bg-background relative">
        {/* Top Header (Deep Royal Blue #1E3A8A) */}
        <header className="sticky top-0 z-20 bg-deep-royal-blue text-on-primary px-gutter-md py-gutter-md shadow-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Toggle portal menu"
                aria-expanded={menuOpen}
                className="w-10 h-10 rounded-md bg-surface/10 border border-on-primary/20 flex items-center justify-center text-on-primary hover:bg-surface/20 transition-colors duration-state-change ease-state-change shrink-0"
              >
                {menuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
              <div className="flex flex-col min-w-0">
                <h1 className="font-headline text-title-lg text-on-primary truncate">
                  Class 5 - Section A
                </h1>
                <span className="font-mono text-mono-sm text-on-primary/85 tabular-nums">
                  21 Dec 2026
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton compact />
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface/15 border border-on-primary/25 font-label text-label-md text-on-primary whitespace-nowrap">
                Teacher
              </span>
            </div>
          </div>

          {/* Quick Navigation Drawer (Teacher role strictly sees Sign Out only) */}
          {menuOpen && (
            <nav
              aria-label="Portal navigation"
              className="mt-gutter-md pt-gutter-sm border-t border-on-primary/20 flex flex-col gap-1"
            >
              {!isTeacherOnly && (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className="w-full px-3 py-2 rounded-md text-left font-label text-label-md text-on-primary hover:bg-surface/15 flex items-center gap-gutter-sm"
                  >
                    <LayoutDashboard className="w-[18px] h-[18px]" aria-hidden="true" />
                    Back to Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('students')}
                    className="w-full px-3 py-2 rounded-md text-left font-label text-label-md text-on-primary hover:bg-surface/15 flex items-center gap-gutter-sm"
                  >
                    <Users className="w-[18px] h-[18px]" aria-hidden="true" />
                    Open Students &amp; Admissions
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={signOut}
                className="w-full px-3 py-2 rounded-md text-left font-label text-label-md text-on-primary/90 hover:bg-surface/15 flex items-center gap-gutter-sm"
              >
                <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
                Sign Out to Login
              </button>
            </nav>
          )}
        </header>

        {/* Quick Summary Strip */}
        <section aria-label="Attendance summary" className="px-gutter-md pt-gutter-md pb-gutter-xs flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs flex-wrap">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface text-on-surface border border-outline-variant font-label text-label-md tabular-nums whitespace-nowrap">
              Total: {counts.total}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container border border-paid-badge/30 font-label text-label-md tabular-nums whitespace-nowrap">
              Present: {counts.present}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-error-container text-on-error-container border border-due-badge/30 font-label text-label-md tabular-nums whitespace-nowrap">
              Absent: {counts.absent}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container border border-holiday-amber/40 font-label text-label-md tabular-nums whitespace-nowrap">
              Leave: {counts.leave}
            </span>
          </div>

          <div className="flex items-center justify-between gap-gutter-xs">
            <button
              type="button"
              aria-expanded={leaveFormOpen}
              onClick={() => setLeaveFormOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warning-container text-on-warning-container border border-holiday-amber/40 font-label text-label-md hover:opacity-90 transition-opacity duration-state-change ease-state-change whitespace-nowrap shrink-0"
            >
              <CalendarOff className="w-4 h-4" aria-hidden="true" />
              <span>Student Leave Form</span>
            </button>
            <button
              type="button"
              onClick={handleMarkAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-tint text-on-primary-container border border-primary-container font-label text-label-md hover:bg-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
            >
              <CheckCheck className="w-4 h-4" aria-hidden="true" />
              <span>Mark All Present</span>
            </button>
          </div>
        </section>

        {/* Student Leave Form Card */}
        {leaveFormOpen && (
          <section aria-label="Student leave form" className="px-gutter-md pt-gutter-xs">
            <form
              onSubmit={handleLeaveSubmit}
              className="rounded-card bg-surface text-on-surface p-gutter-md shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs">
                  <AlertCircle className="w-[18px] h-[18px] text-warning" aria-hidden="true" />
                  <h2 className="font-headline text-title-md text-on-surface">Student Leave Form</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setLeaveFormOpen(false)}
                  aria-label="Hide student leave form"
                  className="w-8 h-8 rounded-md bg-surface-container text-on-surface-variant flex items-center justify-center hover:bg-surface-container-high transition-colors duration-state-change ease-state-change"
                >
                  <X className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="col-span-2 flex flex-col gap-gutter-xs">
                  <label htmlFor="leave-student-select" className="font-label text-label-md text-on-surface-variant">
                    Student Name
                  </label>
                  <select
                    id="leave-student-select"
                    value={leaveRoll}
                    onChange={(e) => setLeaveRoll(e.target.value)}
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {attendance.map((row) => (
                      <option key={row.roll} value={row.roll}>
                        {row.roll} — {row.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="leave-type-select" className="font-label text-label-md text-on-surface-variant">
                    Leave Type
                  </label>
                  <select
                    id="leave-type-select"
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value)}
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Family / Urgent">Family / Urgent</option>
                    <option value="Half Day">Half Day</option>
                  </select>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="leave-duration-input" className="font-label text-label-md text-on-surface-variant">
                    Duration
                  </label>
                  <input
                    id="leave-duration-input"
                    type="text"
                    value={leaveDuration}
                    onChange={(e) => setLeaveDuration(e.target.value)}
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="col-span-2 flex flex-col gap-gutter-xs">
                  <label htmlFor="leave-reason-input" className="font-label text-label-md text-on-surface-variant">
                    Parent Note / Reason
                  </label>
                  <input
                    id="leave-reason-input"
                    type="text"
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="e.g. Fever — parent called office"
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded-md bg-holiday-amber text-on-holiday-amber font-label text-label-lg shadow-sm hover:opacity-90 transition-opacity duration-state-change ease-state-change"
              >
                <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Save &amp; Mark Leave (L)</span>
              </button>
            </form>
          </section>
        )}

        {/* Inline Sync Toast Feedback */}
        {syncMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mx-gutter-md mt-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-success-container text-on-success-container border border-paid-badge/30 flex items-center justify-between gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <CheckCircle2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm">{syncMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setSyncMessage(null)}
              aria-label="Dismiss sync notice"
              className="opacity-70 hover:opacity-100 shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Student Attendance List */}
        <main className="flex-1 px-gutter-md py-gutter-md pb-gutter-xl flex flex-col gap-gutter-sm">
          <ul className="flex flex-col gap-gutter-sm">
            {attendance.map((row) => {
              const absentWaMsg = `Assalam-o-Alaikum, this is a message from the School Office. ${row.name} (Class 5 - Section A, Roll #${row.roll}) is marked ABSENT today (21 Dec 2026). Kindly share the reason for absence. Thank you.`;
              return (
                <li
                  key={row.roll}
                  className="rounded-card bg-surface text-on-surface p-gutter-md shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="font-mono text-mono-sm text-on-primary-container bg-primary-tint px-2 py-1 rounded-sm tabular-nums shrink-0">
                      {row.roll}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-headline text-title-md text-on-surface truncate">
                        {row.name}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant truncate">
                        {row.parentLine}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {row.status === 'A' && (
                      <a
                        href={toWhatsAppUrl(row.phone || '0300-4128901', absentWaMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          setSyncMessage(`Opening WhatsApp absent alert for ${row.name}'s parents.`)
                        }
                        aria-label={`Send WhatsApp absent alert for ${row.name}`}
                        title="Send WhatsApp Absent Alert"
                        className="w-11 h-11 rounded-md bg-paid-badge text-on-paid-badge flex items-center justify-center hover:opacity-90 transition-opacity duration-state-change ease-state-change"
                      >
                        <WhatsAppIcon />
                      </a>
                    )}

                    <button
                      type="button"
                      aria-pressed={row.status === 'P'}
                      onClick={() => setStudentAttendance(row.roll, 'P')}
                      className={getToggleClass(row.status === 'P', 'P')}
                    >
                      P
                    </button>
                    <button
                      type="button"
                      aria-pressed={row.status === 'A'}
                      onClick={() => setStudentAttendance(row.roll, 'A')}
                      className={getToggleClass(row.status === 'A', 'A')}
                    >
                      A
                    </button>
                    <button
                      type="button"
                      aria-pressed={row.status === 'L'}
                      onClick={() => setStudentAttendance(row.roll, 'L')}
                      className={getToggleClass(row.status === 'L', 'L')}
                    >
                      L
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </main>

        {/* Sticky Bottom Bar */}
        <footer className="sticky bottom-0 z-20 bg-surface border-t border-outline-variant/80 px-gutter-md py-gutter-md shadow-[0_-4px_16px_-4px_rgba(24,28,31,0.08)]">
          <button
            type="button"
            onClick={handleSubmitAttendance}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-state-change ease-state-change"
          >
            <Send className="w-5 h-5" aria-hidden="true" />
            <span>Submit Attendance</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
