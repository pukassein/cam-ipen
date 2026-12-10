import React from 'react';
import ipenLogo from '../../assets/images/logo-ipen.png';
import cnenLogo from '../../assets/images/logo-cnen.png';

interface LogoSlotProps {
  label: string;
  sublabel: string;
  imageUrl?: string;
  compact?: boolean;
}

export const InstitutionalLogoSlot: React.FC<LogoSlotProps> = ({
  label,
  sublabel,
  imageUrl,
  compact = false,
}) => {
  const officialLogos: Record<string, string> = {
    IPEN: ipenLogo,
    CNEN: cnenLogo,
  };
  const resolvedImageUrl = imageUrl || officialLogos[label.toUpperCase()];

  if (resolvedImageUrl) {
    return (
      <div className="inline-flex items-center justify-center bg-white">
        <img
          src={resolvedImageUrl}
          alt={`Logotipo oficial ${label}`}
          className={`${compact ? 'h-10 w-12' : 'h-14 w-16'} object-contain`}
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-col justify-center border border-dashed border-slate-300 bg-slate-50/80 ${
        compact ? 'px-2.5 py-1' : 'px-3.5 py-2'
      }`}
      title={`Espaço reservado para o logotipo oficial: ${label}`}
    >
      <span className="font-display text-xs font-semibold tracking-tight text-slate-800 whitespace-nowrap">
        {label}
      </span>
      <span className="text-[10px] text-slate-500 whitespace-nowrap">{sublabel}</span>
    </div>
  );
};
