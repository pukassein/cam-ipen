export type AccountRole = 'user' | 'admin';

export type EquipmentStatus =
  | 'Disponível'
  | 'Em manutenção'
  | 'Temporariamente indisponível'
  | 'Em instalação';

export type BookingStatus =
  | 'Pendente'
  | 'Confirmado'
  | 'Concluído'
  | 'Rejeitado'
  | 'Cancelado';

export type AnnouncementStatus = 'draft' | 'published';

export interface TeamMember {
  id: string;
  full_name: string;
  role_title: string;
  biography: string;
  email?: string;
  image_url?: string;
  lattes_url?: string;
  linkedin_url?: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

// 1. profiles
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  institution: string;
  department?: string;
  academic_category: string; // e.g. Pesquisador, Docente / Orientador, Doutorando, Mestrando, Técnico
  supervisor_name?: string;
  role: AccountRole;
  is_active: boolean;
  created_at: string;
}

// 2. equipment (minimal stable reference table for DB relationships)
export interface EquipmentRef {
  id: string;
  slug: string;
  name: string;
  technique_code: string;
  technique_name: string;
  manufacturer: string;
  model: string;
  responsible_name: string;
  short_description: string;
  scientific_description?: string;
  specifications: { label: string; value: string }[];
  applications?: string[];
  sample_preparation?: string;
  usage_rules?: string;
  location_room?: string;
  image_url?: string;
  schematic_type?: 'drx_xe' | 'ldir' | 'mev' | 'met' | 'xps';
}

// 3. equipment_status
export interface EquipmentOperationalStatus {
  equipment_id: string;
  status: EquipmentStatus;
  operational_notice?: string;
  updated_at: string;
}

// 4. availability_blocks
export interface AvailabilityBlock {
  id: string;
  equipment_id: string; // 'all' for whole facility or specific equipment_id
  date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_time: string; // HH:mm
  reason: string;
  created_by: string;
  created_at: string;
}

// 5. bookings
export interface Booking {
  id: string;
  booking_code: string;
  equipment_id: string;
  user_id: string;
  requester_name: string;
  requester_institution: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_time: string; // HH:mm
  duration_minutes: number;
  project_or_objective: string;
  supervisor_name?: string;
  sample_info: string;
  observations?: string;
  status: BookingStatus;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

// 6. announcements
export interface Announcement {
  id: string;
  title: string;
  message: string;
  publication_date: string; // YYYY-MM-DD
  status: AnnouncementStatus;
  created_at: string;
  updated_at: string;
}

export interface DynamicDatabaseState {
  schemaVersion: number;
  profiles: Profile[];
  equipment: EquipmentRef[];
  equipment_status: EquipmentOperationalStatus[];
  availability_blocks: AvailabilityBlock[];
  bookings: Booking[];
  announcements: Announcement[];
}
