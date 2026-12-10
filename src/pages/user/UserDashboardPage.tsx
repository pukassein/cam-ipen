import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Plus, User, XCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { STATIC_EQUIPMENT } from '../../data/staticContent';
import { camService } from '../../services/camService';
import { BookingStatusText } from '../../components/ui/StatusIndicator';
import { formatDateBR, toISODate } from '../../utils/formatters';

type UserSection = 'bookings' | 'profile';

export const UserDashboardPage: React.FC = () => {
  const { db, currentUser, refreshDb, addToast, openConfirm } = useApp();
  const [section, setSection] = useState<UserSection>('bookings');

  const effectiveUser = currentUser;

  const [fullName, setFullName] = useState(effectiveUser?.full_name || '');
  const [phone, setPhone] = useState(effectiveUser?.phone || '');
  const [institution, setInstitution] = useState(effectiveUser?.institution || '');
  const [department, setDepartment] = useState(effectiveUser?.department || '');
  const [academicCategory, setAcademicCategory] = useState(effectiveUser?.academic_category || 'Pesquisador');
  const [supervisorName, setSupervisorName] = useState(effectiveUser?.supervisor_name || '');

  useEffect(() => {
    if (effectiveUser) {
      setFullName(effectiveUser.full_name);
      setPhone(effectiveUser.phone || '');
      setInstitution(effectiveUser.institution);
      setDepartment(effectiveUser.department || '');
      setAcademicCategory(effectiveUser.academic_category);
      setSupervisorName(effectiveUser.supervisor_name || '');
    }
  }, [effectiveUser]);

  if (!db) return null;
  if (!effectiveUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="border border-slate-200 bg-white p-8 space-y-4">
          <h1 className="font-display text-xl font-bold text-[#0a2540]">Entre para acessar sua conta</h1>
          <p className="text-sm text-slate-600">Seus agendamentos e dados de perfil são privados.</p>
          <Link to="/login" className="inline-block bg-[#0a2540] px-5 py-2.5 text-xs font-medium text-white">Entrar</Link>
        </div>
      </div>
    );
  }

  const todayISO = toISODate(new Date());
  const myBookings = db.bookings.filter((b) => b.user_id === effectiveUser.id);
  const upcoming = myBookings.filter((b) => b.date >= todayISO && b.status === 'Confirmado');
  const pending = myBookings.filter((b) => b.status === 'Pendente');
  const history = myBookings.filter((b) => !(b.date >= todayISO && b.status === 'Confirmado') && b.status !== 'Pendente');

  const handleCancel = (bookingId: string, code: string) => {
    openConfirm({
      title: `Cancelar agendamento ${code}?`,
      message: 'O horário será liberado novamente no calendário.',
      confirmLabel: 'Cancelar agendamento',
      destructive: true,
      onConfirm: async () => {
        await camService.updateBooking(bookingId, { status: 'Cancelado' });
        await refreshDb();
        addToast({ title: `Agendamento ${code} cancelado`, variant: 'info' });
      },
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await camService.updateProfile(effectiveUser.id, {
      full_name: fullName.trim() || effectiveUser.full_name,
      phone: phone.trim() || undefined,
      institution: institution.trim() || effectiveUser.institution,
      department: department.trim() || undefined,
      academic_category: academicCategory,
      supervisor_name: supervisorName.trim() || undefined,
    });
    await refreshDb();
    addToast({ title: 'Perfil atualizado', variant: 'success' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      {/* Header + Prominent New Booking CTA */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-[#0e7490]">Área do Usuário</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0a2540]">
            {effectiveUser.full_name}
          </h1>
          <p className="text-xs text-slate-500">
            {effectiveUser.institution}
            {effectiveUser.department ? ` · ${effectiveUser.department}` : ''} · {effectiveUser.academic_category}
          </p>
        </div>

        <Link
          to="/equipamentos"
          className="inline-flex items-center gap-2 bg-[#0a2540] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#123b66] self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Novo agendamento</span>
        </Link>
      </div>

      {/* Simple 2-Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setSection('bookings')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            section === 'bookings'
              ? 'border-[#0a2540] text-[#0a2540]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Meus agendamentos</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('profile')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            section === 'profile'
              ? 'border-[#0a2540] text-[#0a2540]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <User className="h-4 w-4" />
          <span>Meu perfil</span>
        </button>
      </div>

      {section === 'bookings' ? (
        <div className="space-y-8">
          {/* Upcoming & Pending */}
          <div className="grid gap-6 md:grid-cols-2">
            <section className="border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-semibold text-[#0a2540]">
                Próximas reservas confirmadas ({upcoming.length})
              </h2>
              {upcoming.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">Nenhuma reserva confirmada.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                  {upcoming.map((b) => {
                    const eq = STATIC_EQUIPMENT.find((e) => e.id === b.equipment_id);
                    return (
                      <li key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <p className="font-semibold text-slate-900">{eq?.name}</p>
                          <p className="font-mono text-slate-600 tabular-nums">
                            {formatDateBR(b.date)} · {b.start_time}–{b.end_time}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCancel(b.id, b.booking_code)}
                          className="text-rose-700 hover:underline inline-flex items-center gap-1"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Cancelar</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-semibold text-[#0a2540]">
                Solicitações pendentes ({pending.length})
              </h2>
              {pending.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">Nenhuma solicitação pendente.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                  {pending.map((b) => {
                    const eq = STATIC_EQUIPMENT.find((e) => e.id === b.equipment_id);
                    return (
                      <li key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <p className="font-semibold text-slate-900">{eq?.name}</p>
                          <p className="font-mono text-slate-600 tabular-nums">
                            {formatDateBR(b.date)} · {b.start_time}–{b.end_time}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCancel(b.id, b.booking_code)}
                          className="text-rose-700 hover:underline inline-flex items-center gap-1"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Cancelar</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* Complete History */}
          <section className="border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-[#0a2540]">
              Histórico de agendamentos
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-3 py-2.5 font-semibold">Código</th>
                    <th className="px-3 py-2.5 font-semibold">Equipamento</th>
                    <th className="px-3 py-2.5 font-semibold">Data e Horário</th>
                    <th className="px-3 py-2.5 font-semibold">Projeto / Objetivo</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(history.length === 0 ? myBookings : myBookings).map((b) => {
                    const eq = STATIC_EQUIPMENT.find((e) => e.id === b.equipment_id);
                    return (
                      <tr key={b.id}>
                        <td className="px-3 py-3 font-mono font-semibold text-slate-800">{b.booking_code}</td>
                        <td className="px-3 py-3 font-medium text-slate-900">{eq?.name}</td>
                        <td className="px-3 py-3 font-mono tabular-nums text-slate-600">
                          {formatDateBR(b.date)} · {b.start_time}–{b.end_time}
                        </td>
                        <td className="px-3 py-3 text-slate-600 max-w-xs truncate">
                          {b.project_or_objective}
                        </td>
                        <td className="px-3 py-3">
                          <BookingStatusText status={b.status} />
                        </td>
                      </tr>
                    );
                  })}
                  {myBookings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                        Nenhum agendamento registrado ainda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <form onSubmit={handleSaveProfile} className="max-w-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#0a2540]">Meu perfil</h2>
          <p className="text-xs text-slate-500">
            Estas informações são reutilizadas automaticamente ao preencher novas solicitações de análise.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Nome completo</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">E-mail</label>
              <input
                type="email"
                value={effectiveUser.email}
                disabled
                className="mt-1 w-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Instituição</label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Departamento / Centro</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Categoria acadêmica / profissional</label>
              <select
                value={academicCategory}
                onChange={(e) => setAcademicCategory(e.target.value)}
                className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Pesquisador / Pós-graduação">Pesquisador / Pós-graduação</option>
                <option value="Docente / Orientador">Docente / Orientador</option>
                <option value="Doutorando">Doutorando</option>
                <option value="Mestrando">Mestrando</option>
                <option value="Iniciação Científica">Iniciação Científica</option>
                <option value="Técnico">Técnico</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Telefone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Orientador padrão (quando aplicável)</label>
              <input
                type="text"
                value={supervisorName}
                onChange={(e) => setSupervisorName(e.target.value)}
                className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="bg-[#0a2540] px-5 py-2 text-xs font-medium text-white hover:bg-[#123b66]"
          >
            Salvar perfil
          </button>
        </form>
      )}
    </div>
  );
};
