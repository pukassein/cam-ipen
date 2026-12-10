import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { ANALYTICAL_TECHNIQUES } from '../../data/staticContent';
import { EquipmentVisual } from '../../components/ui/EquipmentVisual';
import { EquipmentStatusText } from '../../components/ui/StatusIndicator';

export const EquipmentCatalogPage: React.FC = () => {
  const { db, getEquipmentStatusRecord } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [selectedTechnique, setSelectedTechnique] = useState(searchParams.get('tecnica') || 'Todas');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (db?.equipment || []).filter((eq) => {
      const techOk = selectedTechnique === 'Todas' || eq.technique_code === selectedTechnique;
      const searchOk =
        !q ||
        eq.name.toLowerCase().includes(q) ||
        eq.technique_name.toLowerCase().includes(q) ||
        eq.manufacturer.toLowerCase().includes(q) ||
        eq.model.toLowerCase().includes(q);
      return techOk && searchOk;
    });
  }, [db?.equipment, query, selectedTechnique]);

  const handleTechniqueChange = (code: string) => {
    setSelectedTechnique(code);
    if (code === 'Todas') searchParams.delete('tecnica');
    else searchParams.set('tecnica', code);
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-[#0e7490]">CAM · IPEN</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0a2540]">
          Equipamentos
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Instrumentos disponíveis na Central de Análises Multiusuário para caracterização de materiais.
        </p>
      </div>

      {/* Simple Search & Technique Filter */}
      <div className="mt-6 flex flex-col gap-4 border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar equipamento ou técnica..."
            className="w-full border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm focus:border-[#0a2540] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleTechniqueChange('Todas')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedTechnique === 'Todas'
                ? 'bg-[#0a2540] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Todas
          </button>
          {ANALYTICAL_TECHNIQUES.map((t) => (
            <button
              key={t.code}
              type="button"
              onClick={() => handleTechniqueChange(t.code)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedTechnique === t.code
                  ? 'bg-[#0a2540] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.code}
            </button>
          ))}
        </div>
      </div>

      {/* Equipment Cards */}
      {filtered.length === 0 ? (
        <div className="mt-6 border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          Nenhum equipamento encontrado para os filtros selecionados.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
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
                    <h2 className="mt-2 font-display text-lg font-semibold text-[#0a2540]">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-[#0e7490]">{item.technique_name}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.short_description}
                    </p>
                    {statusRec.operational_notice && (
                      <p className="mt-3 border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        {statusRec.operational_notice}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
                    <Link
                      to={`/equipamentos/${item.slug}`}
                      className="flex min-h-11 items-center justify-center border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-800 hover:bg-slate-50 sm:text-xs"
                    >
                      Ver detalhes
                    </Link>
                    <Link
                      to={`/equipamentos/${item.slug}/agenda`}
                      className="flex min-h-11 items-center justify-center bg-[#0a2540] px-3 py-2 text-center text-sm font-medium text-white hover:bg-[#123b66] sm:text-xs"
                    >
                      Agendar
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
