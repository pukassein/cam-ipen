import React, { useState } from 'react';
import type { StaticEquipmentInfo } from '../../data/staticContent';

interface EquipmentVisualProps {
  equipment: StaticEquipmentInfo;
  className?: string;
}

export const EquipmentVisual: React.FC<EquipmentVisualProps> = ({ equipment, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (equipment.image_url && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={equipment.image_url}
          alt={`${equipment.name} — ${equipment.technique_name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-slate-900 text-slate-200 p-6 ${className}`}
      role="img"
      aria-label={`Diagrama técnico de ${equipment.name}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.25) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {equipment.schematic_type === 'ldir' ? (
        <svg viewBox="0 0 240 140" className="relative z-10 h-28 w-auto text-cyan-400" fill="none">
          <rect x="20" y="32" width="44" height="32" stroke="currentColor" strokeWidth="1.5" />
          <text x="42" y="51" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
            QCL IR
          </text>
          <path d="M64 48 H115 L145 78 H195" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="130" cy="63" r="14" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="112" y="92" width="48" height="16" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="136" y1="63" x2="136" y2="92" stroke="#38bdf8" strokeWidth="1.4" />
          <rect x="195" y="64" width="28" height="28" stroke="currentColor" strokeWidth="1.5" />
          <text x="209" y="81" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
            MCT
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 240 140" className="relative z-10 h-28 w-auto text-sky-400" fill="none">
          <circle cx="120" cy="72" r="46" stroke="#475569" strokeWidth="1.2" strokeDasharray="4 3" />
          <circle cx="120" cy="72" r="28" stroke="currentColor" strokeWidth="1.5" />
          <rect x="106" y="68" width="28" height="8" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.2" />
          <line x1="42" y1="42" x2="108" y2="70" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="132" y1="70" x2="198" y2="42" stroke="#22d3ee" strokeWidth="1.5" />
          <rect x="26" y="30" width="26" height="18" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="188" y="30" width="26" height="18" stroke="#94a3b8" strokeWidth="1.2" />
          <text x="39" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="7" fontFamily="monospace">
            Raio X
          </text>
          <text x="201" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="7" fontFamily="monospace">
            2θ
          </text>
        </svg>
      )}

      <div className="relative z-10 mt-2 text-center">
        <p className="font-mono text-[11px] text-slate-300">{equipment.name}</p>
        <p className="text-[11px] text-slate-400">Fotografia institucional pendente</p>
      </div>
    </div>
  );
};
