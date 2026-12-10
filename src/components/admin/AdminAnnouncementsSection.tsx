import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { camService } from '../../services/camService';
import type { Announcement, AnnouncementStatus } from '../../types/database';
import { formatDateBR, toISODate } from '../../utils/formatters';

export const AdminAnnouncementsSection: React.FC = () => {
  const { db, refreshDb, addToast, openConfirm } = useApp();
  const [editing, setEditing] = useState<Partial<Announcement> | null>(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [publicationDate, setPublicationDate] = useState(toISODate(new Date()));
  const [status, setStatus] = useState<AnnouncementStatus>('published');

  if (!db) return null;

  const openCreate = () => {
    setEditing({});
    setTitle('');
    setMessage('');
    setPublicationDate(toISODate(new Date()));
    setStatus('published');
  };

  const openEdit = (item: Announcement) => {
    setEditing(item);
    setTitle(item.title);
    setMessage(item.message);
    setPublicationDate(item.publication_date);
    setStatus(item.status);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    await camService.saveAnnouncement({
      id: editing?.id,
      title: title.trim(),
      message: message.trim(),
      publication_date: publicationDate,
      status,
    });
    await refreshDb();
    setEditing(null);
    addToast({
      title: editing?.id ? 'Aviso atualizado' : 'Aviso criado',
      variant: 'success',
    });
  };

  const handleToggleStatus = async (item: Announcement) => {
    const nextStatus: AnnouncementStatus = item.status === 'published' ? 'draft' : 'published';
    await camService.saveAnnouncement({
      id: item.id,
      title: item.title,
      message: item.message,
      publication_date: item.publication_date,
      status: nextStatus,
    });
    await refreshDb();
    addToast({
      title: nextStatus === 'published' ? 'Aviso publicado no portal' : 'Aviso movido para rascunho',
      variant: 'info',
    });
  };

  const handleDelete = (item: Announcement) => {
    openConfirm({
      title: 'Excluir aviso',
      message: `Deseja excluir permanentemente o aviso "${item.title}"?`,
      confirmLabel: 'Excluir',
      destructive: true,
      onConfirm: async () => {
        await camService.deleteAnnouncement(item.id);
        await refreshDb();
        addToast({ title: 'Aviso excluído', variant: 'info' });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-[#0a2540]">Avisos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Publique comunicados operacionais exibidos na página inicial da CAM.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-[#0a2540] px-4 py-2 text-xs font-medium text-white hover:bg-[#123b66] self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Novo aviso</span>
        </button>
      </div>

      <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
        {db.announcements.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">Nenhum aviso cadastrado.</p>
        ) : (
          db.announcements.map((item) => (
            <div key={item.id} className="p-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-mono tabular-nums text-slate-500">
                    {formatDateBR(item.publication_date)}
                  </span>
                  <span
                    className={`font-medium ${
                      item.status === 'published' ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {item.status === 'published' ? '● Publicado' : '○ Rascunho'}
                  </span>
                </div>
                <h2 className="font-display text-base font-semibold text-[#0a2540]">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.message}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(item)}
                  className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {item.status === 'published' ? 'Despublicar' : 'Publicar'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0a2540] hover:bg-slate-50"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Excluir</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal: Criar / Editar Aviso */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-display text-base font-bold text-[#0a2540]">
                {editing.id ? 'Editar aviso' : 'Novo aviso'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Título</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Título do comunicado"
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Mensagem</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Texto objetivo do comunicado aos usuários."
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Data de publicação
                  </label>
                  <input
                    type="date"
                    required
                    value={publicationDate}
                    onChange={(e) => setPublicationDate(e.target.value)}
                    className="w-full border border-slate-300 px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AnnouncementStatus)}
                    className="w-full border border-slate-300 bg-white px-3 py-2"
                  >
                    <option value="published">Publicado</option>
                    <option value="draft">Rascunho</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="border border-slate-300 px-4 py-2 text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#0a2540] px-4 py-2 font-medium text-white hover:bg-[#123b66]"
                >
                  Salvar aviso
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
