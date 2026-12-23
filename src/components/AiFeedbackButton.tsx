'use client';

import { useState, useTransition } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { generateAiFeedback } from '@/app/(app)/ai-actions';

export default function AiFeedbackButton({ attemptId, slug, quizId }: { attemptId: string; slug: string; quizId: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <button
        className="btn btn-accent"
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            const res = await generateAiFeedback(attemptId, slug, quizId);
            if (res?.error) setError(res.error);
          });
        }}
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {pending ? 'Writing your feedback' : 'Get AI feedback'}
      </button>
      {error && <p role="alert" className="mt-3 rounded-md2 bg-bad-tint px-3 py-2 text-sm text-bad">{error}</p>}
    </div>
  );
}
