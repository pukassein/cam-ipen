import React, { useState } from 'react';
import { Lock, Plus, RotateCcw, Save, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { camService } from '../../services/camService';
import type { EquipmentStatus } from '../../types/database';
import { formatDateTimeBR, toISODate } from '../../utils/formatters';
import { EquipmentStatusText } from '../ui/StatusIndicator';

const EQUIPMENT_STATUS_OPTIONS: EquipmentStatus[] = [
  'Disponível',
  'Em manutenção',
  'Temporariamente indisponível',
  'Em instalação',
];

export const AdminEquipmentSection: React.FC = () => {
  const { db, currentUser, getEquipmentStatusRecord, refreshDb, addToast } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState<EquipmentStatus>('Disponível');
  const [noticeDraft, setNoticeDraft] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSavingEquipment, setIsSavingEquipment] = useState(false);
  const [newEquipment, setNewEquipment] = useState({
    name: '',
    technique_code: '',
    technique_name: '',
    manufacturer: '',
    model: '',
    responsible_name: '',
    short_description: '',
    image_url: '',
  });

  // Quick block modal per equipment
  const [blockEquipId, setBlockEquipId] = useState<string | null>(null);
  const [blockDate, setBlockDate] = useState(toISODate(new Date()));
  const [blockStart, setBlockStart] = useState('08:00');
  const [blockEnd, setBlockEnd] = useState('12:00');
  const [blockReason, setBlockReason] = useState('');

  if (!db) return null;

  const startEditing = (equipmentId: string) => {
    const current = getEquipmentStatusRecord(equipmentId);
    setEditingId(equipmentId);
    setStatusDraft(current.status);
    setNoticeDraft(current.operational_notice || '');
  };

  const handleSaveStatus = async (equipmentId: string) => {
    await camService.updateEquipmentStatus(equipmentId, statusDraft, noticeDraft);
    await refreshDb();
    setEditingId(null);
    addToast({ title: 'Status operacional atualizado', variant: 'success' });
  };

  const handleRestoreAvailable = async (equipmentId: string) => {
    await camService.updateEquipmentStatus(equipmentId, 'Disponível', '');
    await refreshDb();
    if (editingId === equipmentId) setEditingId(null);
    addToast({ title: 'Disponibilidade restaurada', variant: 'success' });
  };

  const handleQuickBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockEquipId || !blockReason.trim()) return;
    await camService.addAvailabilityBlock({
      equipment_id: blockEquipId,
      date: blockDate,
      start_time: blockStart,
      end_time: blockEnd,
      reason: blockReason.trim(),
      created_by: currentUser?.full_name || 'Administração CAM',
    });
    await refreshDb();
    setBlockEquipId(null);
    setBlockReason('');
    addToast({ title: 'Período bloqueado para o equipamento', variant: 'success' });
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingEquipment(true);
    try {
      await camService.addEquipment({
        ...newEquipment,
        technique_code: newEquipment.technique_code.trim().toUpperCase(),
        image_url: newEquipment.image_url.trim() || undefined,
      });
      await refreshDb();
      setNewEquipment({
        name: '', technique_code: '', technique_name: '', manufacturer: '', model: '',
        responsible_name: '', short_description: '', image_url: '',
      });
      setShowAddForm(false);
      addToast({ title: 'Equipamento adicionado ao catálogo', variant: 'success' });
    } finally {
      setIsSavingEquipment(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
        <h1 className="font-display text-xl font-bold text-[#0a2540]">Equipamentos</h1>
        <p className="mt-1 text-sm text-slate-600">
          Gerencie o catálogo, o status operacional, avisos temporários e bloqueios de agenda.
        </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((current) => !current)}
          className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#0a2540] px-4 py-2 text-xs font-medium text-white hover:bg-[#123b66]"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showAddForm ? 'Cancelar' : 'Adicionar equipamento'}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddEquipment} className="border border-slate-200 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-[#0a2540]">Novo equipamento</h2>
          <p className="mt-1 text-xs text-slate-500">Cadastre as informações que serão exibidas no catálogo público.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['name', 'Nome do equipamento', 'Ex.: MEV — Modelo X'],
              ['technique_code', 'Sigla da técnica', 'Ex.: MEV'],
              ['technique_name', 'Nome da técnica', 'Ex.: Microscopia Eletrônica'],
              ['manufacturer', 'Fabricante', 'Ex.: JEOL'],
              ['model', 'Modelo', 'Ex.: JSM-IT700HR'],
              ['responsible_name', 'Responsável', 'Nome do responsável'],
            ].map(([field, label, placeholder]) => (
              <label key={field} className="block text-xs font-medium text-slate-700">
                {label}
                <input
                  required
                  value={newEquipment[field as keyof typeof newEquipment]}
                  onChange={(e) => setNewEquipment((current) => ({ ...current, [field]: e.target.value }))}
                  placeholder={placeholder}
                  className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </label>
            ))}
            <label className="block text-xs font-medium text-slate-700 sm:col-span-2 lg:col-span-3">
              Descrição
              <textarea
                required
                rows={5}
                value={newEquipment.short_description}
                onChange={(e) => setNewEquipment((current) => ({ ...current, short_description: e.target.value }))}
                placeholder="Descreva o equipamento, suas capacidades e principais aplicações."
                className="mt-1 w-full resize-y border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed"
              />
            </label>
            <label className="block text-xs font-medium text-slate-700 sm:col-span-2 lg:col-span-3">
              URL da imagem
              <input
                type="url"
                value={newEquipment.image_url}
                onChange={(e) => setNewEquipment((current) => ({ ...current, image_url: e.target.value }))}
                placeholder="https://exemplo.com/imagem-do-equipamento.jpg"
                className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button disabled={isSavingEquipment} className="inline-flex items-center gap-2 bg-[#0a2540] px-5 py-2 text-xs font-medium text-white disabled:opacity-60">
              <Save className="h-4 w-4" />
              <span>{isSavingEquipment ? 'Salvando...' : 'Salvar equipamento'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
        {db.equipment.map((eq) => {
          const rec = getEquipmentStatusRecord(eq.id);
          const isEditing = editingId === eq.id;

          return (
            <div key={eq.id} className="p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-base font-semibold text-[#0a2540]">
                      {eq.name}
                    </h2>
                    <EquipmentStatusText status={rec.status} />
                  </div>
                  <p className="text-xs text-slate-600">
                    {eq.technique_name} · {eq.manufacturer} {eq.model !== 'A confirmar' ? `· ${eq.model}` : ''}
                  </p>
                  {rec.operational_notice && (
                    <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 inline-block mt-1">
                      Aviso: {rec.operational_notice}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400">
                    Atualizado em {formatDateTimeBR(rec.updated_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rec.status !== 'Disponível' && (
                    <button
                      type="button"
                      onClick={() => handleRestoreAvailable(eq.id)}
                      className="inline-flex items-center gap-1.5 border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restaurar disponibilidade</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setBlockEquipId(eq.id);
                      setBlockDate(toISODate(new Date()));
                    }}
                    className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Bloquear horário</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => (isEditing ? setEditingId(null) : startEditing(eq.id))}
                    className="border border-[#0a2540] bg-white px-3 py-1.5 text-xs font-medium text-[#0a2540] hover:bg-slate-50"
                  >
                    {isEditing ? 'Fechar' : 'Alterar status'}
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="mt-4 border-t border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Status operacional
                      </label>
                      <select
                        value={statusDraft}
                        onChange={(e) => setStatusDraft(e.target.value as EquipmentStatus)}
                        className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        {EQUIPMENT_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Aviso operacional temporário (opcional)
                      </label>
                      <input
                        type="text"
                        value={noticeDraft}
                        onChange={(e) => setNoticeDraft(e.target.value)}
                        placeholder="Ex.: Manutenção preventiva até sexta-feira."
                        className="w-full border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="border border-slate-300 bg-white px-3.5 py-1.5 text-xs text-slate-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveStatus(eq.id)}
                      className="inline-flex items-center gap-1.5 bg-[#0a2540] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#123b66]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Salvar status</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal: Bloqueio Rápido de Manutenção */}
      {blockEquipId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleQuickBlock}
            className="w-full max-w-md border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-display text-base font-bold text-[#0a2540]">
                Bloquear período — {db.equipment.find((e) => e.id === blockEquipId)?.name}
              </h3>
              <button
                type="button"
                onClick={() => setBlockEquipId(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-xs">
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
                <label className="block font-medium text-slate-700 mb-1">Motivo</label>
                <input
                  type="text"
                  required
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Ex.: Manutenção programada ou calibração"
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setBlockEquipId(null)}
                  className="border border-slate-300 px-4 py-2 text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#0a2540] px-4 py-2 font-medium text-white hover:bg-[#123b66]"
                >
                  Salvar bloqueio
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
