'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Timer } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

type Q = { id: string; text: string; options: string[] };

export default function QuizRunner({ slug, quizId, title, description, timeLimit, questions }: {
  slug: string; quizId: string; title: string; description: string; timeLimit: number | null; questions: Q[];
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<'intro' | 'running' | 'submitting'>('intro');
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [i, setI] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submitted = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  async function start() {
    setBusy(true);
    setError(null);
    const { data, error } = await createClient().rpc('start_attempt', { p_quiz_id: quizId });
    setBusy(false);
    if (error || !data) return setError('Could not start the quiz. Check your connection and try again.');
    setAttemptId(data.attempt_id);
    setSecondsLeft(data.seconds_left);
    setPhase('running');
  }

  const submit = useCallback(async () => {
    if (submitted.current || !attemptId) return;
    submitted.current = true;
    setPhase('submitting');
    const { data, error } = await createClient().rpc('submit_attempt', { p_attempt_id: attemptId, p_answers: answersRef.current });
    if (error || !data) {
      submitted.current = false;
      setPhase('running');
      return setError('Could not submit. Check your connection and press Submit again. Your answers are still here.');
    }
    router.push(`/courses/${slug}/quizzes/${quizId}/result/${data.attempt_id}`);
  }, [attemptId, quizId, router, slug]);

  useEffect(() => {
    if (phase !== 'running' || secondsLeft === null) return;
    if (secondsLeft <= 0) { void submit(); return; }
    const t = setTimeout(() => setSecondsLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => clearTimeout(t);
  }, [phase, secondsLeft, submit]);

  if (phase === 'intro') {
    return (
      <div className="panel mx-auto max-w-xl p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">{title}</h2>
        {description && <p className="mt-2 text-ink-soft">{description}</p>}
        <ul className="mt-5 space-y-1.5 text-sm text-ink-soft">
          <li>{questions.length} multiple-choice questions</li>
          <li>{timeLimit ? `${timeLimit} minutes. The quiz submits itself when time runs out.` : 'No time limit.'}</li>
          <li>You will see your grade and an explanation for each question at the end.</li>
        </ul>
        {error && <p role="alert" className="mt-4 rounded-md2 bg-bad-tint px-3 py-2 text-sm text-bad">{error}</p>}
        <button onClick={start} disabled={busy} className="btn btn-primary mt-6">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Start quiz</button>
      </div>
    );
  }

  const q = questions[i];
  const answered = Object.keys(answers).length;
  const mm = secondsLeft === null ? null : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-ink-soft">Question {i + 1} of {questions.length} · {answered} answered</p>
        {mm && <p className={cn('flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold tabular-nums', (secondsLeft ?? 0) < 60 ? 'bg-bad-tint text-bad' : 'bg-bench-deep')}><Timer className="h-4 w-4" aria-hidden />{mm}</p>}
      </div>

      <div className="panel p-5 sm:p-7">
        <h2 className="whitespace-pre-line font-sans text-lg font-semibold leading-snug">{q.text}</h2>
        <div role="radiogroup" aria-label="Options" className="mt-5 space-y-2.5">
          {q.options.map((opt, idx) => {
            const on = answers[q.id] === idx;
            return (
              <button
                key={idx}
                role="radio"
                aria-checked={on}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                className={cn('flex w-full items-start gap-3 rounded-md2 border px-4 py-3 text-left text-[15px] transition-colors', on ? 'border-litmus bg-litmus-tint' : 'border-line bg-white hover:border-ink/40')}
              >
                <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold', on ? 'border-litmus bg-litmus text-white' : 'border-line text-ink-soft')}>{String.fromCharCode(65 + idx)}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Question navigator">
        {questions.map((qq, n) => (
          <button key={qq.id} onClick={() => setI(n)} aria-label={`Go to question ${n + 1}`} aria-current={n === i}
            className={cn('h-8 w-8 rounded-md text-xs font-semibold tabular-nums', n === i ? 'bg-ink text-white' : answers[qq.id] !== undefined ? 'bg-litmus-tint text-litmus-dark' : 'border border-line bg-white text-ink-soft')}>
            {n + 1}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 rounded-md2 bg-bad-tint px-3 py-2 text-sm text-bad">{error}</p>}

      <div className="mt-6 flex items-center justify-between">
        <button className="btn btn-secondary" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0 || phase === 'submitting'}>Previous</button>
        {i < questions.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setI((n) => n + 1)}>Next</button>
        ) : (
          <button
            className="btn btn-accent"
            disabled={phase === 'submitting'}
            onClick={() => {
              const left = questions.length - answered;
              if (left > 0 && !window.confirm(`${left} question${left > 1 ? 's are' : ' is'} unanswered. Submit anyway?`)) return;
              void submit();
            }}
          >
            {phase === 'submitting' && <Loader2 className="h-4 w-4 animate-spin" />}Submit quiz
          </button>
        )}
      </div>
    </div>
  );
}
