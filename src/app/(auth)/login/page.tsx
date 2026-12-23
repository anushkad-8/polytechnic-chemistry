import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { LoginForm } from '@/components/auth-forms';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const profile = await getProfile();
  if (profile) redirect(profile.role === 'professor' ? '/admin' : '/dashboard');
  const notice = sp.error === 'link' ? 'That link has expired or was already used. Sign in, or request a new link.' : undefined;
  return (
    <>
      <h1 className="text-3xl font-semibold">Sign in</h1>
      <p className="mb-6 mt-1 text-ink-soft">Welcome back. Pick up where you left off.</p>
      <LoginForm next={sp.next} notice={notice} />
      <p className="mt-6 text-center text-sm text-ink-soft">
        New here? <Link href="/register" className="link">Create an account</Link>
      </p>
    </>
  );
}
