export interface TechniqueSchedulingRule {
  technique_code: string;
  technique_label: string;
  session_duration_minutes: number;
  monthly_limit_per_supervisor: number;
  weekly_limit_per_user: number;
}

export const OPERATING_HOURS = {
  open_days: [1, 2, 3, 4, 5], // Segunda a sexta-feira
  open_time: '08:00',
  close_time: '17:00',
  summary: 'Segunda a sexta-feira, das 08:00 às 17:00',
};

export const TECHNIQUE_SCHEDULING_RULES: Record<string, TechniqueSchedulingRule> = {
  MEV: {
    technique_code: 'MEV',
    technique_label: 'Microscopia Eletrônica de Varredura',
    session_duration_minutes: 120,
    monthly_limit_per_supervisor: 8,
    weekly_limit_per_user: 4,
  },
  DRX: {
    technique_code: 'DRX',
    technique_label: 'Difração de Raios X',
    session_duration_minutes: 240,
    monthly_limit_per_supervisor: 2,
    weekly_limit_per_user: 2,
  },
  MET: {
    technique_code: 'MET',
    technique_label: 'Microscopia Eletrônica de Transmissão',
    session_duration_minutes: 180,
    monthly_limit_per_supervisor: 4,
    weekly_limit_per_user: 2,
  },
  XPS: {
    technique_code: 'XPS',
    technique_label: 'Espectroscopia de Fotoelétrons Excitados por Raios X',
    session_duration_minutes: 240,
    monthly_limit_per_supervisor: 2,
    weekly_limit_per_user: 1,
  },
  LDIR: {
    technique_code: 'LDIR',
    technique_label: 'Imagem Química por Infravermelho',
    session_duration_minutes: 120,
    monthly_limit_per_supervisor: 4,
    weekly_limit_per_user: 2,
  },
};

export function getRuleForTechnique(techniqueCode: string): TechniqueSchedulingRule {
  return (
    TECHNIQUE_SCHEDULING_RULES[techniqueCode] || {
      technique_code: techniqueCode,
      technique_label: techniqueCode,
      session_duration_minutes: 120,
      monthly_limit_per_supervisor: 4,
      weekly_limit_per_user: 2,
    }
  );
}
