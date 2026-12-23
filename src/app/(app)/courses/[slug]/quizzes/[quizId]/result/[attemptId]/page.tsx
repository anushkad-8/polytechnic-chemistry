import Link from 'next/link';
import { ArrowLeft, Check, X, Award, Sparkles } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { attemptAward, gradeFor } from '@/lib/grading';
import { cn, percent } from '@/lib/utils';
import ScoreRing from '@/components/ScoreRing';
import AiFeedbackButton from '@/components/AiFeedbackButton';
import type { AiFeedback } from '@/lib/types';

export const metadata = { title: 'Quiz result' };

const tierStyle = { gold: 'bg-[#FBF1DC] text-[#8A5A0B]', silver: 'bg-bench-deep text-ink-soft', bronze: 'bg-[#F6E6DA] text-[#8B4A22]' } as const;

export default async function Result({ params }: { params: Promise<{ slug: string; quizId: string; attemptId: string }> }) {
  const { slug, quizId, attemptId } = await params;
  const profile = await requireUser();
  const supabase = await createClient();

  const { data: attempt } = await supabase
    .from('attempts').select('id,score,total,ai_feedback,submitted_at,quizzes(title)')
    .eq('id', attemptId).eq('quiz_id', quizId).eq('user_id', profile.id).not('submitted_at', 'is', null).maybeSingle();
  if (!attempt) notFound();

  const { data } = await supabase
    .from('attempt_answers')
    .select('question_id,selected_index,correct_index,is_correct,questions(text,options,explanation,position)')
    .eq('attempt_id', attemptId);
  const rows = ((data ?? []) as any[]).sort((a, b) => a.questions.position - b.questions.position);

  const pct = percent(attempt.score, attempt.total);
  const grade = gradeFor(pct);
  const award = attemptAward(pct);
  const ai = attempt.ai_feedback as AiFeedback | null;
  const wrongCount = rows.filter((r) => !r.is_correct).length;

  return (
    <div className="space-y-6">
      <Link href={`/courses/${slug}/quizzes`} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" /> All quizzes</Link>

      <section className="panel flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
        <ScoreRing pct={pct} grade={grade.letter} />
        <div className="text-center sm:text-left">
          <p className="text-sm text-ink-soft">{(attempt as any).quizzes?.title}</p>
          <h2 className="text-3xl font-semibold">{grade.label}</h2>
          <p className="mt-1 text-ink-soft">You answered {attempt.score} of {attempt.total} questions correctly.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            {award.tier ? (
              <span className={cn('chip px-3 py-1.5 text-sm', tierStyle[award.tier])}><Award className="h-4 w-4" aria-hidden />{award.title} earned</span>
            ) : (
              <span className="chip bg-bench-deep px-3 py-1.5 text-sm text-ink-soft">Score 60% or more to earn a flask</span>
            )}
            <Link href={`/courses/${slug}/quizzes/${quizId}`} className="btn btn-secondary btn-sm">Try again</Link>
          </div>
        </div>
      </section>

      <section className="panel p-5 sm:p-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="h-5 w-5 text-litmus" aria-hidden />Feedback</h3>
        {ai ? (
          <p className="mt-2 text-[15px]">{ai.overall}</p>
        ) : (
          <div className="mt-2 space-y-3">
            <p className="text-sm text-ink-soft">{wrongCount ? 'Get a short explanation of why the right answer is right and where your choice went wrong.' : 'Get a short note on how you did.'}</p>
            <AiFeedbackButton attemptId={attemptId} slug={slug} quizId={quizId} />
          </div>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold">Review your answers</h3>
        <ol className="space-y-4">
          {rows.map((r, n) => {
            const q = r.questions;
            return (
              <li key={r.question_id} className="panel p-5">
                <div className="flex items-start gap-3">
                  <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white', r.is_correct ? 'bg-good' : 'bg-bad')}>
                    {r.is_correct ? <Check className="h-4 w-4" aria-label="Correct" /> : <X className="h-4 w-4" aria-label="Incorrect" />}
                  </span>
                  <p className="whitespace-pre-line font-medium"><span className="text-ink-soft">{n + 1}. </span>{q.text}</p>
                </div>
                <ul className="mt-3 space-y-1.5 pl-9">
                  {(q.options as string[]).map((o, idx) => {
                    const isCorrect = idx === r.correct_index;
                    const chosen = idx === r.selected_index;
                    return (
                      <li key={idx} className={cn('rounded-md2 border px-3 py-2 text-sm', isCorrect ? 'border-good/40 bg-good-tint' : chosen ? 'border-bad/40 bg-bad-tint' : 'border-transparent text-ink-soft')}>
                        <span className="font-semibold">{String.fromCharCode(65 + idx)}.</span> {o}
                        {isCorrect && <span className="ml-2 text-xs font-semibold text-good">Correct answer</span>}
                        {chosen && !isCorrect && <span className="ml-2 text-xs font-semibold text-bad">Your answer</span>}
                      </li>
                    );
                  })}
                  {r.selected_index == null && <li className="text-sm text-bad">You skipped this question.</li>}
                </ul>
                {(q.explanation || ai?.explanations[r.question_id]) && (
                  <div className="mt-3 space-y-2 pl-9 text-sm">
                    {q.explanation && <p><span className="font-semibold">From your professor: </span>{q.explanation}</p>}
                    {ai?.explanations[r.question_id] && <p className="rounded-md2 bg-litmus-tint px-3 py-2"><span className="font-semibold text-litmus-dark">AI explanation: </span>{ai.explanations[r.question_id]}</p>}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
