import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { teamService, type TeamMemberInput } from '../../services/teamService';
import type { TeamMember } from '../../types/database';
import { useApp } from '../../contexts/AppContext';

const EMPTY: TeamMemberInput = { full_name: '', role_title: '', biography: '', email: '', image_url: '', lattes_url: '', linkedin_url: '', display_order: 0, is_published: true };

export const AdminTeamSection: React.FC = () => {
  const { addToast, openConfirm } = useApp();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [editing, setEditing] = useState<TeamMember | null | 'new'>(null);
  const [form, setForm] = useState<TeamMemberInput>(EMPTY);
  const load = () => teamService.list(true).then(setMembers).catch((e) => addToast({ title: 'Erro ao carregar equipe', description: e.message, variant: 'error' }));
  useEffect(() => { load(); }, []);

  const edit = (member?: TeamMember) => {
    setEditing(member || 'new');
    setForm(member ? { full_name: member.full_name, role_title: member.role_title, biography: member.biography, email: member.email || '', image_url: member.image_url || '', lattes_url: member.lattes_url || '', linkedin_url: member.linkedin_url || '', display_order: member.display_order, is_published: member.is_published } : { ...EMPTY, display_order: members.length + 1 });
  };
  const set = (key: keyof TeamMemberInput, value: string | number | boolean) => setForm((old) => ({ ...old, [key]: value }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await teamService.save(form, editing !== 'new' ? editing?.id : undefined); setEditing(null); await load(); addToast({ title: 'Equipe atualizada', variant: 'success' }); }
    catch (error) { addToast({ title: 'Não foi possível salvar', description: error instanceof Error ? error.message : undefined, variant: 'error' }); }
  };

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="font-display text-xl font-bold text-[#0a2540]">Equipe</h1><p className="mt-1 text-sm text-slate-600">Gerencie os perfis exibidos na página institucional.</p></div><button onClick={() => edit()} className="inline-flex min-h-11 items-center gap-2 bg-[#0a2540] px-4 text-sm font-medium text-white"><Plus className="h-4 w-4" />Novo integrante</button></div>
    <div className="grid gap-4 md:grid-cols-2">{members.map((member) => <article key={member.id} className="border border-slate-200 bg-white p-4"><div className="flex gap-4"><div className="h-20 w-20 shrink-0 bg-slate-100">{member.image_url && <img src={member.image_url} alt="" className="h-full w-full object-cover" />}</div><div className="min-w-0"><h2 className="font-semibold text-[#0a2540]">{member.full_name}</h2><p className="text-xs text-slate-600">{member.role_title}</p><p className={`mt-1 text-xs ${member.is_published ? 'text-emerald-700' : 'text-slate-500'}`}>{member.is_published ? 'Publicado' : 'Oculto'}</p></div></div><div className="mt-4 flex gap-2"><button onClick={() => edit(member)} className="inline-flex min-h-10 items-center gap-1 border border-slate-300 px-3 text-xs"><Pencil className="h-3 w-3" />Editar</button><button onClick={() => openConfirm({ title: 'Excluir integrante', message: `Excluir ${member.full_name}?`, destructive: true, confirmLabel: 'Excluir', onConfirm: async () => { await teamService.remove(member.id); await load(); } })} className="inline-flex min-h-10 items-center gap-1 border border-rose-200 px-3 text-xs text-rose-700"><Trash2 className="h-3 w-3" />Excluir</button></div></article>)}</div>
    {editing && <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-3 sm:p-6"><form onSubmit={submit} className="mx-auto max-w-2xl space-y-4 bg-white p-5 sm:p-6"><h2 className="font-display text-xl font-bold text-[#0a2540]">{editing === 'new' ? 'Novo integrante' : 'Editar integrante'}</h2><div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-medium">Nome *<input required value={form.full_name} onChange={(e) => set('full_name', e.target.value)} className="mt-1 w-full border px-3 py-2" /></label><label className="text-xs font-medium">Função *<input required value={form.role_title} onChange={(e) => set('role_title', e.target.value)} className="mt-1 w-full border px-3 py-2" /></label><label className="text-xs font-medium">E-mail<input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className="mt-1 w-full border px-3 py-2" /></label><label className="text-xs font-medium">URL da foto<input type="url" value={form.image_url} onChange={(e) => set('image_url', e.target.value)} className="mt-1 w-full border px-3 py-2" /></label><label className="text-xs font-medium">Currículo Lattes<input type="url" value={form.lattes_url} onChange={(e) => set('lattes_url', e.target.value)} className="mt-1 w-full border px-3 py-2" /></label><label className="text-xs font-medium">LinkedIn<input type="url" value={form.linkedin_url} onChange={(e) => set('linkedin_url', e.target.value)} className="mt-1 w-full border px-3 py-2" /></label><label className="text-xs font-medium sm:col-span-2">Biografia *<textarea required rows={5} value={form.biography} onChange={(e) => set('biography', e.target.value)} className="mt-1 w-full border px-3 py-2" /></label><label className="text-xs font-medium">Ordem<input type="number" value={form.display_order} onChange={(e) => set('display_order', Number(e.target.value))} className="mt-1 w-full border px-3 py-2" /></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} />Exibir no site</label></div><div className="flex justify-end gap-3 border-t pt-4"><button type="button" onClick={() => setEditing(null)} className="min-h-11 border px-4">Cancelar</button><button className="min-h-11 bg-[#0a2540] px-5 text-white">Salvar</button></div></form></div>}
  </div>;
};
