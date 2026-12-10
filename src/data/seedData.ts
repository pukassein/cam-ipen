import type {
  Announcement,
  AvailabilityBlock,
  Booking,
  EquipmentOperationalStatus,
  EquipmentRef,
  Profile,
} from '../types/database';
import { toISODate } from '../utils/formatters';
import { STATIC_EQUIPMENT } from './staticContent';

export interface DynamicDatabaseState {
  schemaVersion: number;
  profiles: Profile[];
  equipment: EquipmentRef[];
  equipment_status: EquipmentOperationalStatus[];
  availability_blocks: AvailabilityBlock[];
  bookings: Booking[];
  announcements: Announcement[];
}

function addDays(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function createSeedDynamicDatabase(): DynamicDatabaseState {
  const now = new Date();
  const todayISO = toISODate(now);
  const nowStamp = now.toISOString();

  const profiles: Profile[] = [
    {
      id: 'user-demo',
      full_name: 'Ana Paula Ferreira (Usuário Demo)',
      email: 'usuario.demo@ipen.br',
      phone: '(11) 0000-0001',
      institution: 'IPEN/CNEN',
      department: 'CECTM',
      academic_category: 'Pesquisador / Pós-graduação',
      supervisor_name: 'Prof. Roberto Mendes (Demo)',
      role: 'user',
      is_active: true,
      created_at: nowStamp,
    },
    {
      id: 'user-demo-2',
      full_name: 'Carlos Eduardo Lima (Externo Demo)',
      email: 'externo.demo@usp.br',
      phone: '(11) 0000-0002',
      institution: 'USP',
      department: 'PMT-EPUSP',
      academic_category: 'Doutorando',
      supervisor_name: 'Prof. Roberto Mendes (Demo)',
      role: 'user',
      is_active: true,
      created_at: nowStamp,
    },
    {
      id: 'admin-demo',
      full_name: 'Coordenação CAM-IPEN (Admin Demo)',
      email: 'admin.demo@ipen.br',
      phone: '(11) 2810-1660',
      institution: 'IPEN/CNEN',
      department: 'CAM',
      academic_category: 'Administração / Equipe Técnica',
      role: 'admin',
      is_active: true,
      created_at: nowStamp,
    },
  ];

  const equipment: EquipmentRef[] = STATIC_EQUIPMENT.map((eq) => ({ ...eq }));

  const equipment_status: EquipmentOperationalStatus[] = [
    { equipment_id: 'eq-mev-jeol', status: 'Disponível', updated_at: nowStamp },
    { equipment_id: 'eq-mev-thermo', status: 'Disponível', updated_at: nowStamp },
    { equipment_id: 'eq-drx-smartlab', status: 'Disponível', updated_at: nowStamp },
    {
      equipment_id: 'eq-drx-xe',
      status: 'Em instalação',
      operational_notice: 'Especificações técnicas e agenda em confirmação.',
      updated_at: nowStamp,
    },
    {
      equipment_id: 'eq-met',
      status: 'Em manutenção',
      operational_notice: 'Manutenção técnica em andamento.',
      updated_at: nowStamp,
    },
    {
      equipment_id: 'eq-xps',
      status: 'Em instalação',
      operational_notice: 'Instrumento em etapa de instalação.',
      updated_at: nowStamp,
    },
    {
      equipment_id: 'eq-ldir',
      status: 'Temporariamente indisponível',
      operational_notice: 'Disponibilidade temporariamente suspensa.',
      updated_at: nowStamp,
    },
  ];

  const availability_blocks: AvailabilityBlock[] = [
    {
      id: 'blk-1',
      equipment_id: 'eq-mev-jeol',
      date: addDays(now, 4),
      start_time: '14:00',
      end_time: '17:00',
      reason: 'Calibração periódica de coluna e detector EDS (Demo)',
      created_by: 'Coordenação CAM-IPEN (Admin Demo)',
      created_at: nowStamp,
    },
  ];

  const bookings: Booking[] = [
    {
      id: 'bk-101',
      booking_code: 'CAM-2026-0101',
      equipment_id: 'eq-mev-jeol',
      user_id: 'user-demo',
      requester_name: 'Ana Paula Ferreira (Usuário Demo)',
      requester_institution: 'IPEN/CNEN · CECTM',
      date: todayISO,
      start_time: '08:00',
      end_time: '10:00',
      duration_minutes: 120,
      project_or_objective: 'Caracterização morfológica e microanálise EDS de ligas refratárias.',
      supervisor_name: 'Prof. Roberto Mendes (Demo)',
      sample_info: '4 amostras metálicas polidas em stubs de 12 mm.',
      status: 'Confirmado',
      created_at: addDays(now, -4) + 'T10:00:00Z',
      updated_at: nowStamp,
    },
    {
      id: 'bk-102',
      booking_code: 'CAM-2026-0102',
      equipment_id: 'eq-drx-smartlab',
      user_id: 'user-demo-2',
      requester_name: 'Carlos Eduardo Lima (Externo Demo)',
      requester_institution: 'USP · PMT-EPUSP',
      date: todayISO,
      start_time: '13:00',
      end_time: '17:00',
      duration_minutes: 240,
      project_or_objective: 'Identificação de fases e refinamento de Rietveld em pós cerâmicos.',
      supervisor_name: 'Prof. Roberto Mendes (Demo)',
      sample_info: '2 amostras em pó cerâmico calcinado.',
      status: 'Confirmado',
      created_at: addDays(now, -3) + 'T14:00:00Z',
      updated_at: nowStamp,
    },
    {
      id: 'bk-103',
      booking_code: 'CAM-2026-0103',
      equipment_id: 'eq-mev-thermo',
      user_id: 'user-demo',
      requester_name: 'Ana Paula Ferreira (Usuário Demo)',
      requester_institution: 'IPEN/CNEN · CECTM',
      date: addDays(now, 1),
      start_time: '10:00',
      end_time: '12:00',
      duration_minutes: 120,
      project_or_objective: 'Avaliação granulométrica e mapeamento elementar rápido.',
      supervisor_name: 'Prof. Roberto Mendes (Demo)',
      sample_info: '3 amostras em pó sobre fita de carbono.',
      status: 'Pendente',
      created_at: nowStamp,
      updated_at: nowStamp,
    },
    {
      id: 'bk-104',
      booking_code: 'CAM-2026-0104',
      equipment_id: 'eq-drx-smartlab',
      user_id: 'user-demo',
      requester_name: 'Ana Paula Ferreira (Usuário Demo)',
      requester_institution: 'IPEN/CNEN · CECTM',
      date: addDays(now, 2),
      start_time: '08:00',
      end_time: '12:00',
      duration_minutes: 240,
      project_or_objective: 'Verificação de fases pós-tratamento térmico.',
      supervisor_name: 'Prof. Roberto Mendes (Demo)',
      sample_info: '3 pastilhas cerâmicas sinterizadas.',
      status: 'Pendente',
      created_at: nowStamp,
      updated_at: nowStamp,
    },
    {
      id: 'bk-098',
      booking_code: 'CAM-2026-0098',
      equipment_id: 'eq-mev-jeol',
      user_id: 'user-demo',
      requester_name: 'Ana Paula Ferreira (Usuário Demo)',
      requester_institution: 'IPEN/CNEN · CECTM',
      date: addDays(now, -7),
      start_time: '10:00',
      end_time: '12:00',
      duration_minutes: 120,
      project_or_objective: 'Inspeção superficial de amostras revestidas.',
      supervisor_name: 'Prof. Roberto Mendes (Demo)',
      sample_info: '2 seções transversais embutidas.',
      status: 'Concluído',
      created_at: addDays(now, -12) + 'T09:00:00Z',
      updated_at: addDays(now, -7) + 'T12:10:00Z',
    },
  ];

  const announcements: Announcement[] = [
    {
      id: 'ann-1',
      title: 'Modernização do sistema de agendamentos da CAM-IPEN (Protótipo)',
      message:
        'A Central de Análises Multiusuário disponibiliza este ambiente de demonstração para consulta ao catálogo de instrumentos e solicitação de análises.',
      publication_date: todayISO,
      status: 'published',
      created_at: nowStamp,
      updated_at: nowStamp,
    },
    {
      id: 'ann-2',
      title: 'Limites de agendamento para MEV e DRX',
      message:
        'Consulte as normas de utilização antes de submeter novas solicitações: sessões de 2 horas para MEV e 4 horas para DRX, sujeitas à avaliação técnica.',
      publication_date: addDays(now, -2),
      status: 'published',
      created_at: nowStamp,
      updated_at: nowStamp,
    },
  ];

  return {
    schemaVersion: 2,
    profiles,
    equipment,
    equipment_status,
    availability_blocks,
    bookings,
    announcements,
  };
}
