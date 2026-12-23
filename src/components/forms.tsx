'use client';

import { useActionState, useEffect, useRef, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FormState } from '@/lib/types';

export function SubmitButton({ children, className, pendingText }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn('btn btn-primary', className)}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {pending ? pendingText ?? 'Please wait' : children}
    </button>
  );
}

export function Message({ state }: { state: FormState }) {
  if (!state?.error && !state?.success) return null;
  const bad = !!state.error;
  return (
    <p role={bad ? 'alert' : 'status'} className={cn('rounded-md2 px-3 py-2 text-sm', bad ? 'bg-bad-tint text-bad' : 'bg-good-tint text-good')}>
      {state.error ?? state.success}
    </p>
  );
}

/** A form wired to a server action that returns { error } or { success }. */
export function ActionForm({
  action, children, submitLabel, pendingText, className, resetOnSuccess = true, buttonClassName,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  pendingText?: string;
  className?: string;
  resetOnSuccess?: boolean;
  buttonClassName?: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.success && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={cn('space-y-4', className)}>
      {children}
      <Message state={state} />
      <SubmitButton pendingText={pendingText} className={buttonClassName}>{submitLabel}</SubmitButton>
    </form>
  );
}

/** A button that runs a server action (approve, delete, toggle) with an optional confirmation. */
export function ActionButton({
  action, children, variant = 'secondary', confirm, className,
}: {
  action: () => Promise<FormState | void>;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'accent';
  confirm?: string;
  className?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={cn('btn btn-sm', `btn-${variant}`, className)}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const res = await action();
          if (res && 'error' in res && res.error) window.alert(res.error);
        });
      }}
    >
      {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
