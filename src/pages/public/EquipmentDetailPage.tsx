import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getRuleForTechnique } from '../../config/schedulingRules';
import { EquipmentVisual } from '../../components/ui/EquipmentVisual';
import { EquipmentStatusText } from '../../components/ui/StatusIndicator';

export const EquipmentDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { db, getEquipmentStatusRecord } = useApp();

  const equipment = db?.equipment.find((e) => e.slug === slug);

  if (!equipment) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0a2540]">Equipamento não encontrado</h1>
        <Link
          to="/equipamentos"
          className="mt-6 inline-flex items-center gap-2 bg-[#0a2540] px-4 py-2 text-xs font-medium text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar ao catálogo</span>
        </Link>
      </div>
    );
  }

  const statusRec = getEquipmentStatusRecord(equipment.id);
  const rule = getRuleForTechnique(equipment.technique_code);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <nav aria-label="Navegação estrutural" className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-[#0a2540]">Início</Link>
        <span>/</span>
        <Link to="/equipamentos" className="hover:text-[#0a2540]">Equipamentos</Link>
        <span>/</span>
        <span className="font-medium text-slate-800">{equipment.name}</span>
      </nav>

      {/* Main Overview */}
      <div className="grid gap-8 border border-slate-200 bg-white p-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <EquipmentVisual equipment={equipment} className="aspect-[4/3] border border-slate-200" />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#0e7490]">{equipment.technique_name}</span>
              <EquipmentStatusText status={statusRec.status} />
            </div>

            <h1 className="font-display text-3xl font-bold text-[#0a2540]">{equipment.name}</h1>

            <div className="flex flex-wrap gap-x-6 gap-y-2 border-y border-slate-100 py-3 text-xs text-slate-600">
              <span>
                Fabricante: <strong className="text-slate-900">{equipment.manufacturer}</strong>
              </span>
              <span>
                Modelo: <strong className="text-slate-900">{equipment.model}</strong>
              </span>
              <span>
                Responsável: <strong className="text-slate-900">{equipment.responsible_name}</strong>
              </span>
              {equipment.location_room && (
                <span>
                  Local: <strong className="text-slate-900">{equipment.location_room}</strong>
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {equipment.scientific_description || equipment.short_description}
            </p>

            {statusRec.operational_notice && (
              <div className="border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <strong>Aviso operacional:</strong> {statusRec.operational_notice}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/equipamentos/${equipment.slug}/agenda`}
              className="inline-flex min-h-11 items-center gap-2 bg-[#0a2540] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#123b66] sm:text-xs"
            >
              <Calendar className="h-4 w-4" />
              <span>Agendar</span>
            </Link>
            <Link
              to="/normas"
              className="inline-flex min-h-11 items-center border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:text-xs"
            >
              Normas de utilização
            </Link>
          </div>
        </div>
      </div>

      {/* Technical Specifications & Guidelines */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-[#0a2540]">
            Especificações técnicas
          </h2>
          {equipment.specifications.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">Especificações técnicas: A confirmar.</p>
          ) : (
            <dl className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
              {equipment.specifications.map((spec) => (
                <div key={spec.label} className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 text-xs">
                  <dt className="font-medium text-slate-500">{spec.label}</dt>
                  <dd className="font-mono text-slate-900 sm:col-span-2">{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {equipment.applications && equipment.applications.length > 0 && (
            <section className="border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#0a2540]">Aplicações</h2>
              <ul className="mt-3 list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-slate-700">
                {equipment.applications.map((app) => (
                  <li key={app}>{app}</li>
                ))}
              </ul>
            </section>
          )}

          {equipment.sample_preparation && (
            <section className="border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#0a2540]">
                Preparação de amostras
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                {equipment.sample_preparation}
              </p>
            </section>
          )}

          <section className="border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-[#0a2540]">
              Regras da técnica ({rule.technique_code})
            </h2>
            {equipment.usage_rules && (
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{equipment.usage_rules}</p>
            )}
            <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-slate-100 pt-3 text-xs">
              <div>
                <dt className="text-slate-500">Sessão</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {rule.session_duration_minutes / 60} h
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Semanal / usuário</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {rule.weekly_limit_per_user}x
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Mensal / orient.</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {rule.monthly_limit_per_supervisor}x
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
};
