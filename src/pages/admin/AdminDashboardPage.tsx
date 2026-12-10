import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Cpu,
  Globe,
  LayoutDashboard,
  Shield,
  Users,
  UserRoundCog,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { AdminOverviewSection } from '../../components/admin/AdminOverviewSection';
import { AdminReservationsSection } from '../../components/admin/AdminReservationsSection';
import { AdminEquipmentSection } from '../../components/admin/AdminEquipmentSection';
import { AdminUsersSection } from '../../components/admin/AdminUsersSection';
import { AdminAnnouncementsSection } from '../../components/admin/AdminAnnouncementsSection';
import { AdminTeamSection } from '../../components/admin/AdminTeamSection';

type AdminSectionId = 'overview' | 'bookings' | 'equipment' | 'users' | 'announcements' | 'team';

const ADMIN_NAV_ITEMS: { id: AdminSectionId; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Visão geral', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'bookings', label: 'Agendamentos', icon: <Calendar className="h-4 w-4" /> },
  { id: 'equipment', label: 'Equipamentos', icon: <Cpu className="h-4 w-4" /> },
  { id: 'users', label: 'Usuários', icon: <Users className="h-4 w-4" /> },
  { id: 'announcements', label: 'Avisos', icon: <Bell className="h-4 w-4" /> },
  { id: 'team', label: 'Equipe', icon: <UserRoundCog className="h-4 w-4" /> },
];

export const AdminDashboardPage: React.FC = () => {
  const { activeRole, currentUser } = useApp();
  const [section, setSection] = useState<AdminSectionId>('overview');

  if (activeRole !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <div className="border border-slate-200 bg-white p-8 space-y-5">
            <Shield className="mx-auto h-10 w-10 text-[#0a2540]" />
            <h1 className="font-display text-2xl font-bold text-[#0a2540]">
              Acesso restrito à administração
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Esta área é exclusiva para contas autenticadas com perfil de Administrador.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link to="/login" className="bg-[#0a2540] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#123b66]">
                Entrar
              </Link>
              <Link
                to="/"
                className="border border-slate-300 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Voltar ao site público
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentItem = ADMIN_NAV_ITEMS.find((i) => i.id === section);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <div className="flex flex-1">
        {/* Sidebar simples com 5 seções */}
        <aside className="hidden md:flex w-60 flex-col border-r border-slate-200 bg-white shrink-0">
          <div className="flex h-14 items-center border-b border-slate-200 px-4">
            <span className="font-display text-sm font-bold text-[#0a2540] whitespace-nowrap">
              CAM · Administração
            </span>
          </div>

          <nav className="flex-1 p-3 space-y-1" aria-label="Menu administrativo">
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0a2540] text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-4 text-[11px] text-slate-500">
            <p className="font-medium text-slate-700 truncate">{currentUser?.full_name}</p>
            <p className="mt-0.5">Perfil: Administrador</p>
          </div>
        </aside>

        {/* Área Principal */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
            <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
              <span>Administração</span>
              <span>/</span>
              <span className="font-semibold text-[#0a2540] truncate">{currentItem?.label}</span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <select
                value={section}
                onChange={(e) => setSection(e.target.value as AdminSectionId)}
                className="md:hidden border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                aria-label="Selecionar seção"
              >
                {ADMIN_NAV_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Ver site público</span>
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
            {section === 'overview' && (
              <AdminOverviewSection onNavigateSection={(sec) => setSection(sec)} />
            )}
            {section === 'bookings' && <AdminReservationsSection />}
            {section === 'equipment' && <AdminEquipmentSection />}
            {section === 'users' && <AdminUsersSection />}
            {section === 'announcements' && <AdminAnnouncementsSection />}
            {section === 'team' && <AdminTeamSection />}
          </main>
        </div>
      </div>
    </div>
  );
};
