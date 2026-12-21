import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, UserPlus, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { formatPkr, parsePkrInput } from '../data/seedData';
import type { ClassCategory, StudentRecord } from '../types';

const FILTER_OPTIONS: { id: 'all' | ClassCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'playgroup', label: 'Playgroup' },
  { id: 'nursery', label: 'Nursery' },
  { id: 'prep', label: 'Prep' },
  { id: 'class1-10', label: 'Class 1–10' },
];

const CLASS_OPTIONS = [
  'Playgroup',
  'Nursery',
  'Prep',
  'Class 1',
  'Class 5',
  'Class 6',
  'Class 8',
  'Class 9',
  'Class 10',
];

export function StudentsScreen() {
  const {
    students,
    routes,
    metrics,
    globalSearch,
    addStudent,
    updateStudent,
    navigate,
    setSelectedReceiptStudentId,
    pendingAction,
    clearPendingAction,
    showToast,
  } = useSchool();

  const [classFilter, setClassFilter] = useState<'all' | ClassCategory>('all');
  const [panelOpen, setPanelOpen] = useState(true);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [viewingStudent, setViewingStudent] = useState<StudentRecord | null>(null);

  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [studentClass, setStudentClass] = useState('Class 8');
  const [phone, setPhone] = useState('');
  const [monthlyFee, setMonthlyFee] = useState('Rs. 18,500');
  const [annualFund, setAnnualFund] = useState('Rs. 12,000');
  const [busRouteId, setBusRouteId] = useState('route-1');

  useEffect(() => {
    if (pendingAction?.openAdmissionPanel) {
      setEditingStudent(null);
      resetForm();
      setPanelOpen(true);
      clearPendingAction();
    }
  }, [pendingAction, clearPendingAction]);

  const resetForm = () => {
    setStudentName('');
    setFatherName('');
    setStudentClass('Class 8');
    setPhone('');
    setMonthlyFee('Rs. 18,500');
    setAnnualFund('Rs. 12,000');
    setBusRouteId('route-1');
  };

  const openNewAdmission = () => {
    setEditingStudent(null);
    resetForm();
    setPanelOpen(true);
  };

  const openEditStudent = (student: StudentRecord) => {
    setEditingStudent(student);
    setStudentName(student.name);
    setFatherName(student.fatherName);
    setStudentClass(student.className.split('-')[0] || 'Class 8');
    setPhone(student.phone);
    setMonthlyFee(formatPkr(student.monthlyFee));
    setAnnualFund(formatPkr(student.annualFundAmount));
    setBusRouteId(student.busRouteId);
    setPanelOpen(true);
  };

  const filteredStudents = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return students.filter((stu) => {
      const matchesCat = classFilter === 'all' || stu.category === classFilter;
      const matchesSearch =
        !q ||
        stu.name.toLowerCase().includes(q) ||
        stu.rollNo.toLowerCase().includes(q) ||
        stu.className.toLowerCase().includes(q) ||
        stu.fatherName.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [students, classFilter, globalSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !fatherName.trim()) {
      showToast('Please enter both student name and father name.', 'warning');
      return;
    }

    const parsedMonthly = parsePkrInput(monthlyFee) || 18500;
    const parsedAnnual = parsePkrInput(annualFund) || 12000;

    if (editingStudent) {
      updateStudent(editingStudent.id, {
        name: studentName.trim(),
        fatherName: fatherName.trim(),
        className: studentClass.includes('-') ? studentClass : `${studentClass}-A`,
        phone: phone.trim() || editingStudent.phone,
        monthlyFee: parsedMonthly,
        annualFundAmount: parsedAnnual,
        busRouteId,
      });
      showToast(`Updated profile for ${studentName.trim()}.`, 'success');
      setEditingStudent(null);
      resetForm();
    } else {
      const created = addStudent({
        name: studentName,
        fatherName,
        className: studentClass,
        phone,
        monthlyFee: parsedMonthly,
        annualFundAmount: parsedAnnual,
        busRouteId,
      });
      showToast(`Enrolled ${created.name} (${created.rollNo}).`, 'success');
      resetForm();
    }
  };

  const routeNameById = (id: string) => {
    if (id === 'none') return 'No Transport (Self Drop-off)';
    const route = routes.find((r) => r.id === id);
    return route ? `${route.vehicleLabel} — ${route.routeTitle}` : 'No Transport';
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
      {/* Header Row: Title + Class Filter Chips + "+ New Admission" Button */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface">Students &amp; Admissions</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {metrics.totalStudents} enrolled students across Playgroup through Class 10
            </p>
          </div>

          <button
            type="button"
            onClick={openNewAdmission}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-state-change ease-state-change shrink-0"
          >
            <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>+ New Admission</span>
          </button>
        </div>

        {/* Class Filter Chips */}
        <div role="group" aria-label="Filter students by class" className="flex flex-wrap items-center gap-gutter-sm">
          {FILTER_OPTIONS.map((opt) => {
            const isSelected = classFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setClassFilter(opt.id)}
                className={`px-gutter-md py-1.5 rounded-full font-label text-label-md border transition-colors duration-state-change ease-state-change ${
                  isSelected
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Workspace: Elevated Data Table + Slide-Over "+ New Admission" Form Panel */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Elevated Data Table Card */}
        <article
          className={`${
            panelOpen ? 'xl:col-span-8' : 'xl:col-span-12'
          } rounded-card bg-surface text-on-surface shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 overflow-hidden`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Roll No
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Student
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Father&apos;s Name
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Class/Section
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Phone
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Monthly Fee
                  </th>
                  <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                    Annual Fund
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
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-gutter-md py-10 text-center font-body text-body-md text-on-surface-variant">
                      No students match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu) => (
                    <tr
                      key={stu.id}
                      className="hover:bg-surface-container-low/70 transition-colors duration-state-change ease-state-change"
                    >
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                        {stu.rollNo}
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <div className="flex items-center gap-gutter-sm">
                          <div className="w-8 h-8 rounded-full bg-primary-tint text-primary flex items-center justify-center shrink-0">
                            <span className="font-label text-label-md">{stu.initials}</span>
                          </div>
                          <span className="font-label text-label-lg text-on-surface whitespace-nowrap">
                            {stu.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface-variant whitespace-nowrap">
                        {stu.fatherName}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface whitespace-nowrap">
                        {stu.className}
                      </td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                        {stu.phone}
                      </td>
                      <td className="px-gutter-md py-3.5 font-label text-label-lg text-on-surface tabular-nums whitespace-nowrap">
                        {formatPkr(stu.monthlyFee)}
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-md ${
                            stu.annualFundStatus === 'paid'
                              ? 'bg-paid-badge text-on-paid-badge'
                              : 'bg-due-badge text-on-due-badge'
                          }`}
                        >
                          {stu.annualFundStatus === 'paid' ? 'Paid' : 'Due'}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3.5 text-right">
                        <div className="inline-flex items-center gap-gutter-xs">
                          <button
                            type="button"
                            onClick={() => setViewingStudent(stu)}
                            aria-label={`View ${stu.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors duration-state-change ease-state-change"
                          >
                            <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditStudent(stu)}
                            aria-label={`Edit ${stu.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors duration-state-change ease-state-change"
                          >
                            <Pencil className="w-[17px] h-[17px]" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>

        {/* Slide-Over Form Panel for "+ New Admission" / Edit Student */}
        {panelOpen && (
          <aside
            aria-label={editingStudent ? 'Edit Student form' : 'New Admission form'}
            className="xl:col-span-4 rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-primary-container flex flex-col gap-gutter-md"
          >
            <header className="flex items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-title-lg text-on-surface">
                  {editingStudent ? 'Edit Student' : 'New Admission'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {editingStudent
                    ? `Updating ${editingStudent.rollNo}`
                    : 'Enroll a student and assign fee schedule'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPanelOpen(false);
                  setEditingStudent(null);
                }}
                aria-label="Close New Admission panel"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-state-change ease-state-change"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Student Name</span>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Rayyan Siddiqui"
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Father Name</span>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="e.g. Tariq Siddiqui"
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Class</span>
                  <select
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                  >
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Phone</span>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-0000000"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md tabular-nums placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Monthly Fee</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Annual Fund</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={annualFund}
                    onChange={(e) => setAnnualFund(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Bus Route</span>
                <select
                  value={busRouteId}
                  onChange={(e) => setBusRouteId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
                >
                  <option value="none">No Transport (Self Drop-off)</option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.vehicleLabel} — {route.routeTitle.split('→')[0].trim()}
                    </option>
                  ))}
                </select>
              </label>

              <div className="pt-gutter-sm flex items-center justify-end gap-gutter-sm border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    setPanelOpen(false);
                    setEditingStudent(null);
                  }}
                  className="px-gutter-md py-2.5 rounded-md bg-surface text-on-surface-variant border border-outline-variant hover:bg-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                >
                  {editingStudent ? 'Save Changes' : 'Save Admission'}
                </button>
              </div>
            </form>
          </aside>
        )}
      </section>

      {/* View Student Profile Modal */}
      {viewingStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-on-surface/40 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-card bg-surface border border-outline-variant shadow-[0_16px_48px_-8px_rgba(24,28,31,0.22)] p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
              <div className="flex items-center gap-gutter-md">
                <div className="w-12 h-12 rounded-full bg-primary-tint text-primary flex items-center justify-center shrink-0">
                  <span className="font-headline text-title-md">{viewingStudent.initials}</span>
                </div>
                <div className="flex flex-col">
                  <h2 id="student-profile-title" className="font-headline text-title-lg text-on-surface">
                    {viewingStudent.name}
                  </h2>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {viewingStudent.rollNo} · {viewingStudent.className}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingStudent(null)}
                aria-label="Close student profile"
                className="w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container flex items-center justify-center"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-y-gutter-md gap-x-gutter-md">
              <div className="flex flex-col">
                <dt className="font-body text-body-sm text-on-surface-variant">Father&apos;s Name</dt>
                <dd className="font-label text-label-lg text-on-surface">{viewingStudent.fatherName}</dd>
              </div>
              <div className="flex flex-col">
                <dt className="font-body text-body-sm text-on-surface-variant">Phone</dt>
                <dd className="font-label text-label-lg text-on-surface tabular-nums">
                  {viewingStudent.phone}
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="font-body text-body-sm text-on-surface-variant">Monthly Fee</dt>
                <dd className="font-label text-label-lg text-on-surface tabular-nums">
                  {formatPkr(viewingStudent.monthlyFee)}
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="font-body text-body-sm text-on-surface-variant">Annual Fund</dt>
                <dd className="font-label text-label-lg text-on-surface">
                  {viewingStudent.annualFundStatus === 'paid'
                    ? 'Paid (Cleared)'
                    : `${formatPkr(viewingStudent.annualFundDue)} due`}
                </dd>
              </div>
              <div className="col-span-2 flex flex-col">
                <dt className="font-body text-body-sm text-on-surface-variant">Transport Route</dt>
                <dd className="font-body text-body-md text-on-surface">
                  {routeNameById(viewingStudent.busRouteId)}
                </dd>
              </div>
            </dl>

            <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  const target = viewingStudent;
                  setViewingStudent(null);
                  openEditStudent(target);
                }}
                className="px-gutter-md py-2 rounded-md bg-surface-container text-on-surface hover:bg-surface-container-high font-label text-label-md"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedReceiptStudentId(viewingStudent.id);
                  setViewingStudent(null);
                  navigate('fees');
                }}
                className="px-gutter-md py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
              >
                Open Fee Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
