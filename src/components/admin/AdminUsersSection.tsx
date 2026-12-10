import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { camService } from '../../services/camService';
import type { AccountRole, Profile } from '../../types/database';
import { formatDateTimeBR } from '../../utils/formatters';

export const AdminUsersSection: React.FC = () => {
  const { db, currentUser, refreshDb, addToast, openConfirm } = useApp();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | AccountRole>('all');
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  const users = useMemo(() => {
    if (!db) return [];
    const q = search.trim().toLowerCase();
    return db.profiles.filter((p) => {
      if (roleFilter !== 'all' && p.role !== roleFilter) return false;
      if (!q) return true;
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.institution.toLowerCase().includes(q)
      );
    });
  }, [db, search, roleFilter]);

  if (!db) return null;

  const handleToggleRole = (profile: Profile) => {
    if (profile.id === currentUser?.id) {
      addToast({
        title: 'Ação não permitida',
        description: 'Não é possível alterar o próprio perfil de administrador em uso.',
        variant: 'warning',
      });
      return;
    }

    const nextRole: AccountRole = profile.role === 'admin' ? 'user' : 'admin';
    const nextLabel = nextRole === 'admin' ? 'Administrador' : 'Usuário';

    openConfirm({
      title: 'Alterar perfil da conta',
      message: `Deseja alterar a conta de "${profile.full_name}" para ${nextLabel}?`,
      confirmLabel: `Definir como ${nextLabel}`,
      onConfirm: async () => {
        await camService.setUserRole(profile.id, nextRole);
        await refreshDb();
        addToast({ title: `Perfil atualizado para ${nextLabel}`, variant: 'success' });
      },
    });
  };

  const handleToggleActive = (profile: Profile) => {
    if (profile.id === currentUser?.id) {
      addToast({
        title: 'Ação não permitida',
        description: 'Não é possível desativar a conta que está atualmente conectada.',
        variant: 'warning',
      });
      return;
    }

    const nextState = !profile.is_active;
    openConfirm({
      title: nextState ? 'Ativar conta de usuário' : 'Desativar conta de usuário',
      message: nextState
        ? `Reativar o acesso de "${profile.full_name}" ao portal?`
        : `Desativar o acesso de "${profile.full_name}" ao portal de agendamentos?`,
      confirmLabel: nextState ? 'Ativar conta' : 'Desativar conta',
      destructive: !nextState,
      onConfirm: async () => {
        await camService.setUserActive(profile.id, nextState);
        await refreshDb();
        addToast({
          title: nextState ? 'Conta ativada' : 'Conta desativada',
          variant: 'info',
        });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-display text-xl font-bold text-[#0a2540]">Usuários</h1>
        <p className="mt-1 text-sm text-slate-600">
          Consulte contas cadastradas, altere o perfil entre Usuário e Administrador ou ative e desative acessos.
        </p>
      </div>

      {/* Busca e Filtro */}
      <div className="flex flex-col gap-3 border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, e-mail ou instituição..."
            className="w-full border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-800"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | AccountRole)}
          className="border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 self-start sm:self-auto"
          aria-label="Filtrar por perfil"
        >
          <option value="all">Todos os perfis ({db.profiles.length})</option>
          <option value="user">Usuários</option>
          <option value="admin">Administradores</option>
        </select>
      </div>

      {/* Tabela de Usuários */}
      <div className="border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Nome e e-mail</th>
              <th className="px-4 py-3 font-semibold">Instituição / Categoria</th>
              <th className="px-4 py-3 font-semibold">Perfil</th>
              <th className="px-4 py-3 font-semibold">Status da conta</th>
              <th className="px-4 py-3 font-semibold text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Nenhum usuário encontrado.
                </td>
              </tr>
            ) : (
              users.map((profile) => (
                <tr key={profile.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{profile.full_name}</p>
                    <p className="text-[11px] text-slate-500">{profile.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-800">
                      {profile.institution}
                      {profile.department ? ` · ${profile.department}` : ''}
                    </p>
                    <p className="text-[11px] text-slate-500">{profile.academic_category}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        profile.role === 'admin' ? 'text-[#0a2540]' : 'text-slate-700'
                      }`}
                    >
                      {profile.role === 'admin' ? 'Administrador' : 'Usuário'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        profile.is_active ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {profile.is_active ? '● Ativa' : '✕ Desativada'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProfile(profile)}
                        className="border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Detalhes
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRole(profile)}
                        className="border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-[#0a2540] hover:bg-slate-50"
                      >
                        {profile.role === 'admin' ? 'Tornar Usuário' : 'Tornar Admin'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(profile)}
                        className={`border px-2.5 py-1 text-[11px] font-medium ${
                          profile.is_active
                            ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {profile.is_active ? 'Desativar' : 'Ativar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Detalhes do Usuário */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-display text-base font-bold text-[#0a2540]">
                Dados do usuário
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-5 text-xs">
              <div>
                <p className="text-slate-500">Nome completo</p>
                <p className="font-medium text-slate-900">{selectedProfile.full_name}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-slate-500">E-mail</p>
                  <p className="text-slate-900">{selectedProfile.email}</p>
                </div>
                <div>
                  <p className="text-slate-500">Telefone</p>
                  <p className="text-slate-900">{selectedProfile.phone || 'Não informado'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-slate-500">Instituição</p>
                  <p className="text-slate-900">{selectedProfile.institution}</p>
                </div>
                <div>
                  <p className="text-slate-500">Departamento / Centro</p>
                  <p className="text-slate-900">{selectedProfile.department || 'Não informado'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-slate-500">Categoria acadêmica</p>
                  <p className="text-slate-900">{selectedProfile.academic_category}</p>
                </div>
                <div>
                  <p className="text-slate-500">Orientador habitual</p>
                  <p className="text-slate-900">{selectedProfile.supervisor_name || 'Não informado'}</p>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-[11px] text-slate-500">
                <span>Perfil: {selectedProfile.role === 'admin' ? 'Administrador' : 'Usuário'}</span>
                <span>Cadastro: {formatDateTimeBR(selectedProfile.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
