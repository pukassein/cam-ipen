import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { OPERATING_HOURS, TECHNIQUE_SCHEDULING_RULES } from '../../config/schedulingRules';
import {
  STATIC_DOCUMENTS,
  STATIC_GENERAL_RULES,
  STATIC_PROCESS_STEPS,
} from '../../data/staticContent';

export const RulesPage: React.FC = () => {
  const rulesList = Object.values(TECHNIQUE_SCHEDULING_RULES);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-[#0e7490]">CAM · IPEN</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0a2540]">
          Normas de Utilização
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Procedimento de solicitação, limites de agendamento e orientações gerais para uso da infraestrutura multiusuário. Horário de atendimento: {OPERATING_HOURS.summary}.
        </p>
      </div>

      {/* General Process */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0a2540]">
          Como solicitar uma análise
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STATIC_PROCESS_STEPS.map((s) => (
            <li key={s.step} className="border border-slate-200 bg-white p-4">
              <span className="font-mono text-xs font-semibold text-[#0e7490]">{s.step}</span>
              <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Quota Table */}
      <section className="border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="font-display text-xl font-semibold text-[#0a2540]">
            Duração padrão e limites por técnica
          </h2>
          <Link
            to="/equipamentos"
            className="inline-flex items-center gap-1.5 bg-[#0a2540] px-4 py-2 text-xs font-medium text-white hover:bg-[#123b66] self-start"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Escolher instrumento</span>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-semibold">Técnica</th>
                <th className="px-4 py-3 font-semibold text-right">Duração da sessão</th>
                <th className="px-4 py-3 font-semibold text-right">Limite semanal / usuário</th>
                <th className="px-4 py-3 font-semibold text-right">Limite mensal / orientador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rulesList.map((r) => (
                <tr key={r.technique_code}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <span className="font-mono text-[#0e7490] mr-2">{r.technique_code}</span>
                    {r.technique_label}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {r.session_duration_minutes / 60} horas
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {r.weekly_limit_per_user} sessões
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {r.monthly_limit_per_supervisor} sessões
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* General Rules & Documents */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-slate-200 bg-white p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-[#0a2540]">Diretrizes gerais</h2>
          <div className="space-y-4">
            {STATIC_GENERAL_RULES.map((rule) => (
              <div key={rule.title} className="border-t border-slate-100 pt-4 first:border-0 first:pt-0">
                <h3 className="text-sm font-semibold text-slate-900">{rule.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{rule.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#0a2540]">
            Documentação de referência
          </h2>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {STATIC_DOCUMENTS.map((doc) => (
              <li key={doc.id} className="py-3.5 text-xs space-y-1">
                <p className="font-semibold text-slate-900">{doc.title}</p>
                <p className="text-slate-600">{doc.description}</p>
                <p className="text-[11px] text-slate-500">{doc.status_note}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
