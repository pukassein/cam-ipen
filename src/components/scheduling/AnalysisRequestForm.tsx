import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { STATIC_EQUIPMENT } from '../../data/staticContent';
import { camService } from '../../services/camService';
import { formatDateBR } from '../../utils/formatters';

interface AnalysisRequestFormProps {
  equipmentId: string;
  selectedDate: string;
  selectedSlot: { start_time: string; end_time: string } | null;
  onSuccess?: (bookingCode: string) => void;
}

export const AnalysisRequestForm: React.FC<AnalysisRequestFormProps> = ({
  equipmentId,
  selectedDate,
  selectedSlot,
  onSuccess,
}) => {
  const { currentUser, refreshDb, addToast } = useApp();

  const [guestName, setGuestName] = useState('');
  const [guestInstitution, setGuestInstitution] = useState('');
  const [projectOrObjective, setProjectOrObjective] = useState('');
  const [supervisorName, setSupervisorName] = useState(currentUser?.supervisor_name || '');
  const [sampleInfo, setSampleInfo] = useState('');
  const [observations, setObservations] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser?.supervisor_name) {
      setSupervisorName(currentUser.supervisor_name);
    }
  }, [currentUser]);

  const equipment = STATIC_EQUIPMENT.find((e) => e.id === equipmentId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) {
      addToast({
        title: 'Selecione um horário disponível no calendário',
        variant: 'warning',
      });
      return;
    }

    const requesterName = currentUser ? currentUser.full_name : guestName.trim();
    const requesterInstitution = currentUser
      ? `${currentUser.institution}${currentUser.department ? ` · ${currentUser.department}` : ''}`
      : guestInstitution.trim();

    if (!requesterName || !requesterInstitution || !projectOrObjective.trim() || !sampleInfo.trim()) {
      addToast({
        title: 'Preencha os campos obrigatórios',
        variant: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      const booking = await camService.createBooking({
        equipment_id: equipmentId,
        user_id: currentUser?.id || 'user-demo',
        requester_name: requesterName,
        requester_institution: requesterInstitution,
        date: selectedDate,
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time,
        project_or_objective: projectOrObjective.trim(),
        supervisor_name: supervisorName.trim() || undefined,
        sample_info: sampleInfo.trim(),
        observations: observations.trim() || undefined,
      });

      await refreshDb();
      addToast({
        title: `Solicitação enviada (${booking.booking_code})`,
        description: 'Status inicial: Pendente de aprovação.',
        variant: 'success',
      });
      setProjectOrObjective('');
      setSampleInfo('');
      setObservations('');
      onSuccess?.(booking.booking_code);
    } catch (err) {
      addToast({
        title: 'Erro ao enviar solicitação',
        description: err instanceof Error ? err.message : 'Verifique a disponibilidade.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border border-slate-200 bg-white p-4 space-y-5 sm:p-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="font-display text-lg font-semibold text-[#0a2540]">
          Solicitação de Análise
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          O pedido é registrado como <strong>Pendente</strong> e analisado pela equipe técnica antes da confirmação.
        </p>
      </div>

      {/* Selected Equipment, Date & Time */}
      <div className="grid gap-3 border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3">
        <div>
          <span className="text-slate-500">Equipamento</span>
          <p className="mt-0.5 font-semibold text-[#0a2540]">{equipment?.name || '—'}</p>
        </div>
        <div>
          <span className="text-slate-500">Data</span>
          <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
            {formatDateBR(selectedDate)}
          </p>
        </div>
        <div>
          <span className="text-slate-500">Horário</span>
          <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
            {selectedSlot ? `${selectedSlot.start_time} às ${selectedSlot.end_time}` : 'Selecione no calendário'}
          </p>
        </div>
      </div>

      {/* Reuse profile info when logged in */}
      {currentUser ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 bg-white px-4 py-3 text-xs">
          <div>
            <span className="text-slate-500">Solicitante (do seu perfil): </span>
            <strong className="text-slate-900">{currentUser.full_name}</strong>
            <span className="text-slate-500">
              {' '}
              · {currentUser.institution}
              {currentUser.department ? ` (${currentUser.department})` : ''}
            </span>
          </div>
          <Link to="/usuario" className="text-[#0e7490] hover:underline">
            Editar perfil
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Nome do solicitante *</label>
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Seu nome completo"
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#0a2540] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Instituição / Departamento *</label>
            <input
              type="text"
              required
              value={guestInstitution}
              onChange={(e) => setGuestInstitution(e.target.value)}
              placeholder="Ex.: IPEN/CNEN · CECTM"
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#0a2540] focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Projeto de pesquisa ou objetivo da análise *
          </label>
          <input
            type="text"
            required
            value={projectOrObjective}
            onChange={(e) => setProjectOrObjective(e.target.value)}
            placeholder="Ex.: Identificação de fases cristalinas em ligas metálicas"
            className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#0a2540] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Orientador responsável (quando aplicável)
          </label>
          <input
            type="text"
            value={supervisorName}
            onChange={(e) => setSupervisorName(e.target.value)}
            placeholder="Nome do orientador ou pesquisador responsável"
            className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#0a2540] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">
          Informações das amostras *
        </label>
        <textarea
          rows={2}
          required
          value={sampleInfo}
          onChange={(e) => setSampleInfo(e.target.value)}
          placeholder="Quantidade, tipo de material (pó, sólido, filme), preparo prévio e parâmetros desejados."
          className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#0a2540] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">Observações adicionais</label>
        <input
          type="text"
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
          placeholder="Informações complementares para a equipe técnica (opcional)"
          className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#0a2540] focus:outline-none"
        />
      </div>

      <div className="flex flex-col items-stretch gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Operação restrita a pessoal autorizado e sujeita à avaliação técnica.
        </p>
        <button
          type="submit"
          disabled={submitting || !selectedSlot}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[#0a2540] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#123b66] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-xs"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{submitting ? 'Enviando...' : 'Enviar solicitação'}</span>
        </button>
      </div>
    </form>
  );
};
