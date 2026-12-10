import React from 'react';
import { ArrowRight, Calendar, Clock, Cpu } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { STATIC_EQUIPMENT } from '../../data/staticContent';
import { formatDateBR, toISODate } from '../../utils/formatters';
import { BookingStatusText, EquipmentStatusText } from '../ui/StatusIndicator';

interface AdminOverviewSectionProps {
  onNavigateSection: (section: 'bookings' | 'equipment' | 'users' | 'announcements') => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({ onNavigateSection }) => {
  const { db, getEquipmentStatusRecord } = useApp();

  if (!db) return null;

  const todayISO = toISODate(new Date());

  const getEquipName = (id: string) =>
    STATIC_EQUIPMENT.find((e) => e.id === id)?.name || id;

  const todayBookings = db.bookings
    .filter((b) => b.date === todayISO && b.status !== 'Cancelado' && b.status !== 'Rejeitado')
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const pendingBookings = db.bookings
    .filter((b) => b.status === 'Pendente')
    .sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time));

  const upcomingBookings = db.bookings
    .filter((b) => b.date > todayISO && b.status === 'Confirmado')
    .sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time))
    .slice(0, 6);

  const availableCount = STATIC_EQUIPMENT.filter(
    (eq) => getEquipmentStatusRecord(eq.id).status === 'Disponível'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-display text-xl font-bold text-[#0a2540]">Visão geral</h1>
          <p className="mt-1 text-sm text-slate-600">
            Resumo operacional de {formatDateBR(todayISO)} para agendamentos e disponibilidade dos equipamentos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateSection('bookings')}
          className="inline-flex items-center gap-1.5 bg-[#0a2540] px-4 py-2 text-xs font-medium text-white hover:bg-[#123b66] self-start sm:self-auto whitespace-nowrap"
        >
          <span>Abrir agenda</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Resumo Numérico Conciso */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Reservas hoje</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0a2540]">
            {todayBookings.length}
          </p>
        </div>
        <div className="border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Solicitações pendentes</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-amber-700">
            {pendingBookings.length}
          </p>
        </div>
        <div className="border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Próximos confirmados</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0a2540]">
            {upcomingBookings.length}
          </p>
        </div>
        <div className="border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Equipamentos disponíveis</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {availableCount}/{STATIC_EQUIPMENT.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Solicitações Pendentes */}
        <section className="border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-700" />
              <h2 className="font-display text-sm font-semibold text-[#0a2540]">
                Solicitações pendentes
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('bookings')}
              className="text-xs font-medium text-[#0e7490] hover:underline"
            >
              Avaliar na agenda
            </button>
          </div>
          <div className="divide-y divide-slate-200">
            {pendingBookings.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                Nenhuma solicitação pendente de avaliação no momento.
              </p>
            ) : (
              pendingBookings.map((bk) => (
                <div key={bk.id} className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {getEquipName(bk.equipment_id)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 truncate">
                      {bk.requester_name} · {bk.requester_institution}
                    </p>
                    <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
                      {formatDateBR(bk.date)} · {bk.start_time}–{bk.end_time}
                    </p>
                  </div>
                  <BookingStatusText status={bk.status} />
                </div>
              ))
            )}
          </div>
        </section>

        {/* Reservas de Hoje */}
        <section className="border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#0a2540]" />
              <h2 className="font-display text-sm font-semibold text-[#0a2540]">
                Reservas de hoje ({formatDateBR(todayISO)})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('bookings')}
              className="text-xs font-medium text-[#0e7490] hover:underline"
            >
              Ver agenda
            </button>
          </div>
          <div className="divide-y divide-slate-200">
            {todayBookings.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                Nenhuma reserva programada para hoje.
              </p>
            ) : (
              todayBookings.map((bk) => (
                <div key={bk.id} className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold tabular-nums text-[#0a2540]">
                      {bk.start_time}–{bk.end_time} · {getEquipName(bk.equipment_id)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-700 truncate">
                      {bk.requester_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      {bk.sample_info}
                    </p>
                  </div>
                  <BookingStatusText status={bk.status} />
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Próximos Agendamentos Confirmados */}
        <section className="border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="font-display text-sm font-semibold text-[#0a2540]">
              Próximos agendamentos confirmados
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('bookings')}
              className="text-xs font-medium text-[#0e7490] hover:underline"
            >
              Ver todos
            </button>
          </div>
          <div className="divide-y divide-slate-200">
            {upcomingBookings.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                Nenhum agendamento futuro confirmado.
              </p>
            ) : (
              upcomingBookings.map((bk) => (
                <div key={bk.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {getEquipName(bk.equipment_id)}
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {bk.requester_name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs tabular-nums text-[#0a2540]">
                      {formatDateBR(bk.date)}
                    </p>
                    <p className="font-mono text-[11px] tabular-nums text-slate-500">
                      {bk.start_time}–{bk.end_time}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Status Operacional dos Equipamentos */}
        <section className="border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#0a2540]" />
              <h2 className="font-display text-sm font-semibold text-[#0a2540]">
                Status operacional dos equipamentos
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('equipment')}
              className="text-xs font-medium text-[#0e7490] hover:underline"
            >
              Gerenciar status
            </button>
          </div>
          <div className="divide-y divide-slate-200">
            {STATIC_EQUIPMENT.map((eq) => {
              const rec = getEquipmentStatusRecord(eq.id);
              return (
                <div key={eq.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{eq.name}</p>
                    {rec.operational_notice && (
                      <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                        {rec.operational_notice}
                      </p>
                    )}
                  </div>
                  <EquipmentStatusText status={rec.status} />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
