import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  MessageCircle,
  Printer,
  Receipt,
  Search,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { formatPkr, toWhatsAppUrl } from '../data/seedData';

const BILLING_MONTHS = [
  { value: '2026-12', label: 'December 2026' },
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-10', label: 'October 2026' },
];

export function FeesScreen() {
  const {
    students,
    metrics,
    markFeePaid,
    selectedReceiptStudentId,
    setSelectedReceiptStudentId,
    globalSearch,
    pendingAction,
    clearPendingAction,
    showToast,
  } = useSchool();

  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [billingMonth, setBillingMonth] = useState('2026-12');

  useEffect(() => {
    if (pendingAction?.feeFilter) {
      setStatusFilter(pendingAction.feeFilter);
      clearPendingAction();
    }
  }, [pendingAction, clearPendingAction]);

  const orderedLedgerStudents = useMemo(() => {
    const order = ['stu-2', 'stu-1', 'stu-5', 'stu-7', 'stu-6', 'stu-3', 'stu-4'];
    const seedOrderMap = new Map(order.map((id, idx) => [id, idx]));
    return [...students].sort((a, b) => {
      const aIdx = seedOrderMap.has(a.id) ? seedOrderMap.get(a.id)! : -1;
      const bIdx = seedOrderMap.has(b.id) ? seedOrderMap.get(b.id)! : -1;
      if (aIdx === -1 && bIdx === -1) return 0;
      return aIdx - bIdx;
    });
  }, [students]);

  const filteredRows = useMemo(() => {
    const q = (ledgerSearch || globalSearch).trim().toLowerCase();
    return orderedLedgerStudents.filter((stu) => {
      const matchesStatus = statusFilter === 'all' || stu.monthlyFeeStatus === statusFilter;
      const matchesQuery =
        !q ||
        stu.name.toLowerCase().includes(q) ||
        stu.rollNo.toLowerCase().includes(q) ||
        stu.className.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orderedLedgerStudents, statusFilter, ledgerSearch, globalSearch]);

  const receiptStudent =
    students.find((s) => s.id === selectedReceiptStudentId) ?? students[0];

  const billingMonthLabel =
    BILLING_MONTHS.find((m) => m.value === billingMonth)?.label ?? 'December 2026';

  const receiptNumber = receiptStudent
    ? `#REC-${1200 + Number(receiptStudent.rollNo.slice(-2))}`
    : '#REC-1208';

  const handlePrintPdf = () => {
    showToast(`Fee Receipt (PDF) prepared for ${receiptStudent?.name ?? 'student'}.`, 'success');
    window.print();
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
      {/* Page Heading */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Fee &amp; Annual Fund Tracker</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Track monthly tuition collection, annual fund balances, and 1-click WhatsApp reminders
          </p>
        </div>
      </section>

      {/* Top Summary Strip: Total Collected, Total Pending, Defaulters Count */}
      <section aria-label="Fee summary" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Total Collected</span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatPkr(metrics.monthlyCollected)}
            </span>
            <span className="font-body text-body-sm text-on-success-container">
              {metrics.paidCount} students paid · {metrics.collectionPct}%
            </span>
          </div>
          <div
            className="w-11 h-11 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <CheckCircle2 className="w-[22px] h-[22px]" />
          </div>
        </article>

        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Total Pending</span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatPkr(metrics.totalPending)}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Rs. {Math.round(metrics.pendingTuition / 1000)}k tuition + Rs.{' '}
              {Math.round(metrics.pendingAnnualFund / 1000)}k annual fund
            </span>
          </div>
          <div
            className="w-11 h-11 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Clock className="w-[22px] h-[22px]" />
          </div>
        </article>

        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Defaulters Count</span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {metrics.defaultersCount} Students
            </span>
            <span className="font-body text-body-sm text-error">Overdue past 10th of month</span>
          </div>
          <div
            className="w-11 h-11 rounded-md bg-error-container text-on-error-container flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <AlertTriangle className="w-[22px] h-[22px]" />
          </div>
        </article>
      </section>

      {/* Filter Bar: Tab Toggle Pills + Search Bar + Month Selector Dropdown */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
        <div role="group" aria-label="Filter fee status" className="flex flex-wrap items-center gap-gutter-sm">
          {[
            { id: 'all' as const, label: 'All Students' },
            { id: 'paid' as const, label: 'Paid' },
            { id: 'unpaid' as const, label: 'Unpaid / Defaulters' },
          ].map((pill) => {
            const isSelected = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setStatusFilter(pill.id)}
                className={`px-gutter-md py-2 rounded-full font-label text-label-lg border transition-colors duration-state-change ease-state-change ${
                  isSelected
                    ? 'bg-primary text-on-primary border-primary shadow-sm'
                    : 'bg-surface text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
          <div className="relative flex items-center w-full sm:w-64">
            <Search
              aria-hidden="true"
              className="w-[18px] h-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
            />
            <input
              type="search"
              value={ledgerSearch}
              onChange={(e) => setLedgerSearch(e.target.value)}
              aria-label="Filter ledger by student name"
              placeholder="Filter by student name..."
              className="w-full pl-9 pr-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
            />
          </div>

          <select
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            aria-label="Select billing month"
            className="px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-label text-label-lg focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
          >
            {BILLING_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Main Split: Elevated Fee Table + Floating "Fee Receipt (PDF)" Preview */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Elevated Data Table */}
        <article className="xl:col-span-8 rounded-card bg-surface text-on-surface shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Student Name
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Class
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Monthly Fee
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Annual Fund Balance
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant text-right"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/70">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-gutter-md py-10 text-center font-body text-body-md text-on-surface-variant">
                      No ledger records match the active filter.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((stu) => {
                    const isPaid = stu.monthlyFeeStatus === 'paid';
                    const totalDue = stu.monthlyFee + stu.annualFundDue;
                    const waMessage = `Assalam-o-Alaikum, this is a gentle reminder from the School Office regarding ${stu.name} (${stu.className}, ${stu.rollNo}). Pending dues for ${billingMonthLabel}: ${formatPkr(totalDue)} (Monthly Tuition: ${formatPkr(stu.monthlyFee)}${stu.annualFundDue > 0 ? ` + Annual Fund: ${formatPkr(stu.annualFundDue)}` : ''}). Kindly submit at the school fee counter. Thank you.`;

                    return (
                      <tr
                        key={stu.id}
                        className="hover:bg-surface-container-low/70 transition-colors duration-state-change ease-state-change"
                      >
                        <td className="px-gutter-md py-3.5">
                          <div className="flex flex-col">
                            <span className="font-label text-label-lg text-on-surface">{stu.name}</span>
                            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                              {stu.rollNo}
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface whitespace-nowrap">
                          {stu.className}
                        </td>
                        <td className="px-gutter-md py-3.5 font-label text-label-lg text-on-surface tabular-nums whitespace-nowrap">
                          {formatPkr(stu.monthlyFee)}
                        </td>
                        <td
                          className={`px-gutter-md py-3.5 font-body text-body-md tabular-nums whitespace-nowrap ${
                            stu.annualFundDue > 0 ? 'text-error' : 'text-on-surface-variant'
                          }`}
                        >
                          {stu.annualFundDue > 0 ? `${formatPkr(stu.annualFundDue)} due` : 'Rs. 0 (Cleared)'}
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-md ${
                              isPaid
                                ? 'bg-paid-badge text-on-paid-badge'
                                : 'bg-due-badge text-on-due-badge'
                            }`}
                          >
                            {isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                        </td>
                        <td className="px-gutter-md py-3.5 text-right">
                          {isPaid ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedReceiptStudentId(stu.id);
                                showToast(`Loaded receipt preview for ${stu.name}.`, 'info');
                              }}
                              className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-md bg-surface-container text-on-surface hover:bg-surface-container-high font-label text-label-md transition-colors duration-state-change ease-state-change"
                            >
                              <Receipt className="w-4 h-4" aria-hidden="true" />
                              <span>Receipt</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-gutter-sm">
                              <a
                                href={toWhatsAppUrl(stu.phone, waMessage)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  showToast(`Opening WhatsApp reminder for ${stu.name}.`, 'success')
                                }
                                aria-label={`Send WhatsApp fee reminder to ${stu.name}`}
                                className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-md bg-paid-badge text-on-paid-badge font-label text-label-md hover:opacity-90 transition-opacity duration-state-change ease-state-change"
                              >
                                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                                <span>WhatsApp</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  markFeePaid(stu.id);
                                  showToast(`Marked ${stu.name} as Paid and updated receipt.`, 'success');
                                }}
                                className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change ease-state-change whitespace-nowrap"
                              >
                                <span>Mark Paid</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </article>

        {/* Floating / Elevated Preview: Printable "Fee Receipt (PDF)" */}
        {receiptStudent && (
          <aside
            aria-label="Fee Receipt PDF Preview"
            className="xl:col-span-4 rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_8px_24px_-4px_rgba(30,58,138,0.12),0_20px_48px_-12px_rgba(24,28,31,0.12)] border border-primary-container flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <FileText className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-on-surface">Fee Receipt (PDF)</h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-tint text-on-primary-container font-mono text-mono-sm tabular-nums">
                {receiptNumber}
              </span>
            </div>

            {/* Printable Receipt Sheet */}
            <div
              id="printable-receipt"
              className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                <div
                  className="w-9 h-9 rounded-md bg-deep-royal-blue text-on-primary flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <GraduationCap className="w-[18px] h-[18px]" />
                </div>
                <div className="flex flex-col">
                  <span className="font-headline text-title-md text-on-surface">School Management System</span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Official Tuition &amp; Fund Receipt
                  </span>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-y-gutter-sm gap-x-gutter-md">
                <div className="flex flex-col">
                  <dt className="font-body text-body-sm text-on-surface-variant">Student Name</dt>
                  <dd className="font-label text-label-lg text-on-surface">{receiptStudent.name}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="font-body text-body-sm text-on-surface-variant">Class / Section</dt>
                  <dd className="font-label text-label-lg text-on-surface">{receiptStudent.className}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="font-body text-body-sm text-on-surface-variant">Billing Month</dt>
                  <dd className="font-body text-body-md text-on-surface">{billingMonthLabel}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="font-body text-body-sm text-on-surface-variant">Payment Date</dt>
                  <dd className="font-body text-body-md text-on-surface tabular-nums">
                    {receiptStudent.lastPaymentDate ?? 'Dec 21, 2026'}
                  </dd>
                </div>
              </dl>

              <div className="pt-gutter-sm border-t border-dashed border-outline flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-lg text-on-surface-variant">Amount Paid</span>
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {formatPkr(receiptStudent.monthlyFee)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-3 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
            >
              <Printer className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Print / Download PDF</span>
            </button>
          </aside>
        )}
      </section>
    </main>
  );
}
