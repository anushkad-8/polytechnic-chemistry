import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';

export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  return (data as Profile) ?? null;
});

export async function requireUser() {
  const p = await getProfile();
  if (!p) redirect('/login');
  return p;
}

export async function requireProfessor() {
  const p = await requireUser();
  if (p.role !== 'professor') redirect('/dashboard');
  return p;
}
