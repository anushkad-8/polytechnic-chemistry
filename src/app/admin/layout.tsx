import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { AdminNav } from '@/components/AdminNav';

export const metadata = { title: { default: 'Professor panel', template: '%s | Professor panel' } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfessor();
  const supabase = await createClient();
  const { count } = await supabase.from('enrollments').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminNav name={profile.full_name} pending={count ?? 0} />
      <main className="min-w-0 flex-1 px-4 py-8 lg:px-10"><div className="mx-auto max-w-5xl">{children}</div></main>
    </div>
  );
}
