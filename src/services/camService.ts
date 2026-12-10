import { OPERATING_HOURS } from '../config/schedulingRules';
import { supabase } from '../lib/supabase';
import type { AccountRole, Announcement, AvailabilityBlock, Booking, BookingStatus, DynamicDatabaseState, EquipmentStatus, EquipmentRef, Profile } from '../types/database';
import { parseTimeToMinutes } from '../utils/formatters';

function client() {
  if (!supabase) throw new Error('Supabase não está configurado neste ambiente.');
  return supabase;
}

function throwIfError(error: { message: string; code?: string } | null) {
  if (!error) return;
  if (error.code === '23P01') throw new Error('Este horário acabou de ser ocupado. Escolha outro período.');
  throw new Error(error.message);
}

function normalizeBlock(block: Record<string, unknown>): AvailabilityBlock {
  return { ...(block as unknown as AvailabilityBlock), equipment_id: (block.equipment_id as string | null) || 'all' };
}

function calendarSlotToBooking(slot: Record<string, unknown>): Booking {
  return {
    id: String(slot.id), booking_code: '', equipment_id: String(slot.equipment_id), user_id: '',
    requester_name: '', requester_institution: '', date: String(slot.date),
    start_time: String(slot.start_time), end_time: String(slot.end_time),
    duration_minutes: parseTimeToMinutes(String(slot.end_time)) - parseTimeToMinutes(String(slot.start_time)),
    project_or_objective: '', sample_info: '', status: slot.status as BookingStatus, created_at: '', updated_at: '',
  };
}

export const camService = {
  async getState(): Promise<DynamicDatabaseState> {
    const db = client();
    const { data: sessionData } = await db.auth.getSession();
    const isAuthenticated = Boolean(sessionData.session);
    const [profiles, equipment, equipmentStatus, blocks, bookings, slots, announcements] = await Promise.all([
      isAuthenticated
        ? db.from('profiles').select('*').order('created_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      db.from('equipment').select('*').order('name'),
      db.from('equipment_status').select('*'),
      db.from('availability_blocks').select('*').order('date').order('start_time'),
      isAuthenticated
        ? db.from('bookings').select('*').order('created_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      db.rpc('get_booking_slots'),
      db.from('announcements').select('*').order('publication_date', { ascending: false }),
    ]);
    [profiles.error, equipment.error, equipmentStatus.error, blocks.error, bookings.error, slots.error, announcements.error]
      .forEach(throwIfError);

    const visibleBookings = (bookings.data || []) as Booking[];
    const visibleIds = new Set(visibleBookings.map((booking) => booking.id));
    const privateSlots = ((slots.data || []) as Record<string, unknown>[])
      .filter((slot) => !visibleIds.has(String(slot.id))).map(calendarSlotToBooking);
    return {
      schemaVersion: 3,
      profiles: (profiles.data || []) as Profile[],
      equipment: (equipment.data || []) as EquipmentRef[],
      equipment_status: equipmentStatus.data || [],
      availability_blocks: (blocks.data || []).map(normalizeBlock),
      bookings: [...visibleBookings, ...privateSlots],
      announcements: (announcements.data || []) as Announcement[],
    };
  },

  async updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile> {
    const { id: _id, role: _role, is_active: _active, email: _email, created_at: _created, ...safePatch } = patch;
    const { data, error } = await client().from('profiles').update(safePatch).eq('id', userId).select().single();
    throwIfError(error);
    return data as Profile;
  },

  async setUserRole(userId: string, role: AccountRole): Promise<void> {
    const { error } = await client().from('profiles').update({ role }).eq('id', userId);
    throwIfError(error);
  },

  async setUserActive(userId: string, isActive: boolean): Promise<void> {
    const { error } = await client().from('profiles').update({ is_active: isActive }).eq('id', userId);
    throwIfError(error);
  },

  async addEquipment(input: Omit<EquipmentRef, 'id' | 'slug' | 'specifications'>): Promise<EquipmentRef> {
    const baseSlug = input.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'equipamento';
    let slug = baseSlug;
    let suffix = 2;
    while (true) {
      const result = await client().from('equipment').select('id').eq('slug', slug).maybeSingle();
      throwIfError(result.error);
      if (!result.data) break;
      slug = `${baseSlug}-${suffix++}`;
    }
    const item = { ...input, id: `eq-${crypto.randomUUID()}`, slug, specifications: [] };
    const { data, error } = await client().from('equipment').insert(item).select().single();
    throwIfError(error);
    const statusResult = await client().from('equipment_status').insert({ equipment_id: item.id, status: 'Disponível' });
    throwIfError(statusResult.error);
    return data as EquipmentRef;
  },

  async updateEquipmentStatus(equipmentId: string, status: EquipmentStatus, operationalNotice?: string): Promise<void> {
    const { error } = await client().from('equipment_status').upsert({
      equipment_id: equipmentId, status, operational_notice: operationalNotice?.trim() || null,
      updated_at: new Date().toISOString(),
    });
    throwIfError(error);
  },

  async addAvailabilityBlock(input: { equipment_id: string; date: string; start_time: string; end_time: string; reason: string; created_by: string }): Promise<AvailabilityBlock> {
    const { data: authData } = await client().auth.getUser();
    if (!authData.user) throw new Error('Faça login novamente para registrar o bloqueio.');
    const { data, error } = await client().from('availability_blocks').insert({
      equipment_id: input.equipment_id === 'all' ? null : input.equipment_id,
      date: input.date, start_time: input.start_time, end_time: input.end_time,
      reason: input.reason, created_by: authData.user.id,
    }).select().single();
    throwIfError(error);
    return normalizeBlock(data);
  },

  async removeAvailabilityBlock(blockId: string): Promise<void> {
    const { error } = await client().from('availability_blocks').delete().eq('id', blockId);
    throwIfError(error);
  },

  validateBookingConflicts(db: DynamicDatabaseState, params: { equipment_id: string; date: string; start_time: string; end_time: string; ignoreBookingId?: string }): { valid: boolean; reason?: string } {
    const equipmentStatus = db.equipment_status.find((item) => item.equipment_id === params.equipment_id);
    if (equipmentStatus && equipmentStatus.status !== 'Disponível') {
      return { valid: false, reason: `Equipamento com status "${equipmentStatus.status}". Novos agendamentos estão suspensos.` };
    }
    const start = parseTimeToMinutes(params.start_time);
    const end = parseTimeToMinutes(params.end_time);
    if (end <= start) return { valid: false, reason: 'O horário final deve ser posterior ao inicial.' };
    const [year, month, day] = params.date.split('-').map(Number);
    if (!OPERATING_HOURS.open_days.includes(new Date(year, month - 1, day).getDay())) return { valid: false, reason: 'A Central atende de segunda a sexta-feira.' };
    if (start < parseTimeToMinutes(OPERATING_HOURS.open_time) || end > parseTimeToMinutes(OPERATING_HOURS.close_time)) {
      return { valid: false, reason: `Horário fora do expediente (${OPERATING_HOURS.open_time} às ${OPERATING_HOURS.close_time}).` };
    }
    const blocked = db.availability_blocks.find((item) => item.date === params.date &&
      (item.equipment_id === 'all' || item.equipment_id === params.equipment_id) &&
      start < parseTimeToMinutes(item.end_time) && end > parseTimeToMinutes(item.start_time));
    if (blocked) return { valid: false, reason: `Horário bloqueado: ${blocked.reason} (${blocked.start_time}–${blocked.end_time}).` };
    const conflict = db.bookings.find((item) => item.id !== params.ignoreBookingId && item.equipment_id === params.equipment_id &&
      item.date === params.date && (item.status === 'Pendente' || item.status === 'Confirmado') &&
      start < parseTimeToMinutes(item.end_time) && end > parseTimeToMinutes(item.start_time));
    if (conflict) return { valid: false, reason: `Já existe uma reserva ativa (${conflict.start_time}–${conflict.end_time}) para esta data.` };
    return { valid: true };
  },

  async createBooking(input: { equipment_id: string; user_id: string; requester_name: string; requester_institution: string; date: string; start_time: string; end_time: string; project_or_objective: string; supervisor_name?: string; sample_info: string; observations?: string; status?: BookingStatus }): Promise<Booking> {
    const state = await this.getState();
    const validation = this.validateBookingConflicts(state, input);
    if (!validation.valid) throw new Error(validation.reason || 'Conflito de horário.');
    const { data, error } = await client().from('bookings').insert({
      ...input, supervisor_name: input.supervisor_name || null,
      observations: input.observations || null, status: input.status || 'Pendente',
    }).select().single();
    throwIfError(error);
    return data as Booking;
  },

  async updateBooking(bookingId: string, patch: { status?: BookingStatus; admin_notes?: string; date?: string; start_time?: string; end_time?: string }): Promise<void> {
    if (patch.date || patch.start_time || patch.end_time) {
      const state = await this.getState();
      const current = state.bookings.find((booking) => booking.id === bookingId);
      if (!current) throw new Error('Agendamento não encontrado.');
      const validation = this.validateBookingConflicts(state, {
        equipment_id: current.equipment_id,
        date: patch.date || current.date,
        start_time: patch.start_time || current.start_time,
        end_time: patch.end_time || current.end_time,
        ignoreBookingId: bookingId,
      });
      if (!validation.valid) throw new Error(validation.reason || 'Conflito ao reagendar.');
    }
    const { error } = await client().from('bookings').update(patch).eq('id', bookingId);
    throwIfError(error);
  },

  async saveAnnouncement(item: Omit<Announcement, 'id' | 'created_at' | 'updated_at'> & { id?: string }): Promise<void> {
    const { id, ...values } = item;
    const result = id ? await client().from('announcements').update(values).eq('id', id) : await client().from('announcements').insert(values);
    throwIfError(result.error);
  },

  async deleteAnnouncement(id: string): Promise<void> {
    const { error } = await client().from('announcements').delete().eq('id', id);
    throwIfError(error);
  },
};
