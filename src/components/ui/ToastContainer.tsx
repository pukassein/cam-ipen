import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed inset-x-3 bottom-3 z-50 flex flex-col gap-2 pointer-events-none sm:left-auto sm:right-4 sm:bottom-4 sm:w-full sm:max-w-sm"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles = {
          success: {
            border: 'border-emerald-200 bg-white',
            icon: <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />,
          },
          error: {
            border: 'border-rose-200 bg-white',
            icon: <XCircle className="h-4 w-4 text-rose-700 shrink-0" />,
          },
          warning: {
            border: 'border-amber-200 bg-white',
            icon: <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />,
          },
          info: {
            border: 'border-sky-200 bg-white',
            icon: <Info className="h-4 w-4 text-[#0a2540] shrink-0" />,
          },
        }[toast.variant];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 border p-3.5 shadow-md ${styles.border}`}
          >
            <div className="mt-0.5">{styles.icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900">{toast.title}</p>
              {toast.description && <p className="mt-0.5 text-xs text-slate-600">{toast.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Fechar notificação"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
