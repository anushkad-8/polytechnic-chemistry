'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/lib/types';

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') ? s : '/dashboard';
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');
  if (!email || !password) return { error: 'Enter your email and password.' };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      error: /confirm/i.test(error.message)
        ? 'Confirm your email first. Check your inbox for the link we sent.'
        : 'Email or password is incorrect.',
    };
  }
  redirect(safeNext(fd.get('next')));
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const fullName = String(fd.get('full_name') ?? '').trim().replace(/\s+/g, ' ');
  const enrollmentId = String(fd.get('enrollment_id') ?? '').trim();
  const college = String(fd.get('college_name') ?? '').trim().replace(/\s+/g, ' ');
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');

  if (fullName.length < 3 || fullName.length > 80) return { error: 'Enter your full name.' };
  if (!/^[A-Za-z0-9][A-Za-z0-9\-_/ ]{2,29}$/.test(enrollmentId)) return { error: 'Enter a valid enrollment ID (3 to 30 letters or numbers).' };
  if (college.length < 3 || college.length > 120) return { error: 'Enter your college name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email address.' };
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return { error: 'Password needs at least 8 characters, with letters and numbers.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, enrollment_id: enrollmentId, college_name: college },
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard`,
    },
  });
  if (error) return { error: error.message };
  if (data.user && data.user.identities?.length === 0) return { error: 'This email is already registered. Sign in instead.' };
  if (data.session) redirect('/dashboard');
  return { success: 'Account created. Open the confirmation link we emailed you, then sign in.' };
}

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  if (!email) return { error: 'Enter your email address.' };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
  // Same answer whether or not the email exists, so accounts cannot be discovered.
  return { success: 'If that email has an account, a reset link is on its way.' };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get('password') ?? '');
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return { error: 'Password needs at least 8 characters, with letters and numbers.' };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: 'This reset link has expired. Request a new one.' };
  redirect('/dashboard');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}
