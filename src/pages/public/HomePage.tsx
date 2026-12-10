import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Microscope } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import {
  ANALYTICAL_TECHNIQUES,
  INSTITUTIONAL_INFO,
  STATIC_EQUIPMENT,
  STATIC_TEAM,
} from '../../data/staticContent';
import { EquipmentVisual } from '../../components/ui/EquipmentVisual';
import { InstitutionalLogoSlot } from '../../components/ui/InstitutionalLogos';
import { EquipmentStatusText } from '../../components/ui/StatusIndicator';
import { formatDateBR } from '../../utils/formatters';

export const HomePage: React.FC = () => {
  const { db, getEquipmentStatusRecord } = useApp();

  const publishedAnnouncements = (db?.announcements ?? [])
    .filter((a) => a.status === 'published')
    .sort((a, b) => b.publication_date.localeCompare(a.publication_date));

  const featuredEquipment = STATIC_EQUIPMENT.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-6 space-y-8">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <InstitutionalLogoSlot label="IPEN" sublabel="Logo oficial" compact />
                  <InstitutionalLogoSlot label="CNEN" sublabel="Logo oficial" compact />
                </div>

                <p className="text-xs font-medium text-slate-500">
                  {INSTITUTIONAL_INFO.institution_name} · {INSTITUTIONAL_INFO.affiliation_acronym}
                </p>

                <h1 className="font-display text-3xl font-bold tracking-tight text-[#0a2540] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] [text-wrap:balance]">
                  {INSTITUTIONAL_INFO.hero_title}
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  {INSTITUTIONAL_INFO.hero_subtitle}
                </p>

                <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                  {INSTITUTIONAL_INFO.institutional_description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/equipamentos"
                  className="inline-flex items-center gap-2 bg-[#0a2540] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#123b66] whitespace-nowrap"
                >
                  <Microscope className="h-4 w-4" />
                  <span>Explorar equipamentos</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="flex h-full flex-col border border-slate-200 bg-slate-100">
                <div className="relative flex-1 min-h-[260px] overflow-hidden">
                  <img
                    src={INSTITUTIONAL_INFO.hero_image_url}
                    alt="Laboratório da Central de Análises Multiusuário do IPEN"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                  {INSTITUTIONAL_INFO.address}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Analytical Techniques */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#0a2540]">
              Técnicas analíticas
            </h2>
            <Link
              to="/equipamentos"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0e7490] hover:underline whitespace-nowrap"
            >
              <span>Ver todos os equipamentos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-px bg-slate-200 border border-slate-200 sm:grid-cols-2 lg:grid-cols-5">
            {ANALYTICAL_TECHNIQUES.map((tech) => (
              <Link
                key={tech.code}
                to={`/equipamentos?tecnica=${encodeURIComponent(tech.code)}`}
                className="bg-white p-5 transition-colors hover:bg-slate-50 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#0e7490]">{tech.code}</span>
                  <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900">
                    {tech.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{tech.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Instruments */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0a2540]">
                Principais equipamentos
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Consulte o catálogo completo para especificações detalhadas e disponibilidade.
              </p>
            </div>
            <Link
              to="/equipamentos"
              className="text-xs font-medium text-[#0e7490] hover:underline whitespace-nowrap"
            >
              Catálogo completo ({STATIC_EQUIPMENT.length})
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredEquipment.map((item) => {
              const statusRec = getEquipmentStatusRecord(item.id);
              return (
                <article key={item.id} className="flex flex-col border border-slate-200 bg-white">
                  <EquipmentVisual equipment={item} className="aspect-[4/3] border-b border-slate-200" />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500">
                          {item.manufacturer} · {item.model}
                        </span>
                        <EquipmentStatusText status={statusRec.status} />
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-[#0a2540]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#0e7490]">{item.technique_name}</p>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {item.short_description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <Link
                        to={`/equipamentos/${item.slug}`}
                        className="flex-1 border border-slate-300 px-3 py-2 text-center text-xs font-medium text-slate-800 hover:bg-slate-50"
                      >
                        Ver detalhes
                      </Link>
                      <Link
                        to={`/equipamentos/${item.slug}/agenda`}
                        className="flex-1 bg-[#0a2540] px-3 py-2 text-center text-xs font-medium text-white hover:bg-[#123b66]"
                      >
                        Agendar
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Announcements & Team / Institutional Info */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#0a2540]">Avisos</h2>
              {publishedAnnouncements.length === 0 ? (
                <p className="border border-slate-200 bg-white p-6 text-sm text-slate-500">
                  Nenhum aviso publicado no momento.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
                  {publishedAnnouncements.map((ann) => (
                    <article key={ann.id} className="p-5">
                      <time className="font-mono text-xs text-slate-500 tabular-nums">
                        {formatDateBR(ann.publication_date)}
                      </time>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                        {ann.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{ann.message}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#0a2540]">
                Responsáveis e atendimento
              </h2>
              <div className="border border-slate-200 bg-white p-6 space-y-5 text-sm">
                {STATIC_TEAM.map((member) => (
                  <div key={member.id} className="space-y-1">
                    <p className="font-semibold text-[#0a2540]">{member.full_name}</p>
                    <p className="text-xs text-[#0e7490]">{member.role_title}</p>
                    <p className="text-xs text-slate-600">
                      Equipamento: {member.equipment_names.join(', ')}
                    </p>
                  </div>
                ))}

                <div className="border-t border-slate-100 pt-4 text-xs text-slate-600 space-y-1.5">
                  <p>{INSTITUTIONAL_INFO.address}</p>
                  <p className="font-mono tabular-nums">Telefone: {INSTITUTIONAL_INFO.phone}</p>
                  <p>
                    E-mail:{' '}
                    <a href={`mailto:${INSTITUTIONAL_INFO.email}`} className="text-[#0e7490] hover:underline">
                      {INSTITUTIONAL_INFO.email}
                    </a>
                  </p>
                </div>

                <div className="flex gap-3 pt-1">
                  <Link
                    to="/normas"
                    className="border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Normas de utilização
                  </Link>
                  <Link
                    to="/contato"
                    className="bg-[#0a2540] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#123b66]"
                  >
                    Contato
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
