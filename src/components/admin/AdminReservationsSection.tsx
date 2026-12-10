import React, { useMemo, useState } from 'react';
import { Calendar, List, Lock, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { STATIC_EQUIPMENT } from '../../data/staticContent';
import { camService } from '../../services/camService';
import type { Booking, BookingStatus } from '../../types/database';
import { formatDateBR, toISODate } from '../../utils/formatters';
import { ScheduleCalendar } from '../scheduling/ScheduleCalendar';
import { BookingStatusText } from '../ui/StatusIndicator';

export const AdminReservationsSection: React.FC = () => {
  const { db, currentUser, refreshDb, addToast, openConfirm } = useApp();
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [filterEquip, setFilterEquip] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>(toISODate(new Date()));

  // Modal: Inspect / Update Existing Booking
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [reschedDate, setReschedDate] = useState('');
  const [reschedStart, setReschedStart] = useState('');
  const [reschedEnd, setReschedEnd] = useState('');

  // Modal: Manual Booking
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualEquipId, setManualEquipId] = useState(STATIC_EQUIPMENT[0].id);
  const [manualUserId, setManualUserId] = useState('user-demo');
  const [manualDate, setManualDate] = useState(toISODate(new Date()));
  const [manualStart, setManualStart] = useState('08:00');
  const [manualEnd, setManualEnd] = useState('10:00');
  const [manualObjective, setManualObjective] = useState('');
  const [manualSamples, setManualSamples] = useState('');

  // Modal: Availability Block
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockEquipId, setBlockEquipId] = useState('all');
  const [blockDate, setBlockDate] = useState(toISODate(new Date()));
  const [blockStart, setBlockStart] = useState('08:00');
  const [blockEnd, setBlockEnd] = useState('12:00');
  const [blockReason, setBlockReason] = useState('');

  const getEquipName = (id: string) =>
    id === 'all' ? 'Toda a Central (CAM)' : STATIC_EQUIPMENT.find((e) => e.id === id)?.name || id;

  const filteredBookings = useMemo(() => {
    if (!db) return [];
    return db.bookings
      .filter((b) => (filterEquip === 'all' ? true : b.equipment_id === filterEquip))
      .filter((b) => (filterStatus === 'all' ? true : b.status === filterStatus))
      .sort((a, b) => b.date.localeCompare(a.date) || a.start_time.localeCompare(b.start_time));
  }, [db, filterEquip, filterStatus]);

  const filteredBlocks = useMemo(() => {
    if (!db) return [];
    return db.availability_blocks
      .filter((blk) =>
        filterEquip === 'all' ? true : blk.equipment_id === 'all' || blk.equipment_id === filterEquip
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [db, filterEquip]);

  if (!db) return null;

  const openBookingModal = (bk: Booking) => {
    setSelectedBooking(bk);
    setAdminNotes(bk.admin_notes || '');
    setReschedDate(bk.date);
    setReschedStart(bk.start_time);
    setReschedEnd(bk.end_time);
  };

  const handleUpdateBookingStatus = async (status: BookingStatus) => {
    if (!selectedBooking) return;
    try {
      await camService.updateBooking(selectedBooking.id, {
        status,
        admin_notes: adminNotes,
      });
      await refreshDb();
      setSelectedBooking(null);
      addToast({ title: `Agendamento atualizado para "${status}"`, variant: 'success' });
    } catch (err) {
      addToast({
        title: 'Não foi possível atualizar',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    }
  };

  const handleReschedule = async () => {
    if (!selectedBooking) return;
    try {
      await camService.updateBooking(selectedBooking.id, {
        date: reschedDate,
        start_time: reschedStart,
        end_time: reschedEnd,
        admin_notes: adminNotes,
      });
      await refreshDb();
      setSelectedBooking(null);
      addToast({ title: 'Horário reagendado com sucesso', variant: 'success' });
    } catch (err) {
      addToast({
        title: 'Conflito ao reagendar',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    }
  };

  const handleCreateManualBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = db.profiles.find((p) => p.id === manualUserId) || db.profiles[0];
    if (!user) return;
    try {
      await camService.createBooking({
        equipment_id: manualEquipId,
        user_id: user.id,
        requester_name: user.full_name,
        requester_institution: user.department
          ? `${user.institution} · ${user.department}`
          : user.institution,
        date: manualDate,
        start_time: manualStart,
        end_time: manualEnd,
        project_or_objective: manualObjective.trim() || 'Reserva administrativa manual',
        supervisor_name: user.supervisor_name,
        sample_info: manualSamples.trim() || 'A confirmar com o usuário',
        status: 'Confirmado',
      });
      await refreshDb();
      setShowManualModal(false);
      setManualObjective('');
      setManualSamples('');
      addToast({ title: 'Reserva manual confirmada', variant: 'success' });
    } catch (err) {
      addToast({
        title: 'Erro ao criar reserva',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    }
  };

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockReason.trim()) return;
    await camService.addAvailabilityBlock({
      equipment_id: blockEquipId,
      date: blockDate,
      start_time: blockStart,
      end_time: blockEnd,
      reason: blockReason.trim(),
      created_by: currentUser?.full_name || 'Administração CAM',
    });
    await refreshDb();
    setShowBlockModal(false);
    setBlockReason('');
    addToast({ title: 'Bloqueio de agenda registrado', variant: 'success' });
  };

  const handleRemoveBlock = (blockId: string) => {
    openConfirm({
      title: 'Remover bloqueio de horário',
      message: 'Deseja liberar este período na agenda do equipamento?',
      confirmLabel: 'Remover bloqueio',
      destructive: true,
      onConfirm: async () => {
        await camService.removeAvailabilityBlock(blockId);
        await refreshDb();
        addToast({ title: 'Bloqueio removido', variant: 'info' });
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-[#0a2540]">Agendamentos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Visualize a agenda por equipamento, avalie solicitações pendentes e gerencie bloqueios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setBlockEquipId(filterEquip);
              setBlockDate(selectedDate);
              setShowBlockModal(true);
            }}
            className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Bloquear horário</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setManualEquipId(filterEquip === 'all' ? STATIC_EQUIPMENT[0].id : filterEquip);
              setManualDate(selectedDate);
              setShowManualModal(true);
            }}
            className="inline-flex items-center gap-1.5 bg-[#0a2540] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#123b66] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nova reserva manual</span>
          </button>
        </div>
      </div>

      {/* Filters & View Switcher */}
      <div className="flex flex-col gap-3 border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="admin-filter-equip" className="sr-only">
              Filtrar por equipamento
            </label>
            <select
              id="admin-filter-equip"
              value={filterEquip}
              onChange={(e) => setFilterEquip(e.target.value)}
              className="border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
            >
              <option value="all">Todos os equipamentos</option>
              {STATIC_EQUIPMENT.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name}
                </option>
              ))}
            </select>
          </div>

          {viewMode === 'list' && (
            <div>
              <label htmlFor="admin-filter-status" className="sr-only">
                Filtrar por status
              </label>
              <select
                id="admin-filter-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
              >
                <option value="all">Todos os status</option>
                <option value="Pendente">Pendente</option>
                <option value="Confirmado">Confirmado</option>
                <option value="Concluído">Concluído</option>
                <option value="Rejeitado">Rejeitado</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>
          )}
        </div>

        <div className="inline-flex border border-slate-300 bg-slate-50 p-0.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
              viewMode === 'calendar' ? 'bg-white text-[#0a2540] shadow-sm' : 'text-slate-600'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Calendário</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
              viewMode === 'list' ? 'bg-white text-[#0a2540] shadow-sm' : 'text-slate-600'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Lista ({filteredBookings.length})</span>
          </button>
        </div>
      </div>

      {/* Calendar or Table */}
      {viewMode === 'calendar' ? (
        <ScheduleCalendar
          db={db}
          equipmentId={filterEquip}
          activeRole="admin"
          currentUserId={currentUser?.id}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          allowAllEquipment
          onSelectExistingBooking={openBookingModal}
          onSelectAvailableSlot={(dateISO, start, end) => {
            if (filterEquip !== 'all') {
              setManualEquipId(filterEquip);
              setManualDate(dateISO);
              setManualStart(start);
              setManualEnd(end);
              setShowManualModal(true);
            }
          }}
        />
      ) : (
        <div className="border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Código</th>
                <th className="px-4 py-3 font-semibold">Equipamento</th>
                <th className="px-4 py-3 font-semibold">Data e horário</th>
                <th className="px-4 py-3 font-semibold">Solicitante</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Nenhum agendamento encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      {bk.booking_code}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {getEquipName(bk.equipment_id)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatDateBR(bk.date)} · {bk.start_time}–{bk.end_time}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{bk.requester_name}</p>
                      <p className="text-[11px] text-slate-500">{bk.requester_institution}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <BookingStatusText status={bk.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openBookingModal(bk)}
                        className="border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-[#0a2540] hover:bg-slate-50"
                      >
                        Gerenciar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Bloqueios de Disponibilidade Ativos */}
      <section className="border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="font-display text-sm font-semibold text-[#0a2540]">
            Bloqueios de agenda ativos
          </h2>
          <span className="font-mono text-xs text-slate-500">{filteredBlocks.length}</span>
        </div>
        {filteredBlocks.length === 0 ? (
          <p className="p-4 text-xs text-slate-500">Nenhum bloqueio cadastrado.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredBlocks.map((blk) => (
              <div
                key={blk.id}
                className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {getEquipName(blk.equipment_id)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{blk.reason}</p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                    {formatDateBR(blk.date)} · {blk.start_time}–{blk.end_time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveBlock(blk.id)}
                  className="inline-flex items-center gap-1.5 border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 self-start sm:self-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remover</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal: Detalhes e Ações do Agendamento */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl border border-slate-200 bg-white shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="font-mono text-xs text-slate-500">{selectedBooking.booking_code}</p>
                <h3 className="font-display text-base font-bold text-[#0a2540]">
                  {getEquipName(selectedBooking.equipment_id)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
                aria-label="Fechar detalhes"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Status atual</span>
                <BookingStatusText status={selectedBooking.status} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-slate-500">Solicitante</p>
                  <p className="mt-0.5 font-medium text-slate-900">{selectedBooking.requester_name}</p>
                  <p className="text-slate-600">{selectedBooking.requester_institution}</p>
                </div>
                <div>
                  <p className="text-slate-500">Orientador responsável</p>
                  <p className="mt-0.5 font-medium text-slate-900">
                    {selectedBooking.supervisor_name || 'Não informado'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-slate-500">Projeto ou objetivo</p>
                <p className="mt-0.5 text-slate-800">{selectedBooking.project_or_objective}</p>
              </div>

              <div>
                <p className="text-slate-500">Amostras</p>
                <p className="mt-0.5 text-slate-800">{selectedBooking.sample_info}</p>
              </div>

              {selectedBooking.observations && (
                <div>
                  <p className="text-slate-500">Observações do usuário</p>
                  <p className="mt-0.5 text-slate-800">{selectedBooking.observations}</p>
                </div>
              )}

              {/* Reagendamento simples */}
              <div className="border-t border-slate-200 pt-4">
                <p className="font-semibold text-slate-800 mb-2">Data e horário (reagendar)</p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="date"
                    value={reschedDate}
                    onChange={(e) => setReschedDate(e.target.value)}
                    className="border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="time"
                    value={reschedStart}
                    onChange={(e) => setReschedStart(e.target.value)}
                    className="border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="time"
                    value={reschedEnd}
                    onChange={(e) => setReschedEnd(e.target.value)}
                    className="border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>
                {(reschedDate !== selectedBooking.date ||
                  reschedStart !== selectedBooking.start_time ||
                  reschedEnd !== selectedBooking.end_time) && (
                  <button
                    type="button"
                    onClick={handleReschedule}
                    className="mt-2 border border-[#0a2540] px-3 py-1.5 text-xs font-medium text-[#0a2540] hover:bg-slate-50"
                  >
                    Salvar novo horário
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="admin-notes" className="block font-semibold text-slate-800 mb-1">
                  Observações técnicas / motivo de decisão
                </label>
                <textarea
                  id="admin-notes"
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Opcional: instruções ao usuário ou justificativa."
                  className="w-full border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              {/* Ações de status */}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4">
                {selectedBooking.status === 'Pendente' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleUpdateBookingStatus('Rejeitado')}
                      className="border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      Rejeitar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateBookingStatus('Confirmado')}
                      className="bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      Aprovar (Confirmado)
                    </button>
                  </>
                )}

                {selectedBooking.status === 'Confirmado' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleUpdateBookingStatus('Cancelado')}
                      className="border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Cancelar reserva
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateBookingStatus('Concluído')}
                      className="bg-[#0a2540] px-4 py-2 text-xs font-medium text-white hover:bg-[#123b66]"
                    >
                      Marcar como Concluído
                    </button>
                  </>
                )}

                {(selectedBooking.status === 'Concluído' ||
                  selectedBooking.status === 'Rejeitado' ||
                  selectedBooking.status === 'Cancelado') && (
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
                  >
                    Fechar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Nova Reserva Manual */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateManualBooking}
            className="w-full max-w-lg border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-display text-base font-bold text-[#0a2540]">
                Nova reserva manual
              </h3>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Equipamento</label>
                <select
                  value={manualEquipId}
                  onChange={(e) => setManualEquipId(e.target.value)}
                  className="w-full border border-slate-300 px-3 py-2"
                >
                  {STATIC_EQUIPMENT.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Usuário cadastrado</label>
                <select
                  value={manualUserId}
                  onChange={(e) => setManualUserId(e.target.value)}
                  className="w-full border border-slate-300 px-3 py-2"
                >
                  {db.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} ({p.institution})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                    className="w-full border border-slate-300 px-2.5 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Início</label>
                  <input
                    type="time"
                    required
                    value={manualStart}
                    onChange={(e) => setManualStart(e.target.value)}
                    className="w-full border border-slate-300 px-2.5 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Término</label>
                  <input
                    type="time"
                    required
                    value={manualEnd}
                    onChange={(e) => setManualEnd(e.target.value)}
                    className="w-full border border-slate-300 px-2.5 py-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Projeto ou objetivo</label>
                <input
                  type="text"
                  required
                  value={manualObjective}
                  onChange={(e) => setManualObjective(e.target.value)}
                  placeholder="Descrição breve da análise"
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Amostras</label>
                <input
                  type="text"
                  required
                  value={manualSamples}
                  onChange={(e) => setManualSamples(e.target.value)}
                  placeholder="Ex.: 2 amostras em pó"
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="border border-slate-300 px-4 py-2 text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#0a2540] px-4 py-2 font-medium text-white hover:bg-[#123b66]"
                >
                  Confirmar reserva
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Bloquear Horário */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateBlock}
            className="w-full max-w-md border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-display text-base font-bold text-[#0a2540]">
                Bloquear horário na agenda
              </h3>
              <button
                type="button"
                onClick={() => setShowBlockModal(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Equipamento</label>
                <select
                  value={blockEquipId}
                  onChange={(e) => setBlockEquipId(e.target.value)}
                  className="w-full border border-slate-300 px-3 py-2"
                >
                  <option value="all">Toda a Central (CAM)</option>
                  {STATIC_EQUIPMENT.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={blockDate}
                    onChange={(e) => setBlockDate(e.target.value)}
                    className="w-full border border-slate-300 px-2.5 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Início</label>
                  <input
                    type="time"
                    required
                    value={blockStart}
                    onChange={(e) => setBlockStart(e.target.value)}
                    className="w-full border border-slate-300 px-2.5 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Término</label>
                  <input
                    type="time"
                    required
                    value={blockEnd}
                    onChange={(e) => setBlockEnd(e.target.value)}
                    className="w-full border border-slate-300 px-2.5 py-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Motivo do bloqueio</label>
                <input
                  type="text"
                  required
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Ex.: Manutenção preventiva, calibração ou recesso"
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowBlockModal(false)}
                  className="border border-slate-300 px-4 py-2 text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#0a2540] px-4 py-2 font-medium text-white hover:bg-[#123b66]"
                >
                  Registrar bloqueio
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
