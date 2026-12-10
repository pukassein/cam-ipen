import { OPERATING_HOURS } from '../config/schedulingRules';
import { createSeedDynamicDatabase, type DynamicDatabaseState } from '../data/seedData';
import type {
  AccountRole,
  Announcement,
  AvailabilityBlock,
  Booking,
  BookingStatus,
  EquipmentStatus,
  EquipmentRef,
  Profile,
} from '../types/database';
import { parseTimeToMinutes } from '../utils/formatters';

const STORAGE_KEY = 'cam_ipen_simple_db_v3';
const ACTIVE_USER_KEY = 'cam_ipen_simple_user_v2';

function loadDatabase(): DynamicDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DynamicDatabaseState;
      if (parsed && parsed.schemaVersion === 2 && Array.isArray(parsed.bookings)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  const seed = createSeedDynamicDatabase();
  saveDatabase(seed);
  return seed;
}

function saveDatabase(db: DynamicDatabaseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage errors
  }
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const camService = {
  async getState(): Promise<DynamicDatabaseState> {
    return loadDatabase();
  },

  async resetDemoData(): Promise<DynamicDatabaseState> {
    const fresh = createSeedDynamicDatabase();
    saveDatabase(fresh);
    return fresh;
  },

  getSavedDemoUserId(): string | null {
    try {
      return localStorage.getItem(ACTIVE_USER_KEY);
    } catch {
      return null;
    }
  },

  setSavedDemoUserId(userId: string | null): void {
    try {
      if (userId) localStorage.setItem(ACTIVE_USER_KEY, userId);
      else localStorage.removeItem(ACTIVE_USER_KEY);
    } catch {
      // ignore
    }
  },

  // --- Profiles / Users ---
  async registerDemoUser(input: {
    full_name: string;
    email: string;
    phone?: string;
    institution: string;
    department?: string;
    academic_category: string;
    supervisor_name?: string;
  }): Promise<Profile> {
    const db = loadDatabase();
    const profile: Profile = {
      id: generateId('user'),
      full_name: input.full_name,
      email: input.email,
      phone: input.phone,
      institution: input.institution,
      department: input.department,
      academic_category: input.academic_category,
      supervisor_name: input.supervisor_name,
      role: 'user',
      is_active: true,
      created_at: new Date().toISOString(),
    };
    db.profiles.push(profile);
    saveDatabase(db);
    return profile;
  },

  async updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile> {
    const db = loadDatabase();
    const idx = db.profiles.findIndex((p) => p.id === userId);
    if (idx === -1) throw new Error('Perfil não encontrado.');
    const updated = { ...db.profiles[idx], ...patch };
    db.profiles[idx] = updated;
    saveDatabase(db);
    return updated;
  },

  async setUserRole(userId: string, role: AccountRole): Promise<void> {
    const db = loadDatabase();
    const idx = db.profiles.findIndex((p) => p.id === userId);
    if (idx === -1) return;
    db.profiles[idx].role = role;
    saveDatabase(db);
  },

  async setUserActive(userId: string, isActive: boolean): Promise<void> {
    const db = loadDatabase();
    const idx = db.profiles.findIndex((p) => p.id === userId);
    if (idx === -1) return;
    db.profiles[idx].is_active = isActive;
    saveDatabase(db);
  },

  // --- Equipment Operational Status ---
  async addEquipment(input: Omit<EquipmentRef, 'id' | 'slug' | 'specifications'>): Promise<EquipmentRef> {
    const db = loadDatabase();
    const baseSlug = input.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'equipamento';
    let slug = baseSlug;
    let suffix = 2;
    while (db.equipment.some((item) => item.slug === slug)) slug = `${baseSlug}-${suffix++}`;

    const equipment: EquipmentRef = {
      ...input,
      id: generateId('eq'),
      slug,
      specifications: [],
    };
    db.equipment.push(equipment);
    db.equipment_status.push({
      equipment_id: equipment.id,
      status: 'Disponível',
      updated_at: new Date().toISOString(),
    });
    saveDatabase(db);
    return equipment;
  },

  async updateEquipmentStatus(
    equipmentId: string,
    status: EquipmentStatus,
    operationalNotice?: string
  ): Promise<void> {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const idx = db.equipment_status.findIndex((s) => s.equipment_id === equipmentId);
    if (idx >= 0) {
      db.equipment_status[idx] = {
        equipment_id: equipmentId,
        status,
        operational_notice: operationalNotice?.trim() || undefined,
        updated_at: now,
      };
    } else {
      db.equipment_status.push({
        equipment_id: equipmentId,
        status,
        operational_notice: operationalNotice?.trim() || undefined,
        updated_at: now,
      });
    }
    saveDatabase(db);
  },

  // --- Availability Blocks ---
  async addAvailabilityBlock(input: {
    equipment_id: string;
    date: string;
    start_time: string;
    end_time: string;
    reason: string;
    created_by: string;
  }): Promise<AvailabilityBlock> {
    const db = loadDatabase();
    const block: AvailabilityBlock = {
      ...input,
      id: generateId('blk'),
      created_at: new Date().toISOString(),
    };
    db.availability_blocks.unshift(block);
    saveDatabase(db);
    return block;
  },

  async removeAvailabilityBlock(blockId: string): Promise<void> {
    const db = loadDatabase();
    db.availability_blocks = db.availability_blocks.filter((b) => b.id !== blockId);
    saveDatabase(db);
  },

  // --- Bookings & Conflict Validation ---
  validateBookingConflicts(
    db: DynamicDatabaseState,
    params: {
      equipment_id: string;
      date: string;
      start_time: string;
      end_time: string;
      ignoreBookingId?: string;
    }
  ): { valid: boolean; reason?: string } {
    const equipStatus = db.equipment_status.find((s) => s.equipment_id === params.equipment_id);
    if (equipStatus && equipStatus.status !== 'Disponível') {
      return {
        valid: false,
        reason: `Equipamento com status "${equipStatus.status}". Novos agendamentos estão suspensos.`,
      };
    }

    const reqStart = parseTimeToMinutes(params.start_time);
    const reqEnd = parseTimeToMinutes(params.end_time);
    if (reqEnd <= reqStart) {
      return { valid: false, reason: 'O horário final deve ser posterior ao inicial.' };
    }

    const [y, m, d] = params.date.split('-').map(Number);
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    if (!OPERATING_HOURS.open_days.includes(dayOfWeek)) {
      return { valid: false, reason: 'A Central atende de segunda a sexta-feira.' };
    }

    if (
      reqStart < parseTimeToMinutes(OPERATING_HOURS.open_time) ||
      reqEnd > parseTimeToMinutes(OPERATING_HOURS.close_time)
    ) {
      return {
        valid: false,
        reason: `Horário fora do expediente (${OPERATING_HOURS.open_time} às ${OPERATING_HOURS.close_time}).`,
      };
    }

    const blocked = db.availability_blocks.find(
      (blk) =>
        blk.date === params.date &&
        (blk.equipment_id === 'all' || blk.equipment_id === params.equipment_id) &&
        reqStart < parseTimeToMinutes(blk.end_time) &&
        reqEnd > parseTimeToMinutes(blk.start_time)
    );
    if (blocked) {
      return {
        valid: false,
        reason: `Horário bloqueado: ${blocked.reason} (${blocked.start_time}–${blocked.end_time}).`,
      };
    }

    const conflict = db.bookings.find(
      (b) =>
        b.id !== params.ignoreBookingId &&
        b.equipment_id === params.equipment_id &&
        b.date === params.date &&
        (b.status === 'Pendente' || b.status === 'Confirmado') &&
        reqStart < parseTimeToMinutes(b.end_time) &&
        reqEnd > parseTimeToMinutes(b.start_time)
    );
    if (conflict) {
      return {
        valid: false,
        reason: `Já existe uma reserva ativa (${conflict.start_time}–${conflict.end_time}) para esta data.`,
      };
    }

    return { valid: true };
  },

  async createBooking(input: {
    equipment_id: string;
    user_id: string;
    requester_name: string;
    requester_institution: string;
    date: string;
    start_time: string;
    end_time: string;
    project_or_objective: string;
    supervisor_name?: string;
    sample_info: string;
    observations?: string;
    status?: BookingStatus;
  }): Promise<Booking> {
    const db = loadDatabase();
    const check = this.validateBookingConflicts(db, {
      equipment_id: input.equipment_id,
      date: input.date,
      start_time: input.start_time,
      end_time: input.end_time,
    });
    if (!check.valid) throw new Error(check.reason || 'Conflito de horário.');

    const now = new Date().toISOString();
    const codeNumber = String(db.bookings.length + 105).padStart(4, '0');
    const booking: Booking = {
      id: generateId('bk'),
      booking_code: `CAM-2026-${codeNumber}`,
      equipment_id: input.equipment_id,
      user_id: input.user_id,
      requester_name: input.requester_name,
      requester_institution: input.requester_institution,
      date: input.date,
      start_time: input.start_time,
      end_time: input.end_time,
      duration_minutes: parseTimeToMinutes(input.end_time) - parseTimeToMinutes(input.start_time),
      project_or_objective: input.project_or_objective,
      supervisor_name: input.supervisor_name,
      sample_info: input.sample_info,
      observations: input.observations,
      status: input.status || 'Pendente',
      created_at: now,
      updated_at: now,
    };
    db.bookings.unshift(booking);
    saveDatabase(db);
    return booking;
  },

  async updateBooking(
    bookingId: string,
    patch: {
      status?: BookingStatus;
      admin_notes?: string;
      date?: string;
      start_time?: string;
      end_time?: string;
    }
  ): Promise<void> {
    const db = loadDatabase();
    const idx = db.bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) throw new Error('Agendamento não encontrado.');
    const target = db.bookings[idx];

    const nextDate = patch.date || target.date;
    const nextStart = patch.start_time || target.start_time;
    const nextEnd = patch.end_time || target.end_time;

    if (patch.date || patch.start_time || patch.end_time) {
      const check = this.validateBookingConflicts(db, {
        equipment_id: target.equipment_id,
        date: nextDate,
        start_time: nextStart,
        end_time: nextEnd,
        ignoreBookingId: bookingId,
      });
      if (!check.valid) throw new Error(check.reason || 'Conflito ao reagendar.');
    }

    db.bookings[idx] = {
      ...target,
      date: nextDate,
      start_time: nextStart,
      end_time: nextEnd,
      duration_minutes: parseTimeToMinutes(nextEnd) - parseTimeToMinutes(nextStart),
      status: patch.status ?? target.status,
      admin_notes: patch.admin_notes !== undefined ? patch.admin_notes : target.admin_notes,
      updated_at: new Date().toISOString(),
    };
    saveDatabase(db);
  },

  // --- Announcements ---
  async saveAnnouncement(
    item: Omit<Announcement, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<void> {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const idx = item.id ? db.announcements.findIndex((a) => a.id === item.id) : -1;
    if (idx >= 0) {
      db.announcements[idx] = { ...db.announcements[idx], ...item, updated_at: now };
    } else {
      db.announcements.unshift({
        ...item,
        id: generateId('ann'),
        created_at: now,
        updated_at: now,
      });
    }
    saveDatabase(db);
  },

  async deleteAnnouncement(id: string): Promise<void> {
    const db = loadDatabase();
    db.announcements = db.announcements.filter((a) => a.id !== id);
    saveDatabase(db);
  },
};
