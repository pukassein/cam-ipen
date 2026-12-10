import React from 'react';
import type { BookingStatus, EquipmentStatus } from '../../types/database';

export const EquipmentStatusText: React.FC<{ status: EquipmentStatus; className?: string }> = ({
  status,
  className = '',
}) => {
  const config: Record<EquipmentStatus, { glyph: string; colorClass: string }> = {
    Disponível: { glyph: '●', colorClass: 'text-emerald-700' },
    'Em manutenção': { glyph: '▲', colorClass: 'text-amber-700' },
    'Temporariamente indisponível': { glyph: '✕', colorClass: 'text-rose-700' },
    'Em instalação': { glyph: '◆', colorClass: 'text-sky-700' },
  };

  const { glyph, colorClass } = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorClass} ${className}`}>
      <span aria-hidden="true" className="text-[10px]">
        {glyph}
      </span>
      <span>{status}</span>
    </span>
  );
};

export const BookingStatusText: React.FC<{ status: BookingStatus; className?: string }> = ({
  status,
  className = '',
}) => {
  const config: Record<BookingStatus, { glyph: string; colorClass: string }> = {
    Pendente: { glyph: '○', colorClass: 'text-amber-700' },
    Confirmado: { glyph: '●', colorClass: 'text-emerald-700' },
    Concluído: { glyph: '✓', colorClass: 'text-slate-700' },
    Rejeitado: { glyph: '✕', colorClass: 'text-rose-700' },
    Cancelado: { glyph: '—', colorClass: 'text-slate-500' },
  };

  const { glyph, colorClass } = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorClass} ${className}`}>
      <span aria-hidden="true" className="text-[10px] font-mono">
        {glyph}
      </span>
      <span>{status}</span>
    </span>
  );
};

export function getBookingCalendarTone(status: BookingStatus): string {
  switch (status) {
    case 'Pendente':
      return 'bg-amber-50 border-amber-300 text-amber-900';
    case 'Confirmado':
      return 'bg-emerald-50 border-emerald-300 text-emerald-900';
    case 'Concluído':
      return 'bg-slate-100 border-slate-300 text-slate-600';
    case 'Rejeitado':
      return 'bg-rose-50 border-rose-300 text-rose-900';
    case 'Cancelado':
      return 'bg-slate-50 border-slate-200 text-slate-400 line-through';
  }
}
