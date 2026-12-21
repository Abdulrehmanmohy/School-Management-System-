import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Calendar,
  CalendarCheck2,
  CalendarOff,
  FilePlus2,
  FileText,
  PartyPopper,
  Pencil,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import type { NoticeCategory, NoticeRecord } from '../types';

const CATEGORY_META: Record<
  NoticeCategory,
  { label: string; icon: React.ComponentType<{ className?: string }>; badgeClass: string }
> = {
  urgent: {
    label: 'Urgent Announcement',
    icon: AlertCircle,
    badgeClass: 'bg-due-badge text-on-due-badge',
  },
  exam: {
    label: 'Exam Schedule',
    icon: FileText,
    badgeClass: 'bg-primary text-on-primary',
  },
  holiday: {
    label: 'Holiday',
    icon: Sun,
    badgeClass: 'bg-holiday-amber text-on-holiday-amber',
  },
  event: {
    label: 'Annual Function / Event',
    icon: PartyPopper,
    badgeClass: 'bg-paid-badge text-on-paid-badge',
  },
};

export function NoticesScreen() {
  const {
    notices,
    schoolOpen,
    toggleSchoolOpen,
    addNotice,
    updateNotice,
    deleteNotice,
    pendingAction,
    clearPendingAction,
    showToast,
  } = useSchool();

  const [composerOpen, setComposerOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeRecord | null>(null);
  const [category, setCategory] = useState<NoticeCategory>('urgent');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateLabel, setDateLabel] = useState('Dec 21, 2026');

  useEffect(() => {
    if (pendingAction?.openNoticeModal) {
      openAddComposer();
      clearPendingAction();
    }
  }, [pendingAction, clearPendingAction]);

  const openAddComposer = () => {
    setEditingNotice(null);
    setCategory('urgent');
    setTitle('');
    setDescription('');
    setDateLabel('Dec 21, 2026');
    setComposerOpen(true);
  };

  const openEditComposer = (notice: NoticeRecord) => {
    setEditingNotice(notice);
    setCategory(notice.category);
    setTitle(notice.title);
    setDescription(notice.description);
    setDateLabel(notice.dateLabel);
    setComposerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please enter a notice title and description.', 'warning');
      return;
    }

    if (editingNotice) {
      updateNotice(editingNotice.id, {
        category,
        title: title.trim(),
        description: description.trim(),
        dateLabel: dateLabel.trim() || 'Dec 21, 2026',
      });
      showToast(`Updated "${title.trim()}".`, 'success');
    } else {
      addNotice({ category, title, description, dateLabel });
      showToast(`Published "${title.trim()}" to the notice board.`, 'success');
    }

    setComposerOpen(false);
    setEditingNotice(null);
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
      {/* Prominent Top Banner: School Status: OPEN / CLOSED */}
      <section
        aria-label="Today's school status"
        className="rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-md">
          <div
            className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
              schoolOpen ? 'bg-paid-badge text-on-paid-badge' : 'bg-due-badge text-on-due-badge'
            }`}
            aria-hidden="true"
          >
            {schoolOpen ? (
              <CalendarCheck2 className="w-6 h-6" />
            ) : (
              <CalendarOff className="w-6 h-6" />
            )}
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center flex-wrap gap-gutter-sm">
              <span className="font-headline text-headline-md text-on-surface">
                {schoolOpen ? 'School Status: OPEN' : 'School Status: CLOSED / Holiday'}
              </span>
              <span
                className={`px-3 py-0.5 rounded-full font-label text-label-md ${
                  schoolOpen ? 'bg-paid-badge text-on-paid-badge' : 'bg-due-badge text-on-due-badge'
                }`}
              >
                {schoolOpen ? 'Regular Classes' : 'Campus Closed'}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              {schoolOpen
                ? 'Monday, December 21, 2026 · Normal morning schedule (8:00 AM – 1:45 PM)'
                : 'Monday, December 21, 2026 · All regular classes and bus routes suspended'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            toggleSchoolOpen();
            showToast(
              schoolOpen
                ? 'Campus status switched to CLOSED / Holiday.'
                : 'Campus status switched to OPEN.',
              schoolOpen ? 'warning' : 'success'
            );
          }}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-md bg-surface-container text-on-surface hover:bg-surface-container-high border border-outline-variant font-label text-label-lg transition-colors duration-state-change ease-state-change shrink-0"
        >
          <ArrowLeftRight className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>{schoolOpen ? 'Switch to CLOSED / Holiday' : 'Switch to OPEN'}</span>
        </button>
      </section>

      {/* Header with "+ Add Notice / Event" Button */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Notices, Calendar &amp; Events</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Publish school-wide circulars, exam timetables, holidays, and urgent alerts
          </p>
        </div>

        <button
          type="button"
          onClick={openAddComposer}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-state-change ease-state-change shrink-0"
        >
          <FilePlus2 className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>+ Add Notice / Event</span>
        </button>
      </section>

      {/* Clean Grid of Color-Coded Notice Cards */}
      {notices.length === 0 ? (
        <article className="rounded-card bg-surface p-gutter-xl text-center border border-outline-variant text-on-surface-variant font-body text-body-md">
          No notices published. Click &ldquo;+ Add Notice / Event&rdquo; to post a circular.
        </article>
      ) : (
        <section aria-label="School notices and events" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {notices.map((notice) => {
            const meta = CATEGORY_META[notice.category];
            const Icon = meta.icon;
            return (
              <article
                key={notice.id}
                className="h-full rounded-card bg-surface text-on-surface p-gutter-lg shadow-[0_4px_12px_-2px_rgba(30,58,138,0.06),0_20px_44px_-12px_rgba(24,28,31,0.08)] border border-outline-variant/60 flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span
                      className={`inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full font-label text-label-md ${meta.badgeClass}`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {meta.label}
                    </span>
                    <div className="flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => openEditComposer(notice)}
                        aria-label={`Edit ${notice.title}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors duration-state-change ease-state-change"
                      >
                        <Pencil className="w-[17px] h-[17px]" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteNotice(notice.id);
                          showToast('Notice removed from board.', 'info');
                        }}
                        aria-label={`Delete ${notice.title}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors duration-state-change ease-state-change"
                      >
                        <Trash2 className="w-[17px] h-[17px]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <h2 className="font-headline text-title-lg text-on-surface">{notice.title}</h2>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {notice.description}
                  </p>
                </div>

                <footer className="pt-gutter-sm border-t border-outline-variant/70 flex items-center gap-gutter-xs text-on-surface-variant">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-md tabular-nums">{notice.dateLabel}</span>
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {/* Composer Modal */}
      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-composer-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-on-surface/40 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-card bg-surface border border-outline-variant shadow-[0_16px_48px_-8px_rgba(24,28,31,0.22)] p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between pb-gutter-sm border-b border-outline-variant">
              <div>
                <h2 id="notice-composer-title" className="font-headline text-title-lg text-on-surface">
                  {editingNotice ? 'Edit Notice / Event' : 'Add Notice / Event'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Circulars are displayed across the school calendar board
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close notice composer"
                className="w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container flex items-center justify-center"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Category</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  >
                    <option value="urgent">Urgent Announcement</option>
                    <option value="exam">Exam Schedule</option>
                    <option value="holiday">Holiday</option>
                    <option value="event">Annual Function / Event</option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Date / Range</span>
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    placeholder="e.g. Jan 15, 2027"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Headline</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Parent-Teacher Meeting"
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Details</span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write the circular announcement..."
                  className="w-full px-3.5 py-2 rounded-md border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none resize-none"
                />
              </label>

              <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-gutter-md py-2 rounded-md border border-outline-variant text-on-surface-variant font-label text-label-md hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
                >
                  {editingNotice ? 'Update Notice' : 'Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
