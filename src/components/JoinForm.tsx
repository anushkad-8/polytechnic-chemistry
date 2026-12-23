'use client';

import { useActionState } from 'react';
import { KeyRound } from 'lucide-react';
import { joinCourse } from '@/app/(app)/actions';
import { Message, SubmitButton } from '@/components/forms';

export default function JoinForm({ compact }: { compact?: boolean }) {
  const [state, action] = useActionState(joinCourse, undefined);
  return (
    <form action={action} className="space-y-3">
      <div className={compact ? 'flex flex-col gap-2 sm:flex-row' : 'flex flex-col gap-2 sm:flex-row'}>
        <div className="relative flex-1">
          <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input name="code" required autoComplete="off" autoCapitalize="characters" placeholder="Course code" aria-label="Course code" className="input pl-10 uppercase placeholder:normal-case" />
        </div>
        <SubmitButton pendingText="Checking">Request access</SubmitButton>
      </div>
      <Message state={state} />
    </form>
  );
}
