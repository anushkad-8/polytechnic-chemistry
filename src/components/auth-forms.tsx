'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { SubmitButton, Message } from '@/components/forms';
import { forgotPassword, login, register, resetPassword } from '@/app/(auth)/actions';

function PasswordField({ name = 'password', label = 'Password', autoComplete, hint }: { name?: string; label?: string; autoComplete: string; hint?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <div className="relative">
        <input id={name} name={name} type={show ? 'text' : 'password'} required minLength={8} autoComplete={autoComplete} className="input pr-11" />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-soft hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ''} />
      {notice && <p className="rounded-md2 bg-warn-tint px-3 py-2 text-sm text-warn">{notice}</p>}
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <PasswordField autoComplete="current-password" />
      <Message state={state} />
      <SubmitButton className="w-full" pendingText="Signing in">Sign in</SubmitButton>
      <p className="text-center text-sm"><Link href="/forgot-password" className="link">Forgot your password?</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, undefined);
  if (state?.success) {
    return (
      <div className="space-y-4">
        <Message state={state} />
        <Link href="/login" className="btn btn-primary w-full">Go to sign in</Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="full_name">Full name</label>
        <input id="full_name" name="full_name" required autoComplete="name" className="input" placeholder="As on your college records" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="enrollment_id">Enrollment ID</label>
          <input id="enrollment_id" name="enrollment_id" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="college_name">College name</label>
          <input id="college_name" name="college_name" required className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <PasswordField autoComplete="new-password" hint="At least 8 characters, with letters and numbers." />
      <Message state={state} />
      <SubmitButton className="w-full" pendingText="Creating account">Create account</SubmitButton>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(forgotPassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <Message state={state} />
      <SubmitButton className="w-full" pendingText="Sending">Send reset link</SubmitButton>
    </form>
  );
}

export function ResetForm() {
  const [state, action] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <PasswordField label="New password" autoComplete="new-password" hint="At least 8 characters, with letters and numbers." />
      <Message state={state} />
      <SubmitButton className="w-full" pendingText="Saving">Save new password</SubmitButton>
    </form>
  );
}
