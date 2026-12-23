import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { ResetForm } from '@/components/auth-forms';

export const metadata = { title: 'Choose a new password' };

export default async function ResetPage() {
  if (!(await getProfile())) redirect('/login?error=link');
  return (
    <>
      <h1 className="text-3xl font-semibold">Choose a new password</h1>
      <p className="mb-6 mt-1 text-ink-soft">You will be signed in once it is saved.</p>
      <ResetForm />
    </>
  );
}
