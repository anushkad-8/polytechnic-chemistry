'use server';

import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/lib/types';

export async function joinCourse(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const code = String(fd.get('code') ?? '').trim();
  if (code.length < 3 || code.length > 40) return { error: 'Enter the course code your professor gave you.' };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('request_enrollment', { p_code: code });
  if (error) return { error: 'Something went wrong. Please try again.' };
  revalidatePath('/dashboard');
  revalidatePath('/courses', 'layout');
  return data.ok ? { success: data.message } : { error: data.message };
}

export async function setResourceDone(resourceId: string, slug: string, done: boolean) {
  const profile = await requireUser();
  const supabase = await createClient();
  if (done) {
    await supabase.from('resource_progress').upsert({ user_id: profile.id, resource_id: resourceId }, { onConflict: 'user_id,resource_id' });
  } else {
    await supabase.from('resource_progress').delete().eq('user_id', profile.id).eq('resource_id', resourceId);
  }
  revalidatePath(`/courses/${slug}`, 'layout');
  revalidatePath('/dashboard');
}

export async function markNotificationsSeen() {
  const supabase = await createClient();
  await supabase.rpc('mark_notifications_seen');
  revalidatePath('/', 'layout');
}
