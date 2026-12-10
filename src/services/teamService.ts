import { supabase } from '../lib/supabase';
import type { TeamMember } from '../types/database';

export type TeamMemberInput = Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>;

export const teamService = {
  async list(includeUnpublished = false): Promise<TeamMember[]> {
    if (!supabase) return [];
    let query = supabase.from('team_members').select('*').order('display_order').order('full_name');
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []) as TeamMember[];
  },

  async save(input: TeamMemberInput, id?: string): Promise<void> {
    if (!supabase) throw new Error('Supabase não configurado.');
    const result = id
      ? await supabase.from('team_members').update(input).eq('id', id)
      : await supabase.from('team_members').insert(input);
    if (result.error) throw new Error(result.error.message);
  },

  async remove(id: string): Promise<void> {
    if (!supabase) throw new Error('Supabase não configurado.');
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};
