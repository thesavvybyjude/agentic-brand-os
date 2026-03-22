// ══════════════════════════════════════════════════════
// Supabase Client — Brand Automation System
// ══════════════════════════════════════════════════════
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { ContentStatus } from '../types/index.js';

let supabaseAdmin: SupabaseClient | null = null;
let supabasePublic: SupabaseClient | null = null;

// Service role client (full DB access — agents use this)
export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdmin) {
    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
    }
    supabaseAdmin = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });
  }
  return supabaseAdmin;
}

// Anon client (dashboard RLS-aware access)
export function getSupabasePublic(): SupabaseClient {
  if (!supabasePublic) {
    const url = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set');
    }
    supabasePublic = createClient(url, anonKey);
  }
  return supabasePublic;
}

// ── Common Query Helpers ─────────────────────────────────────────

export async function updateContentStatus(
  contentItemId: string,
  status: ContentStatus,
  extra?: Record<string, unknown>,
): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from('content_items')
    .update({ status, ...extra, updated_at: new Date().toISOString() })
    .eq('id', contentItemId);

  if (error) throw new Error(`Failed to update content status: ${error.message}`);
}

export async function getKnowledgeEntry<T = unknown>(
  namespace: string,
  key: string,
): Promise<T | null> {
  const { data, error } = await getSupabaseAdmin()
    .from('knowledge_base')
    .select('value')
    .eq('namespace', namespace)
    .eq('key', key)
    .single();

  if (error) return null;
  return data.value as T;
}

export async function getContentItem(id: string) {
  const { data, error } = await getSupabaseAdmin()
    .from('content_items')
    .select('*, assets(*)')
    .eq('id', id)
    .single();

  if (error) throw new Error(`Content item not found: ${error.message}`);
  return data;
}

export async function insertAgentLog(
  agent: string,
  level: 'debug' | 'info' | 'warn' | 'error',
  message: string,
  context?: Record<string, unknown>,
): Promise<void> {
  await getSupabaseAdmin().from('agent_logs').insert({
    agent,
    level,
    message,
    context: context ?? {},
    created_at: new Date().toISOString(),
  });
}

export async function getPendingHITLItems() {
  const { data, error } = await getSupabaseAdmin()
    .from('content_items')
    .select('*, assets(*)')
    .eq('status', 'hitl_pending')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getEngagementQueue() {
  const { data, error } = await getSupabaseAdmin()
    .from('engagement_queue')
    .select('*')
    .eq('hitl_status', 'pending_review')
    .order('received_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}
