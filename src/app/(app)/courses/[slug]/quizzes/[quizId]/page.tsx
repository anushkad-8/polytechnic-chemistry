import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCourse } from '@/lib/course-data';
import QuizRunner from '@/components/QuizRunner';

export default async function TakeQuiz({ params }: { params: Promise<{ slug: string; quizId: string }> }) {
  const { slug, quizId } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();

  const { data: quiz } = await supabase.from('quizzes').select('*').eq('id', quizId).eq('course_id', course.id).eq('is_published', true).maybeSingle();
  if (!quiz) notFound();
  // Only id, text and options are selected. The answer key lives in a table students cannot read.
  const { data: qs } = await supabase.from('questions').select('id,text,options,position').eq('quiz_id', quizId).order('position');
  if (!qs?.length) notFound();

  return (
    <div className="space-y-4">
      <Link href={`/courses/${slug}/quizzes`} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" /> All quizzes</Link>
      <QuizRunner slug={slug} quizId={quizId} title={quiz.title} description={quiz.description} timeLimit={quiz.time_limit_minutes}
        questions={qs.map((q: any) => ({ id: q.id, text: q.text, options: q.options as string[] }))} />
    </div>
  );
}
