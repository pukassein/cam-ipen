import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { getRuleForTechnique, OPERATING_HOURS } from '../../config/schedulingRules';
import type { DynamicDatabaseState } from '../../data/seedData';
import { STATIC_EQUIPMENT } from '../../data/staticContent';
import type { AccountRole, AvailabilityBlock, Booking } from '../../types/database';
import {
  formatDateBR,
  formatMonthYearBR,
  minutesToTime,
  parseTimeToMinutes,
  toISODate,
} from '../../utils/formatters';
import { getBookingCalendarTone } from '../ui/StatusIndicator';

export type CalendarViewMode = 'month' | 'week' | 'day';

interface ScheduleCalendarProps {
  db: DynamicDatabaseState;
  equipmentId: string;
  activeRole: AccountRole | 'public';
  currentUserId?: string;
  selectedDate: string;
  selectedSlot?: { start_time: string; end_time: string } | null;
  onSelectDate: (dateISO: string) => void;
  onSelectAvailableSlot?: (dateISO: string, start_time: string, end_time: string) => void;
  onSelectExistingBooking?: (booking: Booking) => void;
  allowAllEquipment?: boolean;
}

export const ScheduleCalendar: React.FC<ScheduleCalendarProps> = ({
  db,
  equipmentId,
  activeRole,
  currentUserId,
  selectedDate,
  selectedSlot,
  onSelectDate,
  onSelectAvailableSlot,
  onSelectExistingBooking,
  allowAllEquipment = false,
}) => {
  const [viewMode, setViewMode] = useState<CalendarViewMode>(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches ? 'day' : 'week'
  );
  const todayISO = toISODate(new Date());

  const staticEquip = STATIC_EQUIPMENT.find((e) => e.id === equipmentId);
  const statusRecord = db.equipment_status.find((s) => s.equipment_id === equipmentId);
  const equipStatus = statusRecord?.status || 'Disponível';
  const rule = getRuleForTechnique(staticEquip?.technique_code || 'MEV');
  const sessionMinutes = rule.session_duration_minutes;
  const isAdmin = activeRole === 'admin';

  const anchorDate = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [selectedDate]);

  const relevantBookings = useMemo(
    () =>
      db.bookings.filter((b) =>
        allowAllEquipment && equipmentId === 'all' ? true : b.equipment_id === equipmentId
      ),
    [db.bookings, equipmentId, allowAllEquipment]
  );

  const relevantBlocks = useMemo(
    () =>
      db.availability_blocks.filter(
        (blk) =>
          blk.equipment_id === 'all' ||
          (allowAllEquipment && equipmentId === 'all' ? true : blk.equipment_id === equipmentId)
      ),
    [db.availability_blocks, equipmentId, allowAllEquipment]
  );

  const getSlotsForDate = (dateISO: string) => {
    if (!staticEquip || equipStatus !== 'Disponível') return [];
    const [y, m, d] = dateISO.split('-').map(Number);
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    if (!OPERATING_HOURS.open_days.includes(dayOfWeek)) return [];

    const openMin = parseTimeToMinutes(OPERATING_HOURS.open_time);
    const closeMin = parseTimeToMinutes(OPERATING_HOURS.close_time);

    const slots: {
      start_time: string;
      end_time: string;
      kind: 'available' | 'occupied' | 'blocked' | 'past';
      booking?: Booking;
      block?: AvailabilityBlock;
    }[] = [];

    for (let t = openMin; t + sessionMinutes <= closeMin; t += sessionMinutes) {
      const startStr = minutesToTime(t);
      const endStr = minutesToTime(t + sessionMinutes);
      const endMin = t + sessionMinutes;

      const block = relevantBlocks.find(
        (blk) =>
          blk.date === dateISO &&
          t < parseTimeToMinutes(blk.end_time) &&
          endMin > parseTimeToMinutes(blk.start_time)
      );

      const booking = relevantBookings.find(
        (b) =>
          b.date === dateISO &&
          (b.status === 'Pendente' || b.status === 'Confirmado' || b.status === 'Concluído') &&
          t < parseTimeToMinutes(b.end_time) &&
          endMin > parseTimeToMinutes(b.start_time)
      );

      if (block) {
        slots.push({ start_time: startStr, end_time: endStr, kind: 'blocked', block });
      } else if (booking) {
        slots.push({ start_time: startStr, end_time: endStr, kind: 'occupied', booking });
      } else if (dateISO < todayISO) {
        slots.push({ start_time: startStr, end_time: endStr, kind: 'past' });
      } else {
        slots.push({ start_time: startStr, end_time: endStr, kind: 'available' });
      }
    }

    return slots;
  };

  const navigatePeriod = (dir: -1 | 1) => {
    const next = new Date(anchorDate);
    if (viewMode === 'month') next.setMonth(next.getMonth() + dir);
    else if (viewMode === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setDate(next.getDate() + dir);
    onSelectDate(toISODate(next));
  };

  const weekDays = useMemo(() => {
    const d = new Date(anchorDate);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return Array.from({ length: 5 }, (_, i) => {
      const item = new Date(d);
      item.setDate(d.getDate() + i);
      return toISODate(item);
    });
  }, [anchorDate]);

  const monthDays = useMemo(() => {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay();
    const cells: { dateISO: string | null; dayNumber?: number }[] = [];
    for (let i = 0; i < startOffset; i++) cells.push({ dateISO: null });
    for (let d = 1; d <= lastDay.getDate(); d++) {
      cells.push({ dateISO: toISODate(new Date(year, month, d)), dayNumber: d });
    }
    while (cells.length % 7 !== 0) cells.push({ dateISO: null });
    return cells;
  }, [anchorDate]);

  const getBookingLabel = (b: Booking): string => {
    if (isAdmin) {
      const eq = STATIC_EQUIPMENT.find((e) => e.id === b.equipment_id);
      const shortName = b.requester_name.split(' (')[0];
      return allowAllEquipment && equipmentId === 'all'
        ? `${eq?.name || ''} · ${shortName}`
        : `${shortName} (${b.status})`;
    }
    if (currentUserId && b.user_id === currentUserId) {
      return `Meu agendamento (${b.status})`;
    }
    return 'Reservado';
  };

  return (
    <div className="border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-3 sm:p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-[44px_64px_44px_1fr] items-center gap-1.5 sm:flex sm:gap-2">
          <button
            type="button"
            onClick={() => navigatePeriod(-1)}
            className="flex h-11 w-11 items-center justify-center border border-slate-300 text-slate-700 hover:bg-slate-50"
            aria-label="Período anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(todayISO)}
            className="h-11 border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:h-auto sm:py-1.5 sm:text-xs"
          >
            Hoje
          </button>
          <button
            type="button"
            onClick={() => navigatePeriod(1)}
            className="flex h-11 w-11 items-center justify-center border border-slate-300 text-slate-700 hover:bg-slate-50"
            aria-label="Próximo período"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <h3 className="ml-1 min-w-0 text-right font-display text-sm font-semibold capitalize text-[#0a2540] sm:ml-2 sm:text-left">
            {viewMode === 'day'
              ? formatDateBR(selectedDate)
              : formatMonthYearBR(anchorDate.getFullYear(), anchorDate.getMonth())}
          </h3>
        </div>

        <div className="hidden items-center gap-1 bg-slate-100 p-1 self-start sm:flex sm:self-auto">
          {(
            [
              { id: 'month', label: 'Mensal' },
              { id: 'week', label: 'Semanal' },
              { id: 'day', label: 'Diário' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`min-h-9 px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === mode.id ? 'bg-white text-[#0a2540] shadow-sm' : 'text-slate-600'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {staticEquip && equipStatus !== 'Disponível' && equipmentId !== 'all' && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          O equipamento <strong>{staticEquip.name}</strong> encontra-se com status <strong>{equipStatus}</strong>.
          {statusRecord?.operational_notice ? ` ${statusRecord.operational_notice}` : ''}
        </div>
      )}

      {/* MONTH */}
      {viewMode === 'month' && (
        <div className="p-2 sm:p-4">
          <div className="grid grid-cols-7 border-b border-slate-200 pb-2 text-center text-[11px] font-semibold text-slate-500">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-px bg-slate-200 border border-slate-200">
            {monthDays.map((cell, idx) => {
              if (!cell.dateISO) return <div key={idx} className="min-h-[52px] bg-slate-50 sm:min-h-[80px]" />;
              const dateISO = cell.dateISO;
              const dayBookings = relevantBookings.filter(
                (b) => b.date === dateISO && !['Cancelado', 'Rejeitado'].includes(b.status)
              );
              const dayBlocks = relevantBlocks.filter((blk) => blk.date === dateISO);
              return (
                <button
                  key={dateISO}
                  type="button"
                  onClick={() => {
                    onSelectDate(dateISO);
                    setViewMode('day');
                  }}
                  className={`min-h-[52px] p-1 text-left flex flex-col justify-between sm:min-h-[80px] sm:p-1.5 ${
                    dateISO === selectedDate
                      ? 'bg-sky-50 ring-1 ring-inset ring-[#0a2540]'
                      : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      dateISO === todayISO
                        ? 'bg-[#0a2540] px-1.5 py-0.5 text-white font-semibold'
                        : 'text-slate-800'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                  <div className="space-y-1">
                    {dayBlocks.slice(0, 1).map((blk) => (
                      <div key={blk.id} className="truncate bg-slate-200 px-1 py-0.5 text-[10px] text-slate-700">
                        Bloqueado
                      </div>
                    ))}
                    {dayBookings.slice(0, 2).map((b) => (
                      <div
                        key={b.id}
                        className={`truncate border px-1 py-0.5 text-[10px] font-mono ${getBookingCalendarTone(
                          b.status
                        )}`}
                      >
                        {b.start_time} {isAdmin ? b.status : b.user_id === currentUserId ? b.status : 'Reservado'}
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEK (Seg–Sex) */}
      {viewMode === 'week' && (
        <div className="overflow-x-auto p-2 sm:p-4" role="region" aria-label="Agenda semanal com rolagem horizontal">
          <div className="grid min-w-[660px] grid-cols-5 gap-3">
            {weekDays.map((dateISO) => {
              const slots = getSlotsForDate(dateISO);
              const dayBookings = relevantBookings.filter(
                (b) => b.date === dateISO && !['Cancelado', 'Rejeitado'].includes(b.status)
              );
              const dayBlocks = relevantBlocks.filter((blk) => blk.date === dateISO);

              return (
                <div
                  key={dateISO}
                  className={`border ${
                    dateISO === selectedDate ? 'border-[#0a2540]' : 'border-slate-200'
                  } bg-white flex flex-col`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDate(dateISO)}
                    className={`border-b border-slate-200 px-3 py-2 text-left font-mono text-xs font-semibold tabular-nums ${
                      dateISO === todayISO ? 'bg-[#0a2540] text-white' : 'bg-slate-50 text-slate-900'
                    }`}
                  >
                    {formatDateBR(dateISO)}
                  </button>

                  <div className="flex-1 space-y-2 p-2.5">
                    {equipmentId === 'all' ? (
                      <>
                        {dayBlocks.map((blk) => (
                          <div key={blk.id} className="border border-slate-300 bg-slate-100 p-2 text-[11px] text-slate-700">
                            <p className="font-mono font-semibold">{blk.start_time}–{blk.end_time}</p>
                            <p className="truncate">{blk.reason}</p>
                          </div>
                        ))}
                        {dayBookings.length === 0 && dayBlocks.length === 0 && (
                          <p className="py-4 text-center text-[11px] text-slate-400">Sem reservas</p>
                        )}
                        {dayBookings.map((bk) => (
                          <button
                            key={bk.id}
                            type="button"
                            onClick={() => onSelectExistingBooking?.(bk)}
                            className={`w-full border p-2 text-left text-[11px] ${getBookingCalendarTone(
                              bk.status
                            )}`}
                          >
                            <p className="font-mono font-semibold tabular-nums">
                              {bk.start_time}–{bk.end_time}
                            </p>
                            <p className="truncate font-medium">{getBookingLabel(bk)}</p>
                          </button>
                        ))}
                      </>
                    ) : slots.length === 0 ? (
                      <p className="py-6 text-center text-[11px] text-slate-400">Indisponível</p>
                    ) : (
                      slots.map((slot) => {
                        const isPicked =
                          selectedSlot &&
                          selectedDate === dateISO &&
                          selectedSlot.start_time === slot.start_time;

                        if (slot.kind === 'available') {
                          return (
                            <button
                              key={slot.start_time}
                              type="button"
                              onClick={() => {
                                onSelectDate(dateISO);
                                onSelectAvailableSlot?.(dateISO, slot.start_time, slot.end_time);
                              }}
                              className={`w-full border px-2.5 py-2 text-left text-[11px] transition-colors ${
                                isPicked
                                  ? 'border-[#0a2540] bg-[#0a2540] text-white'
                                  : 'border-emerald-200 bg-emerald-50/50 text-emerald-950 hover:bg-emerald-100/70'
                              }`}
                            >
                              <div className="font-mono font-semibold tabular-nums">
                                {slot.start_time}–{slot.end_time}
                              </div>
                              <div className="mt-0.5 text-[10px]">
                                {isPicked ? 'Selecionado' : 'Disponível'}
                              </div>
                            </button>
                          );
                        }

                        if (slot.kind === 'occupied' && slot.booking) {
                          const canInspect = isAdmin || slot.booking.user_id === currentUserId;
                          return (
                            <button
                              key={slot.start_time}
                              type="button"
                              disabled={!canInspect}
                              onClick={() => slot.booking && onSelectExistingBooking?.(slot.booking)}
                              className={`w-full border px-2.5 py-2 text-left text-[11px] ${getBookingCalendarTone(
                                slot.booking.status
                              )}`}
                            >
                              <div className="font-mono font-semibold tabular-nums">
                                {slot.start_time}–{slot.end_time}
                              </div>
                              <div className="mt-0.5 truncate font-medium">
                                {getBookingLabel(slot.booking)}
                              </div>
                            </button>
                          );
                        }

                        if (slot.kind === 'blocked') {
                          return (
                            <div
                              key={slot.start_time}
                              className="border border-slate-300 bg-slate-100 px-2.5 py-2 text-[11px] text-slate-600"
                            >
                              <div className="flex items-center gap-1 font-mono font-semibold tabular-nums">
                                <Lock className="h-3 w-3" />
                                <span>
                                  {slot.start_time}–{slot.end_time}
                                </span>
                              </div>
                              <div className="mt-0.5 truncate text-[10px]">Indisponível</div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={slot.start_time}
                            className="border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] text-slate-400"
                          >
                            <div className="font-mono tabular-nums">
                              {slot.start_time}–{slot.end_time}
                            </div>
                            <div className="text-[10px]">Encerrado</div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DAY */}
      {viewMode === 'day' && (
        <div className="space-y-3 p-3 sm:p-4">
          {equipmentId === 'all' ? (
            <div className="space-y-2">
              {relevantBookings
                .filter((b) => b.date === selectedDate)
                .map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onSelectExistingBooking?.(b)}
                    className={`flex w-full items-center justify-between border p-3 text-left text-xs ${getBookingCalendarTone(
                      b.status
                    )}`}
                  >
                    <span>
                      <strong className="font-mono">{b.start_time}–{b.end_time}</strong> · {getBookingLabel(b)}
                    </span>
                    <span className="font-mono text-[11px]">{b.booking_code}</span>
                  </button>
                ))}
              {relevantBookings.filter((b) => b.date === selectedDate).length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500">
                  Nenhuma reserva para {formatDateBR(selectedDate)}.
                </p>
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {getSlotsForDate(selectedDate).length === 0 ? (
                <p className="sm:col-span-2 py-6 text-center text-xs text-slate-500">
                  Sem horários disponíveis para {formatDateBR(selectedDate)}.
                </p>
              ) : (
                getSlotsForDate(selectedDate).map((slot) => {
                  const isPicked = selectedSlot && selectedSlot.start_time === slot.start_time;
                  if (slot.kind === 'available') {
                    return (
                      <button
                        key={slot.start_time}
                        type="button"
                        onClick={() => onSelectAvailableSlot?.(selectedDate, slot.start_time, slot.end_time)}
                        className={`flex min-h-16 w-full items-center justify-between gap-3 border p-4 text-left ${
                          isPicked
                            ? 'border-[#0a2540] bg-[#0a2540] text-white'
                            : 'border-emerald-200 bg-emerald-50/50 text-emerald-950 hover:bg-emerald-100/60'
                        }`}
                      >
                        <div>
                          <p className="font-mono text-sm font-semibold tabular-nums">
                            {slot.start_time} às {slot.end_time}
                          </p>
                          <p className="mt-1 text-xs">{isPicked ? 'Selecionado' : 'Disponível'}</p>
                        </div>
                        <span className="text-xs font-medium underline">
                          {isPicked ? 'Selecionado' : 'Selecionar'}
                        </span>
                      </button>
                    );
                  }

                  if (slot.kind === 'occupied' && slot.booking) {
                    return (
                      <div
                        key={slot.start_time}
                        className={`flex items-center justify-between border p-4 text-xs ${getBookingCalendarTone(
                          slot.booking.status
                        )}`}
                      >
                        <div>
                          <p className="font-mono text-sm font-semibold tabular-nums">
                            {slot.start_time} às {slot.end_time}
                          </p>
                          <p className="mt-1 font-medium">{getBookingLabel(slot.booking)}</p>
                        </div>
                        {(isAdmin || slot.booking.user_id === currentUserId) && (
                          <button
                            type="button"
                            onClick={() => slot.booking && onSelectExistingBooking?.(slot.booking)}
                          className="min-h-11 border border-current px-3 py-2 text-xs font-medium"
                          >
                            Detalhes
                          </button>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={slot.start_time}
                      className="border border-slate-200 bg-slate-100 p-4 text-xs text-slate-600"
                    >
                      <p className="font-mono text-sm font-semibold tabular-nums">
                        {slot.start_time} às {slot.end_time}
                      </p>
                      <p className="mt-1">{slot.kind === 'blocked' ? 'Horário bloqueado' : 'Encerrado'}</p>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* Simple Status Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-700 sm:px-4">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 border border-emerald-400 bg-emerald-100" />
          <span>Disponível / Confirmado</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 border border-amber-400 bg-amber-100" />
          <span>Pendente</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 border border-slate-400 bg-slate-200" />
          <span>Bloqueado / Concluído</span>
        </span>
      </div>
    </div>
  );
};
