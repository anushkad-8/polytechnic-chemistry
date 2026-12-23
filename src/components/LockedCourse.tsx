import Link from 'next/link';
import { Clock, Lock } from 'lucide-react';
import JoinForm from '@/components/JoinForm';
import type { Course } from '@/lib/types';

export default function LockedCourse({ course, status }: { course: Course; status: string | null }) {
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-bench-deep text-ink-soft">
        {status === 'pending' ? <Clock className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
      </span>
      <h1 className="mt-5 text-3xl font-semibold">{course.title}</h1>
      {status === 'pending' ? (
        <p className="mt-2 text-ink-soft">Your request has been sent. You can open this course as soon as your professor approves it.</p>
      ) : (
        <>
          <p className="mb-6 mt-2 text-ink-soft">
            {status === 'rejected' ? 'Your last request was declined. If you think this is a mistake, speak to your professor, then request access again.' : 'This course is locked. Enter the code your professor gave you to request access.'}
          </p>
          <div className="panel p-5 text-left"><JoinForm /></div>
        </>
      )}
      <Link href="/dashboard" className="link mt-6 inline-block text-sm">Back to my courses</Link>
    </div>
  );
}
