import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { RegisterForm } from '@/components/auth-forms';

export const metadata = { title: 'Create account' };

export default async function RegisterPage() {
  if (await getProfile()) redirect('/dashboard');
  return (
    <>
      <h1 className="text-3xl font-semibold">Create your account</h1>
      <p className="mb-6 mt-1 text-ink-soft">After signing up, enter your course code to ask for access.</p>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-ink-soft">
        Already registered? <Link href="/login" className="link">Sign in</Link>
      </p>
    </>
  );
}
