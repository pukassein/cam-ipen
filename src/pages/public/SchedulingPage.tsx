import React, { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getRuleForTechnique } from '../../config/schedulingRules';
import { ScheduleCalendar } from '../../components/scheduling/ScheduleCalendar';
import { AnalysisRequestForm } from '../../components/scheduling/AnalysisRequestForm';
import { EquipmentStatusText } from '../../components/ui/StatusIndicator';
import { toISODate } from '../../utils/formatters';

export const SchedulingPage: React.FC = () => {
  const { db, activeRole, currentUser, getEquipmentStatusRecord } = useApp();
  const { slug } = useParams<{ slug: string }>();
  const [selectedDate, setSelectedDate] = useState(toISODate(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<{ start_time: string; end_time: string } | null>(null);
  const [lastCode, setLastCode] = useState<string | null>(null);

  if (!db) return null;
  const activeEquip = db.equipment.find((equipment) => equipment.slug === slug);
  if (!activeEquip) return <Navigate to="/equipamentos" replace />;
  const statusRec = getEquipmentStatusRecord(activeEquip.id);
  const rule = getRuleForTechnique(activeEquip.technique_code);

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-10 space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-[#0e7490]">CAM · IPEN</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0a2540] sm:text-3xl">
          Agenda — {activeEquip.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Escolha um horário disponível para este instrumento e envie sua solicitação de análise.
        </p>
      </div>

      {/* Instrument identity + rule summary */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 border border-slate-200 bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Instrumento selecionado</p>
              <p className="mt-1 font-display text-lg font-semibold text-[#0a2540]">{activeEquip.name}</p>
              <p className="text-xs text-slate-600">{activeEquip.technique_name} · {activeEquip.manufacturer} {activeEquip.model}</p>
            </div>
            <EquipmentStatusText status={statusRec.status} />
          </div>
          <Link to={`/equipamentos/${activeEquip.slug}`} className="mt-3 inline-block text-xs font-medium text-[#0e7490] hover:underline">
            Ver detalhes do instrumento
          </Link>
        </div>

        <div className="lg:col-span-4 border border-slate-200 bg-white p-4 text-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#0a2540]">Regras ({rule.technique_code})</span>
            <Link to="/normas" className="text-[#0e7490] hover:underline">
              Ver normas
            </Link>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2">
            <div>
              <span className="text-slate-500">Sessão</span>
              <p className="font-mono font-semibold text-slate-900">{rule.session_duration_minutes / 60} h</p>
            </div>
            <div>
              <span className="text-slate-500">Semanal</span>
              <p className="font-mono font-semibold text-slate-900">{rule.weekly_limit_per_user}x</p>
            </div>
            <div>
              <span className="text-slate-500">Mensal/orient.</span>
              <p className="font-mono font-semibold text-slate-900">{rule.monthly_limit_per_supervisor}x</p>
            </div>
          </div>
        </div>
      </div>

      {activeRole === 'public' && (
        <div className="flex items-start gap-2.5 border border-slate-200 bg-slate-100 px-4 py-3 text-xs text-slate-700">
          <Info className="mt-0.5 h-4 w-4 text-[#0e7490] shrink-0" />
          <p>
            Horários ocupados por outros pesquisadores são exibidos apenas como <strong>Reservado</strong>.{' '}
            <Link to="/login" className="font-semibold text-[#0a2540] underline">
              Entrar ou criar cadastro
            </Link>{' '}
            para solicitar análises e acompanhar seus agendamentos.
          </p>
        </div>
      )}

      <ScheduleCalendar
        db={db}
        equipmentId={activeEquip.id}
        activeRole={activeRole}
        currentUserId={currentUser?.id}
        selectedDate={selectedDate}
        selectedSlot={selectedSlot}
        onSelectDate={(d) => {
          setSelectedDate(d);
          setSelectedSlot(null);
        }}
        onSelectAvailableSlot={(d, s, e) => {
          setSelectedDate(d);
          setSelectedSlot({ start_time: s, end_time: e });
          setLastCode(null);
        }}
      />

      {lastCode && (
        <div className="border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
          Solicitação <strong>{lastCode}</strong> registrada como <strong>Pendente</strong>. Acompanhe o andamento em{' '}
          <Link to="/usuario" className="font-semibold underline">
            Meus agendamentos
          </Link>
          .
        </div>
      )}

      {statusRec.status === 'Disponível' ? (
        <AnalysisRequestForm
          equipmentId={activeEquip.id}
          selectedDate={selectedDate}
          selectedSlot={selectedSlot}
          onSuccess={(code) => {
            setSelectedSlot(null);
            setLastCode(code);
          }}
        />
      ) : (
        <div className="border border-amber-200 bg-amber-50 p-5 text-xs text-amber-950">
          <strong>Equipamento indisponível para novos agendamentos:</strong> {activeEquip.name} está marcado como{' '}
          <strong>{statusRec.status}</strong>.
        </div>
      )}
    </div>
  );
};
