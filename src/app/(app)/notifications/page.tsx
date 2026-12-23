import Link from 'next/link';
import { CalendarClock, Megaphone } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatDate, formatDateTime, cn } from '@/lib/utils';
import MarkSeen from '@/components/MarkSeen';
import type { Announcement } from '@/lib/types';

export const metadata = { title: 'Notifications' };

type Item = { key: string; kind: 'announcement' | 'deadline' | 'assignment'; title: string; body?: string; when: string; due?: string | null; href?: string; isNew: boolean };

export default async function Notifications() {
  const profile = await requireUser();
  const supabase = await createClient();
  const seen = new Date(profile.notifications_seen_at).getTime();

  const [{ data: ann }, { data: asg }, { data: subs }, { data: courses }] = await Promise.all([
    supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(50),
    supabase.from('assignments').select('id,title,due_at,course_id').not('due_at', 'is', null),
    supabase.from('submissions').select('assignment_id').eq('user_id', profile.id),
    supabase.from('courses').select('id,slug'),
  ]);

  const slug = new Map((courses ?? []).map((c: any) => [c.id, c.slug]));
  const submitted = new Set((subs ?? []).map((s: any) => s.assignment_id));
  const now = Date.now();

  const items: Item[] = [
    ...((ann ?? []) as Announcement[]).map((a) => ({
      key: `a-${a.id}`, kind: a.kind, title: a.title, body: a.body, when: a.created_at, due: a.due_at,
      isNew: new Date(a.created_at).getTime() > seen,
    })),
    ...((asg ?? []) as any[])
      .filter((a) => !submitted.has(a.id) && new Date(a.due_at).getTime() > now - 3 * 86400000)
      .map((a) => ({
        key: `s-${a.id}`, kind: 'assignment' as const, title: `Assignment: ${a.title}`, when: a.due_at, due: a.due_at,
        href: `/courses/${slug.get(a.course_id)}/assignments/${a.id}`, isNew: false,
      })),
  ].sort((x, y) => new Date(y.when).getTime() - new Date(x.when).getTime());

  return (
    <div className="max-w-3xl">
      <MarkSeen enabled={items.some((i) => i.isNew)} />
      <h1 className="text-3xl font-semibold">Notifications</h1>
      <p className="mb-6 mt-1 text-ink-soft">Announcements and deadlines from your professor.</p>
      {items.length === 0 ? (
        <p className="panel p-6 text-ink-soft">Nothing here yet. New announcements will appear here.</p>
      ) : (
        <ul className="panel divide-y divide-line">
          {items.map((i) => {
            const overdue = i.due && new Date(i.due).getTime() < now;
            const Icon = i.kind === 'announcement' ? Megaphone : CalendarClock;
            return (
              <li key={i.key} className={cn('flex gap-4 p-4 sm:p-5', i.isNew && 'bg-litmus-tint/50')}>
                <span className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full', i.kind === 'announcement' ? 'bg-litmus-tint text-litmus' : 'bg-warn-tint text-warn')}>
                  <Icon className="h-4.5 w-4.5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{i.href ? <Link href={i.href} className="hover:underline">{i.title}</Link> : i.title}</p>
                    {i.isNew && <span className="chip bg-litmus text-white">New</span>}
                  </div>
                  {i.body && <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{i.body}</p>}
                  <p className="mt-1.5 text-xs text-ink-faint">
                    {i.kind === 'announcement' ? `Posted ${formatDate(i.when)}` : null}
                    {i.due && <span className={cn(i.kind !== 'announcement' ? '' : 'ml-2', overdue ? 'text-bad' : 'text-warn')}>{overdue ? 'Was due' : 'Due'} {formatDateTime(i.due)}</span>}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
