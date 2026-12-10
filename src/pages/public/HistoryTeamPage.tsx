import React, { useEffect, useState } from 'react';
import { ExternalLink, Mail, UserRound } from 'lucide-react';
import { teamService } from '../../services/teamService';
import type { TeamMember } from '../../types/database';

const MANAGEMENT = [
  ['Dr. Wellington Alves', 'Gerente', 'wellington.santos@ipen.br'],
  ['Dr. Anderson Zanardi de Freitas', '', 'azanardi@ipen.br'],
  ['Dra. Isolda Costa', 'Diretora do IPEN', 'icosta@ipen.br'],
  ['Dr. Niklaus Ursus Wetter', 'Diretor de Pesquisa', 'nuwetter@ipen.br'],
];

const USERS = [
  'Dra. Elisabete Inacio Santiago — IPEN, Centro de Célula de Combustível',
  'Dr. Marcus Paulo Raele — IPEN, Centro de Lasers',
  'Dra. Marycel Elena Barboza Cotrim — IPEN, Centro de Química Ambiental',
  'Dr. Jesualdo Luiz Rossi — IPEN, Centro de Materiais',
  'Dr. Anselmo Sigari Moriscot — ICB/USP',
];

export const HistoryTeamPage: React.FC = () => {
  const [team, setTeam] = useState<TeamMember[]>([]);
  useEffect(() => { teamService.list().then(setTeam).catch(() => setTeam([])); }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      <header className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-[#0e7490]">CAM · IPEN</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#0a2540]">História e equipe</h1>
      </header>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="border-l-4 border-[#0e7490] bg-white p-5 sm:p-7 lg:col-span-8">
          <h2 className="font-display text-xl font-semibold text-[#0a2540]">Nossa história</h2>
          <div className="mt-4 space-y-4 text-sm leading-7 text-slate-700">
            <p>A Central de Análises Multiusuário do IPEN foi criada em meados de 2023 a partir dos esforços da Dra. Isolda Costa. Iniciou suas atividades com um microscópio eletrônico de varredura FEG da JEOL, um difratômetro de raios X Rigaku e um calorímetro exploratório diferencial (DSC) Netzsch.</p>
            <p>Os primeiros integrantes da equipe foram o Dr. Wellington Alves, gerente da Central, Joel Cipriano e Maria Gabriella. A expansão da infraestrutura prosseguiu em 2024 com a instalação de novos equipamentos.</p>
            <p>A Central realiza análises para pesquisadores, docentes e alunos do IPEN, além de atender outras unidades acadêmicas e diferentes setores da indústria.</p>
          </div>
        </div>
        <aside className="bg-[#0a2540] p-6 text-white lg:col-span-4">
          <p className="font-mono text-xs text-cyan-200">DESDE 2023</p>
          <p className="mt-3 font-display text-xl font-semibold">Infraestrutura científica compartilhada</p>
          <p className="mt-3 text-sm leading-6 text-slate-200">Pesquisa, formação de pessoas e apoio tecnológico reunidos em uma estrutura multiusuária.</p>
        </aside>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-[#0a2540]">Equipe</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {team.map((member) => (
            <article key={member.id} className="flex flex-col gap-5 border border-slate-200 bg-white p-5 sm:flex-row">
              <div className="h-28 w-28 shrink-0 overflow-hidden bg-slate-100">
                {member.image_url ? <img src={member.image_url} alt={member.full_name} className="h-full w-full object-cover" /> : <UserRound className="m-7 h-14 w-14 text-slate-400" />}
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0a2540]">{member.full_name}</h3>
                <p className="text-xs font-semibold text-[#0e7490]">{member.role_title}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{member.biography}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium">
                  {member.email && <a href={`mailto:${member.email}`} className="inline-flex items-center gap-1 text-[#0e7490]"><Mail className="h-3.5 w-3.5" />E-mail</a>}
                  {member.lattes_url && <a href={member.lattes_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#0e7490]">Lattes <ExternalLink className="h-3 w-3" /></a>}
                  {member.linkedin_url && <a href={member.linkedin_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#0e7490]">LinkedIn <ExternalLink className="h-3 w-3" /></a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="border border-slate-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#0a2540]">Comissão Gestora</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {MANAGEMENT.map(([name, role, email]) => <div key={name} className="py-3"><p className="font-semibold text-slate-900">{name}</p>{role && <p className="text-xs text-slate-500">{role}</p>}<a href={`mailto:${email}`} className="text-xs text-[#0e7490]">{email}</a></div>)}
          </div>
        </div>
        <div className="border border-slate-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#0a2540]">Comissão de Usuários</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">{USERS.map((name) => <li key={name} className="border-b border-slate-100 pb-3">{name}</li>)}</ul>
        </div>
      </section>
    </div>
  );
};
