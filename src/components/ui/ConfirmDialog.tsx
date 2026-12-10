import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const ConfirmDialog: React.FC = () => {
  const { confirmOptions, closeConfirm } = useApp();
  const [busy, setBusy] = useState(false);

  if (!confirmOptions) return null;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await confirmOptions.onConfirm();
      closeConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md border border-slate-200 bg-white p-4 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {confirmOptions.destructive && (
              <div className="mt-0.5 text-rose-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
            )}
            <div>
              <h3 id="confirm-dialog-title" className="font-display text-base font-semibold text-slate-900">
                {confirmOptions.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{confirmOptions.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeConfirm}
            className="flex h-11 w-11 shrink-0 items-center justify-center text-slate-500 hover:text-slate-800"
            aria-label="Fechar janela de confirmação"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:flex sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={closeConfirm}
            disabled={busy}
            className="min-h-11 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap sm:text-xs"
          >
            {confirmOptions.cancelLabel || 'Cancelar'}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className={`min-h-11 px-4 py-2 text-sm font-medium text-white whitespace-nowrap sm:text-xs ${
              confirmOptions.destructive
                ? 'bg-rose-700 hover:bg-rose-800'
                : 'bg-[#0a2540] hover:bg-[#123b66]'
            } disabled:opacity-60`}
          >
            {busy ? 'Processando...' : confirmOptions.confirmLabel || 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
};
