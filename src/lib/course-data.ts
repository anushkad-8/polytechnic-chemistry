import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { Course, Unit } from '@/lib/types';

export const getCourse = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase.from('courses').select('*').eq('slug', slug).maybeSingle();
  return data as Course | null;
});

export async function getUnits(courseId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from('units').select('*').eq('course_id', courseId).order('number');
  return (data ?? []) as Unit[];
}
