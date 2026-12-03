import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '../lib/database.types';
import { getSupabaseClient } from '../lib/supabase';

export interface DemoSignupInput {
  name: string;
  schoolOrInstitute: string;
  city: string;
  phone: string;
  source?: string;
}

export interface ApiResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function validateDemoSignup(raw: DemoSignupInput): ApiResult<DemoSignupInput> {
  const name = raw.name.trim();
  const schoolOrInstitute = raw.schoolOrInstitute.trim();
  const city = raw.city.trim();
  const phone = raw.phone.trim();

  if (!name) return { ok: false, error: 'Please enter your name.' };
  if (!schoolOrInstitute) return { ok: false, error: 'Please enter your school or institute.' };
  if (!city) return { ok: false, error: 'Please enter your city.' };
  if (phone.replace(/\D/g, '').length < 6) {
    return { ok: false, error: 'Please enter a valid phone or WhatsApp number.' };
  }

  return {
    ok: true,
    data: {
      name,
      schoolOrInstitute,
      city,
      phone,
      source: raw.source || 'homepage'
    }
  };
}

export async function submitDemoSignup(
  raw: DemoSignupInput,
  client: SupabaseClient<Database> | null = getSupabaseClient()
): Promise<ApiResult> {
  const validated = validateDemoSignup(raw);
  if (!validated.ok || !validated.data) {
    return { ok: false, error: validated.error };
  }
  if (!client) {
    return { ok: false, error: 'Database connection is not configured.' };
  }

  const { name, schoolOrInstitute, city, phone, source } = validated.data;
  const { error } = await client.from('demo_signups').insert({
    name,
    school_or_institute: schoolOrInstitute,
    city,
    phone,
    source
  });

  if (error) {
    return { ok: false, error: 'Could not submit right now. Please try again or reach us on WhatsApp.' };
  }

  return { ok: true };
}

export async function trackGuideDownload(
  assetName: string,
  page = 'homepage',
  client: SupabaseClient<Database> | null = getSupabaseClient()
): Promise<void> {
  if (!client || !assetName.trim()) return;
  try {
    await client.from('guide_downloads').insert({
      asset_name: assetName.trim(),
      page
    });
  } catch {
    // Non-blocking analytics call; ignore network failures
  }
}

export async function fetchSiteContent(
  key: string,
  client: SupabaseClient<Database> | null = getSupabaseClient()
): Promise<Json | null> {
  if (!client || !key.trim()) return null;
  try {
    const { data, error } = await client
      .from('site_content')
      .select('value')
      .eq('key', key.trim())
      .maybeSingle();
    if (error || !data) return null;
    return data.value;
  } catch {
    return null;
  }
}
