import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ActionButton } from '@/components/forms';
import { Empty } from '@/components/Empty';
import { Initials, PageHeader, SectionTitle } from '@/components/ui';
import { getCourseMeta } from '@/lib/course-meta';
import { cn, formatDate } from '@/lib/utils';
import { decideEnrollment, removeEnrollment } from '../actions';

export const metadata = { title: 'Join requests' };

export default async function Requests() {
  await requireProfessor();
  const supabase = await createClient();
  const { data } = await supabase
    .from('enrollments')
    .select('id,status,requested_at,profiles(full_name,enrollment_id,college_name,email),courses(slug,title,semester)')
    .order('requested_at', { ascending: false });
  const rows = (data ?? []) as any[];
  const pending = rows.filter((r) => r.status === 'pending');
  const decided = rows.filter((r) => r.status !== 'pending');

  return (
    <div className="space-y-10">
      <PageHeader title="Join requests" description="Students who entered a course code. Approve only the students in your class." />

      <section>
        <SectionTitle>Waiting for approval ({pending.length})</SectionTitle>
        {pending.length === 0 ? <Empty title="No pending requests" text="New requests will appear here." /> : (
          <ul className="panel divide-y divide-line">
            {pending.map((r) => {
              const meta = getCourseMeta(r.courses.slug, r.courses.semester, r.courses.title);
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-4 p-4">
                  <Initials name={r.profiles.full_name} className="h-11 w-11" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{r.profiles.full_name}</p>
                    <p className="text-sm text-ink-soft">ID {r.profiles.enrollment_id} · {r.profiles.college_name}</p>
                    <p className="break-all text-sm text-ink-soft">{r.profiles.email}</p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
                      <span className={cn('chip', meta.theme.chip)}>{meta.title}</span>Requested {formatDate(r.requested_at)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <ActionButton variant="primary" action={decideEnrollment.bind(null, r.id, 'approved')}>Approve</ActionButton>
                    <ActionButton variant="danger" action={decideEnrollment.bind(null, r.id, 'rejected')}>Reject</ActionButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <SectionTitle>Already decided</SectionTitle>
        {decided.length === 0 ? <Empty title="Nothing here yet" /> : (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-bench"><tr><th className="table-th">Student</th><th className="table-th">Course</th><th className="table-th">Status</th><th className="table-th"></th></tr></thead>
              <tbody className="divide-y divide-line">
                {decided.map((r) => (
                  <tr key={r.id}>
                    <td className="table-td"><span className="font-medium text-ink">{r.profiles.full_name}</span><br /><span className="text-xs text-ink-soft">{r.profiles.enrollment_id} · {r.profiles.college_name}</span></td>
                    <td className="table-td">{r.courses.title}</td>
                    <td className="table-td"><span className={`chip ${r.status === 'approved' ? 'bg-good-tint text-good' : 'bg-bad-tint text-bad'}`}>{r.status === 'approved' ? 'Approved' : 'Rejected'}</span></td>
                    <td className="table-td text-right">
                      <div className="flex justify-end gap-2">
                        {r.status === 'rejected' && <ActionButton action={decideEnrollment.bind(null, r.id, 'approved')}>Approve</ActionButton>}
                        {r.status === 'approved' && <ActionButton variant="danger" confirm="Remove this student's access to the course?" action={decideEnrollment.bind(null, r.id, 'rejected')}>Remove access</ActionButton>}
                        <ActionButton variant="danger" confirm="Delete this record? The student can request access again." action={removeEnrollment.bind(null, r.id)}>Delete</ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
