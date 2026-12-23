import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ActionButton, ActionForm } from '@/components/forms';
import { Empty } from '@/components/Empty';
import { formatDate, formatDateTime } from '@/lib/utils';
import { createAnnouncement, deleteAnnouncement } from '../actions';

export const metadata = { title: 'Announcements' };

export default async function AnnouncementsPage() {
  await requireProfessor();
  const supabase = await createClient();
  const [{ data: courses }, { data }] = await Promise.all([
    supabase.from('courses').select('id,title').order('semester'),
    supabase.from('announcements').select('*, courses(title)').order('created_at', { ascending: false }).limit(50),
  ]);
  const list = (data ?? []) as any[];
  return (
    <div className="space-y-8">
      <div><h1 className="text-3xl font-semibold">Announcements</h1><p className="mt-1 text-ink-soft">Students see these in their Notifications tab, with a badge for new ones.</p></div>
      <section className="panel p-5">
        <ActionForm action={createAnnouncement} submitLabel="Post" pendingText="Posting">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">For</label>
              <select name="course" className="input" defaultValue="all"><option value="all">All my students</option>{(courses ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.title} only</option>)}</select>
            </div>
            <div><label className="label">Type</label>
              <select name="kind" className="input" defaultValue="announcement"><option value="announcement">Announcement</option><option value="deadline">Important deadline</option></select>
            </div>
          </div>
          <div><label className="label">Title</label><input name="title" required className="input" /></div>
          <div><label className="label">Message (optional)</label><textarea name="body" rows={3} className="input" /></div>
          <div><label className="label">Deadline date and time (only for deadlines, India time)</label><input name="due_at" type="datetime-local" className="input sm:max-w-xs" /></div>
        </ActionForm>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Posted</h2>
        {!list.length ? <Empty title="Nothing posted yet" /> : (
          <ul className="panel divide-y divide-line">
            {list.map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-medium">{a.title}</p>
                  {a.body && <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{a.body}</p>}
                  <p className="mt-1 text-xs text-ink-faint">{a.courses?.title ?? 'All courses'} · {formatDate(a.created_at)}{a.due_at ? ` · deadline ${formatDateTime(a.due_at)}` : ''}</p>
                </div>
                <ActionButton variant="danger" confirm="Delete this post?" action={deleteAnnouncement.bind(null, a.id)}>Delete</ActionButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
