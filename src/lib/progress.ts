import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { percent } from '@/lib/utils';

export type Section = { done: number; total: number };
export type CourseProgress = {
  notes: Section;
  videos: Section;
  assignments: Section;
  quizzes: Section;
  percent: number;
};

const none = Promise.resolve({ data: [] as any[] });

export async function getCourseProgress(supabase: SupabaseClient, userId: string, courseId: string): Promise<CourseProgress> {
  const [res, asg, qz] = await Promise.all([
    supabase.from('resources').select('id,kind').eq('course_id', courseId),
    supabase.from('assignments').select('id').eq('course_id', courseId),
    supabase.from('quizzes').select('id').eq('course_id', courseId).eq('is_published', true),
  ]);
  const resources = (res.data ?? []) as { id: string; kind: string }[];
  const asgIds = ((asg.data ?? []) as { id: string }[]).map((a) => a.id);
  const qzIds = ((qz.data ?? []) as { id: string }[]).map((q) => q.id);

  const [rp, sub, att] = await Promise.all([
    resources.length
      ? supabase.from('resource_progress').select('resource_id').eq('user_id', userId).in('resource_id', resources.map((r) => r.id))
      : none,
    asgIds.length ? supabase.from('submissions').select('assignment_id').eq('user_id', userId).in('assignment_id', asgIds) : none,
    qzIds.length
      ? supabase.from('attempts').select('quiz_id').eq('user_id', userId).not('submitted_at', 'is', null).in('quiz_id', qzIds)
      : none,
  ]);

  const doneRes = new Set(((rp.data ?? []) as { resource_id: string }[]).map((r) => r.resource_id));
  const notes = resources.filter((r) => r.kind === 'note');
  const videos = resources.filter((r) => r.kind === 'video');
  const doneQuizzes = new Set(((att.data ?? []) as { quiz_id: string }[]).map((a) => a.quiz_id));

  const result = {
    notes: { done: notes.filter((r) => doneRes.has(r.id)).length, total: notes.length },
    videos: { done: videos.filter((r) => doneRes.has(r.id)).length, total: videos.length },
    assignments: { done: (sub.data ?? []).length, total: asgIds.length },
    quizzes: { done: doneQuizzes.size, total: qzIds.length },
  };
  const done = result.notes.done + result.videos.done + result.assignments.done + result.quizzes.done;
  const total = result.notes.total + result.videos.total + result.assignments.total + result.quizzes.total;
  return { ...result, percent: percent(done, total) };
}

/** Same as getCourseProgress, but cached per request so a layout and its page can both use it without repeating queries. */
export const courseProgress = cache(async (userId: string, courseId: string) => {
  const supabase = await createClient();
  return getCourseProgress(supabase, userId, courseId);
});
