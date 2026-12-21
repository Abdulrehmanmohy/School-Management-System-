import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

export function ToastBanner() {
  const { toast, dismissToast } = useSchool();
  if (!toast) return null;

  const toneClasses =
    toast.tone === 'success'
      ? 'bg-success-container text-on-success-container border-paid-badge/40'
      : toast.tone === 'warning'
      ? 'bg-warning-container text-on-warning-container border-holiday-amber/40'
      : 'bg-primary-tint text-on-primary-container border-primary-container';

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
      ? AlertTriangle
      : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm"
    >
      <div
        className={`px-gutter-md py-2.5 rounded-full border shadow-[0_6px_20px_-4px_rgba(30,58,138,0.18)] flex items-center gap-gutter-sm ${toneClasses}`}
      >
        <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
        <span className="font-label text-label-md">{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="ml-1 opacity-70 hover:opacity-100 flex items-center justify-center"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
