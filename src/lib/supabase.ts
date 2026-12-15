import { createClient } from '@supabase/supabase-js';
import type { AdminData, Backend, Collection, Initiative, LogEntry, Metrics, Volunteer } from './types';

// Both values are public by design. supabase/schema.sql decides what they can do.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const configured = Boolean(url && anonKey);
const db = createClient(url || 'https://not-configured.invalid', anonKey || 'not-configured');

const NOT_CONNECTED = 'This site is not connected to its database yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel, then redeploy.';
const SETUP = 'The database is not set up for the admin console yet. Run supabase/schema.sql in the Supabase SQL Editor, then try again.';

// Supabase refuses a second subscription on a channel name that is already open,
// and both the public figures and the console listen at once.
let channels = 0;
const newChannel = (name: string) => db.channel(`${name}-${++channels}`);

/** Turns a Supabase error into something a person can act on. */
function check(error: { message: string; code?: string } | null) {
  if (!error) return;
  if (['PGRST202', 'PGRST204', 'PGRST205', '42P01', '42703'].includes(error.code ?? '')) throw new Error(SETUP);
  if (/fetch|network/i.test(error.message)) throw new Error('Could not reach the database. Check your connection and try again.');
  throw new Error(error.message);
}

function toMetrics(r: Record<string, unknown>): Metrics {
  return {
    currentKg: Number(r.currentKg) || 0,
    targetKg: Number(r.targetKg) || 1,
    volunteersCount: Number(r.volunteersCount) || 0,
    eventsCount: Number(r.eventsCount) || 0,
    communitiesCount: Number(r.communitiesCount) || 0,
    schoolsCount: Number(r.schoolsCount) || 0,
  };
}

async function readAll<T>(table: string, order: string): Promise<T[]> {
  const page = 1000;
  const rows: T[] = [];
  for (let from = 0; ; from += page) {
    const { data, error } = await db
      .from(table)
      .select('*')
      .order(order, { ascending: false })
      .order('id')
      .range(from, from + page - 1);
    check(error);
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < page) return rows;
  }
}

/** Updates and deletes blocked by access rules succeed with no rows, so ask for the row back. */
function checkTouched(rows: unknown[] | null) {
  if (!rows?.length) throw new Error('Nothing was changed. The record may already be gone, or your session has ended.');
}

export const backend: Backend = {
  async getMetrics() {
    if (!configured) throw new Error(NOT_CONNECTED);
    const { data, error } = await db.from('impact_metrics').select('*').eq('id', 'system_metrics').single();
    check(error);
    return toMetrics(data);
  },
  onMetrics(cb) {
    if (!configured) return () => {};
    const channel = newChannel('figures')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'impact_metrics' }, (p) => {
        if (p.new && 'currentKg' in p.new) cb(toMetrics(p.new));
      })
      .subscribe();
    return () => void db.removeChannel(channel);
  },
  async submitVolunteer(f) {
    if (!configured) throw new Error(NOT_CONNECTED);
    const { error } = await db.from('volunteers').insert(f);
    check(error);
  },
  async submitInitiative(f) {
    if (!configured) throw new Error(NOT_CONNECTED);
    const { error } = await db.from('initiatives').insert(f);
    check(error);
  },

  async currentAdmin() {
    const { data } = await db.auth.getSession();
    if (!data.session) return null;
    const { data: ok, error } = await db.rpc('is_admin');
    check(error);
    return ok ? (data.session.user.email ?? 'Admin') : null;
  },
  async signIn(email, password) {
    if (!configured) throw new Error(NOT_CONNECTED);
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(
        /invalid login/i.test(error.message)
          ? 'That email and password do not match an account. Use the email and password you created in Supabase under Authentication > Users. The old passcodes no longer work.'
          : /not confirmed/i.test(error.message)
            ? 'This email is not confirmed yet. In Supabase, delete the user and add it again with Auto Confirm User ticked.'
          : /fetch|network/i.test(error.message)
            ? 'Could not reach the sign-in service. Check your connection and try again.'
            : error.message,
      );
    }
    const { data: ok, error: rpcError } = await db.rpc('is_admin');
    if (rpcError || !ok) await db.auth.signOut();
    check(rpcError);
    if (!ok) throw new Error('Your password is correct, but this account is not an admin yet. Run supabase/make-admin.sql with this email in the Supabase SQL Editor.');
    return email;
  },
  async signOut() {
    await db.auth.signOut();
  },
  async changePassword(password) {
    const { error } = await db.auth.updateUser({ password });
    check(error);
  },

  async loadAdmin(): Promise<AdminData> {
    const logs = async () => {
      const { data, error } = await db.from('logs').select('*').order('createdAt', { ascending: false }).limit(200);
      check(error);
      return (data ?? []) as LogEntry[];
    };
    const [volunteers, initiatives, collections, logRows] = await Promise.all([
      readAll<Volunteer>('volunteers', 'createdAt'),
      readAll<Initiative>('initiatives', 'createdAt'),
      readAll<Collection>('collections', 'collected_on'),
      logs(),
    ]);
    return { volunteers, initiatives, collections: collections.map((c) => ({ ...c, kg: Number(c.kg) })), logs: logRows };
  },
  onAdminChange(cb) {
    const channel = newChannel('admin');
    for (const table of ['volunteers', 'initiatives', 'collections', 'logs']) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, cb);
    }
    channel.subscribe();
    return () => void db.removeChannel(channel);
  },
  async saveMetrics(m) {
    const { data, error } = await db.from('impact_metrics').update(m).eq('id', 'system_metrics').select('id');
    check(error);
    checkTouched(data);
    await db.from('logs').insert({ type: 'figures', description: 'Site figures updated' });
  },
  async addCollection(c) {
    const { error } = await db.from('collections').insert(c);
    check(error);
  },
  async remove(table, id) {
    const { data, error } = await db.from(table).delete().eq('id', id).select('id');
    check(error);
    checkTouched(data);
  },
  async setStatus(table, id, status) {
    const { data, error } = await db.from(table).update({ status }).eq('id', id).select('id');
    check(error);
    checkTouched(data);
  },
};
