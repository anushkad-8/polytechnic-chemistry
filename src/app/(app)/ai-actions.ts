'use server';

import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { requestFeedback } from '@/lib/ai';
import type { FormState } from '@/lib/types';

export async function generateAiFeedback(attemptId: string, slug: string, quizId: string): Promise<FormState> {
  const profile = await requireUser();
  const supabase = await createClient();

  const { data: attempt } = await supabase
    .from('attempts')
    .select('id,score,total,ai_feedback,quizzes(title)')
    .eq('id', attemptId).eq('user_id', profile.id).not('submitted_at', 'is', null).maybeSingle();
  if (!attempt) return { error: 'Result not found.' };
  if (attempt.ai_feedback) return { success: 'Feedback is ready.' };

  const { data: rows } = await supabase
    .from('attempt_answers')
    .select('question_id,selected_index,correct_index,is_correct,questions(text,options,explanation,position)')
    .eq('attempt_id', attemptId);

  const wrong = ((rows ?? []) as any[])
    .filter((r) => !r.is_correct)
    .sort((a, b) => a.questions.position - b.questions.position)
    .map((r) => ({
      id: r.question_id as string,
      question: r.questions.text as string,
      options: r.questions.options as string[],
      chosen: r.selected_index == null ? null : (r.questions.options[r.selected_index] as string),
      correct: r.questions.options[r.correct_index] as string,
      teacher_note: (r.questions.explanation as string) || '',
    }));

  try {
    const feedback = wrong.length
      ? await requestFeedback({ quizTitle: (attempt as any).quizzes?.title ?? 'Quiz', score: attempt.score, total: attempt.total, wrong })
      : { overall: 'Every answer was correct. Excellent work. Try the next quiz or revisit older units to keep them fresh.', explanations: {} };
    const { error } = await supabase.rpc('save_ai_feedback', { p_attempt_id: attemptId, p_feedback: feedback });
    if (error) return { error: 'Could not save the feedback. Try again.' };
  } catch (e) {
    return { error: e instanceof Error && e.message.length < 120 ? e.message : 'Could not generate feedback right now. Try again later.' };
  }
  revalidatePath(`/courses/${slug}/quizzes/${quizId}/result/${attemptId}`);
  return { success: 'Feedback is ready.' };
}
