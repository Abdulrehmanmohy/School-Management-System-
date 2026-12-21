import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  ClipboardCheck,
  FilePlus2,
  Receipt,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SEED_RECENT_EXTRA_PAYMENTS, formatPkr } from '../data/seedData';

export function DashboardScreen() {
  const { navigate, students, setSelectedReceiptStudentId, metrics, session } = useSchool();
  const isReception = session?.role === 'clerk';

  const recentPayments = useMemo(() => {
    const byId = new Map(students.map((s) => [s.id, s]));
    const orderedIds = ['stu-1', 'stu-2', 'stu-6', 'stu-7'];
    const items: {
      id: string;
      studentId?: string;
      name: string;
      meta: string;
      amount: number;
      status: 'paid' | 'unpaid';
    }[] = [];

    const ayesha = byId.get('stu-1');
    if (ayesha) {
      items.push({
        id: ayesha.id,
        studentId: ayesha.id,
        name: ayesha.name,
        meta: `${ayesha.className} · ${ayesha.rollNo}`,
        amount: ayesha.monthlyFee,
        status: ayesha.monthlyFeeStatus,
      });
    }

    const hamza = byId.get('stu-2');
    if (hamza) {
      items.push({
        id: hamza.id,
        studentId: hamza.id,
        name: hamza.name,
        meta: `${hamza.className} · ${hamza.rollNo}`,
        amount: hamza.monthlyFee,
        status: hamza.monthlyFeeStatus,
      });
    }

    SEED_RECENT_EXTRA_PAYMENTS.forEach((extra) => {
      items.push({
        id: extra.id,
        name: extra.studentName,
        meta: extra.meta,
        amount: extra.amount,
        status: extra.status,
      });
    });

    orderedIds.slice(2).forEach((id) => {
      const stu = byId.get(id);
      if (stu) {
        items.push({
          id: stu.id,
          studentId: stu.id,
          name: stu.name,
          meta: `${stu.className} · ${stu.rollNo}`,
          amount: stu.monthlyFee,
          status: stu.monthlyFeeStatus,
        });
      }
    });

    const newlyAdded = students.filter((s) => !s.id.startsWith('stu-') || s.id.length > 6);
    if (newlyAdded.length > 0) {
      return [
        ...newlyAdded.slice(0, 2).map((s) => ({
          id: s.id,
          studentId: s.id,
          name: s.name,
          meta: `${s.className} · ${s.rollNo}`,
          amount: s.monthlyFee,
          status: s.monthlyFeeStatus,
        })),
        ...items,
      ].slice(0, 5);
    }

    return items.slice(0, 5);
  }, [students]);

  const maxChartValue = useMemo(() => {
    const highest = Math.max(...metrics.collectionSeries.map((p) => p.invoiced));
    return Math.max(890000, highest * 1.06);
  }, [metrics.collectionSeries]);

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1360px] w-full mx-auto">
      {/* Page Heading & Quick Action Pill Buttons */}
      <section className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {isReception ? 'Reception Overview' : 'Principal Overview'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {isReception
              ? 'Academic Year 2026–2027 · December Collection & Attendance Summary'
              : 'Academic Year 2026–2027 · December Collection, Payroll & Attendance Summary'}
          </p>
        </div>

        {/* Quick Action Pill Buttons */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('students', { openAdmissionPanel: true })}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
          >
            <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>+ New Admission</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('fees', { feeFilter: 'all' })}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-full bg-surface text-primary border border-outline-variant hover:border-primary hover:bg-primary-tint font-label text-label-lg shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            <Banknote className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Collect Fee</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('fees', { feeFilter: 'unpaid' })}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-full bg-surface text-on-surface border border-outline-variant hover:border-primary hover:bg-surface-container font-label text-label-lg shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            <AlertTriangle className="w-[18px] h-[18px] text-warning" aria-hidden="true" />
            <span>View Defaulters</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('notices', { openNoticeModal: true })}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-full bg-surface text-on-surface border border-outline-variant hover:border-primary hover:bg-surface-container font-label text-label-lg shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            <FilePlus2 className="w-[18px] h-[18px] text-primary" aria-hidden="true" />
            <span>Add Notice</span>
          </button>
        </div>
      </section>

      {/* Top Row: KPI Cards (5 for Admin, 4 for Reception hiding Salaries) */}
      <section
        aria-label="Key performance indicators"
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          isReception ? 'xl:grid-cols-4' : 'xl:grid-cols-5'
        } gap-gutter-md lg:gap-gutter-lg items-stretch`}
      >
        {/* KPI 1: Total Strength */}
        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Total Strength</span>
            <div
              className="w-10 h-10 rounded-md bg-primary-tint text-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {metrics.totalStudents} Students
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Grades 1–10 · 14 Sections
            </span>
          </div>
        </article>

        {/* KPI 2: Monthly Invoice vs Collected */}
        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Invoice vs Collected
            </span>
            <div
              className="w-10 h-10 rounded-md bg-primary-tint text-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface tabular-nums">
                {formatPkr(metrics.monthlyCollected)}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                / {formatPkr(metrics.monthlyInvoiced)} ({metrics.collectionPct}%)
              </span>
            </div>
            <div
              className="w-full h-2 rounded-full bg-surface-container overflow-hidden"
              aria-label={`${metrics.collectionPct}% collected`}
            >
              <div
                className="h-2 rounded-full bg-primary transition-[width] duration-300"
                style={{ width: `${metrics.collectionPct}%` }}
              />
            </div>
          </div>
        </article>

        {/* KPI 3: Pending Annual Fund */}
        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Pending Annual Fund</span>
            <div
              className="w-10 h-10 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatPkr(metrics.pendingAnnualFund)}
            </span>
            <span className="font-body text-body-sm text-on-warning-container">
              {metrics.defaultersCount} accounts outstanding
            </span>
          </div>
        </article>

        {/* KPI 4: Staff Salaries Paid/Pending (Admin Only) */}
        {!isReception && (
          <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface-variant">
                Staff Salaries
              </span>
              <div
                className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Banknote className="w-5 h-5" />
              </div>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-title-lg text-on-surface tabular-nums">
                {metrics.staffPaidCount} Paid / {metrics.staffPendingCount} Pending
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                December 2026 payroll
              </span>
            </div>
          </article>
        )}

        {/* KPI 5: Today's Attendance (Live Synced from Teacher Screen) */}
        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Today&apos;s Attendance
            </span>
            <div
              className="w-10 h-10 rounded-md bg-primary-tint text-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <button
              type="button"
              onClick={() => navigate('attendance')}
              className="text-left group"
            >
              <span className="font-headline text-headline-md text-on-surface group-hover:text-primary tabular-nums transition-colors">
                {metrics.attendanceSummary.present}/{metrics.attendanceSummary.total} ({metrics.attendanceSummary.pct}%)
              </span>
            </button>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {metrics.attendanceSummary.absent} Absent · {metrics.attendanceSummary.leave} Leave
            </span>
          </div>
        </article>
      </section>

      {/* Middle Section: Bar Chart + Recent Fee Payments Feed */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Monthly Fee Collection Bar Chart */}
        <article className="xl:col-span-7 h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-lg">
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg text-on-surface">Monthly Fee Collection</h2>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Collected vs. invoiced tuition (last 6 months, PKR)
              </p>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-gutter-md">
              <div className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-primary" aria-hidden="true" />
                <span className="font-label text-label-md text-on-surface-variant">Collected</span>
              </div>
              <div className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-primary-container" aria-hidden="true" />
                <span className="font-label text-label-md text-on-surface-variant">Invoiced</span>
              </div>
            </div>
          </header>

          {/* Bar Chart Plot */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <div className="grid grid-cols-6 gap-gutter-sm sm:gap-gutter-md items-end h-[220px] px-gutter-xs border-b border-outline-variant pb-gutter-sm">
              {metrics.collectionSeries.map((pt) => {
                const invoicedHeight = Math.max(12, Math.round((pt.invoiced / maxChartValue) * 100));
                const collectedHeight = Math.max(12, Math.round((pt.collected / maxChartValue) * 100));
                const labelText = `${Math.round(pt.collected / 1000)}k`;
                return (
                  <div key={pt.month} className="flex flex-col items-center justify-end gap-gutter-xs h-full">
                    <span
                      className={`tabular-nums ${
                        pt.isCurrent
                          ? 'font-label text-label-md text-primary'
                          : 'font-body text-body-sm text-on-surface-variant'
                      }`}
                    >
                      {labelText}
                    </span>
                    <div className="w-full max-w-[44px] h-[160px] flex items-end gap-1 justify-center">
                      <div
                        className="w-4 rounded-t-sm bg-primary-container transition-[height] duration-300"
                        style={{ height: `${invoicedHeight}%` }}
                        title={`Invoiced: ${formatPkr(pt.invoiced)}`}
                      />
                      <div
                        className="w-4 rounded-t-sm bg-primary transition-[height] duration-300"
                        style={{ height: `${collectedHeight}%` }}
                        title={`Collected: ${formatPkr(pt.collected)}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* X-Axis Labels */}
            <div className="grid grid-cols-6 gap-gutter-sm sm:gap-gutter-md px-gutter-xs text-center">
              {metrics.collectionSeries.map((pt) => (
                <span
                  key={pt.month}
                  className={`font-label text-label-md ${
                    pt.isCurrent ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  {pt.month}
                </span>
              ))}
            </div>
          </div>
        </article>

        {/* Compact Recent Fee Payments Feed */}
        <article className="xl:col-span-5 h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg text-on-surface">Recent Fee Payments</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Latest student ledger activity</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('fees', { feeFilter: 'all' })}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-primary-hover transition-colors duration-state-change ease-state-change"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          <ul className="flex flex-col divide-y divide-outline-variant/70">
            {recentPayments.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => {
                    if (item.studentId) setSelectedReceiptStudentId(item.studentId);
                    navigate('fees', { feeFilter: item.status === 'unpaid' ? 'unpaid' : 'all' });
                  }}
                  className="w-full flex items-center justify-between gap-gutter-md text-left rounded-md hover:bg-surface-container-low/80 px-1.5 -mx-1.5 py-1 transition-colors duration-state-change ease-state-change"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-body text-title-md text-on-surface truncate">{item.name}</span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums truncate">
                      {item.meta}
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <span className="font-label text-label-lg text-on-surface tabular-nums">
                      {formatPkr(item.amount)}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                        item.status === 'paid'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {item.status === 'paid' ? 'Paid' : 'Pending'}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}
