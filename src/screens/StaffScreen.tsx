import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Lock,
  Pencil,
  ShieldCheck,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { formatPkr, parsePkrInput } from '../data/seedData';
import type { StaffRecord, StaffStatusTag } from '../types';

export function StaffScreen() {
  const {
    staff,
    metrics,
    session,
    switchRole,
    addStaff,
    updateStaff,
    toggleStaffPayroll,
    showToast,
  } = useSchool();
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffRecord | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [joiningDate, setJoiningDate] = useState('Dec 21, 2026');
  const [baseSalary, setBaseSalary] = useState('Rs. 60,000');
  const [deduction, setDeduction] = useState('Rs. 0');
  const [statusTag, setStatusTag] = useState<StaffStatusTag>('Active');

  const filteredStaff = useMemo(
    () => staff.filter((member) => filter === 'all' || member.payrollStatus === filter),
    [staff, filter]
  );

  if (session?.role === 'clerk') {
    return (
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex items-center justify-center max-w-[1440px] w-full mx-auto">
        <article className="max-w-md w-full rounded-card bg-surface border border-outline-variant p-gutter-xl shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] flex flex-col items-center text-center gap-gutter-md">
          <div className="w-12 h-12 rounded-lg bg-primary-tint text-primary flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-md text-on-surface">Admin Only Section</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Staff salaries and payroll disbursements are restricted to the Admin / Principal role.
            </p>
          </div>
          <button
            type="button"
            onClick={() => switchRole('admin')}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
          >
            <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Switch to Admin / Principal</span>
          </button>
        </article>
      </main>
    );
  }

  const openAddModal = () => {
    setEditingStaff(null);
    setName('');
    setRole('');
    setJoiningDate('Dec 21, 2026');
    setBaseSalary('Rs. 60,000');
    setDeduction('Rs. 0');
    setStatusTag('Active');
    setModalOpen(true);
  };

  const openEditModal = (member: StaffRecord) => {
    setEditingStaff(member);
    setName(member.name);
    setRole(member.role);
    setJoiningDate(member.joiningDate);
    setBaseSalary(formatPkr(member.baseSalary));
    setDeduction(formatPkr(member.deduction));
    setStatusTag(member.statusTag);
    setModalOpen(true);
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) {
      showToast('Please enter staff name and role / subject.', 'warning');
      return;
    }

    const parsedSalary = parsePkrInput(baseSalary) || 60000;
    const parsedDeduction = parsePkrInput(deduction) || 0;

    if (editingStaff) {
      updateStaff(editingStaff.id, {
        name: name.trim(),
        role: role.trim(),
        joiningDate: joiningDate.trim() || editingStaff.joiningDate,
        baseSalary: parsedSalary,
        deduction: parsedDeduction,
        statusTag,
      });
      showToast(`Updated payroll record for ${name.trim()}.`, 'success');
    } else {
      const created = addStaff({
        name,
        role,
        joiningDate,
        baseSalary: parsedSalary,
        deduction: parsedDeduction,
        statusTag,
      });
      showToast(`Added ${created.name} to December payroll.`, 'success');
    }

    setEditingStaff(null);
    setModalOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
      {/* Page Heading & "+ Add Staff" Button */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center flex-wrap gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-on-surface">Staff &amp; Salaries</h1>
            <span className="inline-flex items-center gap-gutter-xs px-2.5 py-1 rounded-full bg-primary-tint text-on-primary-container border border-primary-container font-label text-label-md">
              <Lock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Admin Only
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            December 2026 faculty payroll, advances, and employment status
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-state-change ease-state-change shrink-0"
        >
          <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>+ Add Staff</span>
        </button>
      </section>

      {/* Top Summary Cards */}
      <section aria-label="Payroll summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch">
        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Total Staff</span>
            <div
              className="w-10 h-10 rounded-md bg-primary-tint text-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <BadgeCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {metrics.totalStaff}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {Math.max(0, metrics.totalStaff - 4)} Teaching · 4 Admin &amp; Support
            </span>
          </div>
        </article>

        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Salaries Paid This Month
            </span>
            <div
              className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {metrics.staffPaidCount} Staff
            </span>
            <span className="font-body text-body-sm text-on-success-container tabular-nums">
              {formatPkr(metrics.staffPaidAmount)} disbursed
            </span>
          </div>
        </article>

        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Pending Salaries</span>
            <div
              className="w-10 h-10 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {metrics.staffPendingCount} Staff
            </span>
            <span className="font-body text-body-sm text-on-warning-container tabular-nums">
              {formatPkr(metrics.staffPendingAmount)} remaining
            </span>
          </div>
        </article>

        <article className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Total Payroll Amount</span>
            <div
              className="w-10 h-10 rounded-md bg-primary-tint text-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatPkr(metrics.totalPayrollAmount)}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">December 2026 net payroll</span>
          </div>
        </article>
      </section>

      {/* Filter Pills */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div role="group" aria-label="Filter staff by salary status" className="flex flex-wrap items-center gap-gutter-sm">
          {[
            { id: 'all' as const, label: 'All' },
            { id: 'paid' as const, label: 'Paid' },
            { id: 'pending' as const, label: 'Pending' },
          ].map((pill) => {
            const isSelected = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setFilter(pill.id)}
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
      </section>

      {/* Elevated Staff & Salaries Table */}
      <article className="rounded-card bg-surface text-on-surface shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Staff Name
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Role / Subject
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Joining Date
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Base Salary
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Advance / Deduction
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Net Payable
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Status Tag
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
              {filteredStaff.map((member) => {
                const netPayable = Math.max(0, member.baseSalary - member.deduction);
                const isPaid = member.payrollStatus === 'paid';
                const tagClass =
                  member.statusTag === 'Upgraded'
                    ? 'bg-primary-tint text-on-primary-container'
                    : member.statusTag === 'Terminated'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-success-container text-on-success-container';

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-surface-container-low/70 transition-colors duration-state-change ease-state-change"
                  >
                    <td className="px-gutter-md py-3.5">
                      <div className="flex items-center gap-gutter-sm">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            member.statusTag === 'Terminated'
                              ? 'bg-surface-container text-on-surface-variant'
                              : 'bg-primary-tint text-primary'
                          }`}
                        >
                          <span className="font-label text-label-md">{member.initials}</span>
                        </div>
                        <span className="font-label text-label-lg text-on-surface whitespace-nowrap">
                          {member.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface-variant whitespace-nowrap">
                      {member.role}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                      {member.joiningDate}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface tabular-nums whitespace-nowrap">
                      {formatPkr(member.baseSalary)}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatPkr(member.deduction)}
                    </td>
                    <td className="px-gutter-md py-3.5 font-label text-label-lg text-on-surface tabular-nums whitespace-nowrap">
                      {formatPkr(netPayable)}
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-md ${tagClass}`}
                      >
                        {member.statusTag}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => openEditModal(member)}
                          aria-label={`Edit ${member.name}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors duration-state-change ease-state-change"
                        >
                          <Pencil className="w-[17px] h-[17px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = toggleStaffPayroll(member.id);
                            if (updated) {
                              showToast(
                                updated.payrollStatus === 'paid'
                                  ? `Salary marked Paid for ${updated.name}.`
                                  : `${updated.name} marked as Pending.`,
                                updated.payrollStatus === 'paid' ? 'success' : 'info'
                              );
                            }
                          }}
                          className={`inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-md font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                            isPaid
                              ? 'bg-paid-badge text-on-paid-badge hover:opacity-90'
                              : 'bg-primary text-on-primary hover:bg-primary-hover'
                          }`}
                        >
                          {isPaid && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                          <span>{isPaid ? 'Paid' : 'Mark Paid'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>

      {/* Add / Edit Staff Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-on-surface/40 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-card bg-surface border border-outline-variant shadow-[0_16px_48px_-8px_rgba(24,28,31,0.22)] p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between pb-gutter-sm border-b border-outline-variant">
              <div>
                <h2 id="staff-modal-title" className="font-headline text-title-lg text-on-surface">
                  {editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {editingStaff
                    ? 'Update salary, advance/deduction, or status'
                    : 'Onboard faculty or support staff to payroll'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingStaff(null);
                }}
                aria-label="Close staff dialog"
                className="w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container flex items-center justify-center"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ms. Sana Tariq"
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Role / Subject</span>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Biology & Science"
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Base Salary</span>
                  <input
                    type="text"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Advance / Deduction</span>
                  <input
                    type="text"
                    value={deduction}
                    onChange={(e) => setDeduction(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Joining Date</span>
                  <input
                    type="text"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Status Tag</span>
                  <select
                    value={statusTag}
                    onChange={(e) => setStatusTag(e.target.value as StaffStatusTag)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Upgraded">Upgraded</option>
                    <option value="Terminated">Terminated</option>
                  </select>
                </label>
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingStaff(null);
                  }}
                  className="px-gutter-md py-2 rounded-md border border-outline-variant text-on-surface-variant font-label text-label-md hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
                >
                  {editingStaff ? 'Save Changes' : 'Save Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
