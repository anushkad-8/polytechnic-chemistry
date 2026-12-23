import Link from 'next/link';
import { ForgotForm } from '@/components/auth-forms';

export const metadata = { title: 'Reset password' };

export default function ForgotPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Reset your password</h1>
      <p className="mb-6 mt-1 text-ink-soft">Enter your email and we will send you a link.</p>
      <ForgotForm />
      <p className="mt-6 text-center text-sm"><Link href="/login" className="link">Back to sign in</Link></p>
    </>
  );
}
