import React, { useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { OPERATING_HOURS } from '../../config/schedulingRules';
import { INSTITUTIONAL_INFO, STATIC_TEAM } from '../../data/staticContent';

export const ContactPage: React.FC = () => {
  const { addToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    const subject = encodeURIComponent(`Contato pelo portal CAM-IPEN — ${name.trim()}`);
    const body = encodeURIComponent(`Nome: ${name.trim()}\nE-mail: ${email.trim()}\n\n${message.trim()}`);
    window.location.href = `mailto:${INSTITUTIONAL_INFO.email}?subject=${subject}&body=${body}`;
    setSent(true);
    addToast({
      title: 'Mensagem preparada no seu aplicativo de e-mail',
      description: `Destinatário: ${INSTITUTIONAL_INFO.email}.`,
      variant: 'success',
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-[#0e7490]">CAM · IPEN</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0a2540]">
          Contato e Informações Institucionais
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          {INSTITUTIONAL_INFO.institutional_description}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-slate-200 bg-white p-6 space-y-4 text-sm">
            <h2 className="font-display text-lg font-semibold text-[#0a2540]">Localização e canais</h2>
            <dl className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-[#0e7490] shrink-0" />
                <div>
                  <dt className="text-slate-500">Endereço</dt>
                  <dd className="text-slate-900">{INSTITUTIONAL_INFO.address}</dd>
                  <dd className="text-slate-500">{INSTITUTIONAL_INFO.institution_name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 text-[#0e7490] shrink-0" />
                <div>
                  <dt className="text-slate-500">Telefone</dt>
                  <dd className="font-mono tabular-nums text-slate-900">{INSTITUTIONAL_INFO.phone}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 text-[#0e7490] shrink-0" />
                <div>
                  <dt className="text-slate-500">E-mail</dt>
                  <dd>
                    <a href={`mailto:${INSTITUTIONAL_INFO.email}`} className="text-[#0e7490] hover:underline">
                      {INSTITUTIONAL_INFO.email}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 text-[#0e7490] shrink-0" />
                <div>
                  <dt className="text-slate-500">Horário de funcionamento</dt>
                  <dd className="text-slate-900">{OPERATING_HOURS.summary}</dd>
                </div>
              </div>
            </dl>

            <div className="border-t border-slate-100 pt-4 text-xs">
              <p className="font-semibold text-slate-900 mb-2">Equipe técnica confirmada</p>
              {STATIC_TEAM.map((m) => (
                <div key={m.id}>
                  <p className="font-medium text-slate-800">{m.full_name}</p>
                  <p className="text-slate-500">{m.role_title}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-4">
              <a
                href={INSTITUTIONAL_INFO.previous_website_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0e7490] hover:underline"
              >
                <span>Website anterior da CAM-IPEN</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#0a2540]">Enviar mensagem</h2>
            {sent ? (
              <div className="mt-4 border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <p className="font-semibold">A mensagem foi aberta no seu aplicativo de e-mail.</p>
                <p className="mt-1">Revise o conteúdo e confirme o envio.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setMessage('');
                  }}
                  className="mt-3 underline font-medium"
                >
                  Enviar outra mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Nome *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">E-mail *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Mensagem *</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#0a2540] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#123b66]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Enviar</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
