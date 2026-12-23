import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { AppNav } from '@/components/AppNav';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireUser();
  if (profile.role === 'professor') redirect('/admin');

  const supabase = await createClient();
  const { count } = await supabase
    .from('announcements')
    .select('id', { count: 'exact', head: true })
    .gt('created_at', profile.notifications_seen_at);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <AppNav name={profile.full_name} unread={count ?? 0} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
