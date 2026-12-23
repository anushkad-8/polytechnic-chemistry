'use server';

import { revalidatePath } from 'next/cache';
import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { istToIso, youtubeId } from '@/lib/utils';
import type { FormState } from '@/lib/types';

async function ctx() {
  await requireProfessor();
  return createClient();
}
const refresh = () => revalidatePath('/admin', 'layout');
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const orNull = (v: string) => (v ? v : null);

// ---------- Join requests ----------
export async function decideEnrollment(id: string, status: 'approved' | 'rejected'): Promise<FormState> {
  const supabase = await ctx();
  const { error } = await supabase.from('enrollments').update({ status, decided_at: new Date().toISOString() }).eq('id', id);
  if (error) return { error: 'Could not update this request.' };
  refresh();
}

export async function removeEnrollment(id: string): Promise<FormState> {
  const supabase = await ctx();
  const { error } = await supabase.from('enrollments').delete().eq('id', id);
  if (error) return { error: 'Could not remove this student.' };
  refresh();
}

// ---------- Course setup ----------
export async function updateCourseCode(courseId: string, _: FormState, fd: FormData): Promise<FormState> {
  const supabase = await ctx();
  const code = str(fd, 'code').toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{3,29}$/.test(code)) return { error: 'Use 4 to 30 letters, numbers or hyphens.' };
  const { error } = await supabase.from('course_codes').upsert({ course_id: courseId, code }, { onConflict: 'course_id' });
  if (error) return { error: error.code === '23505' ? 'That code is already used by the other course.' : 'Could not save the code.' };
  refresh();
  return { success: 'Course code updated. Share the new code with students.' };
}

export async function addUnit(courseId: string, _: FormState, fd: FormData): Promise<FormState> {
  const supabase = await ctx();
  const number = parseInt(str(fd, 'number'), 10);
  const title = str(fd, 'title');
  if (!Number.isInteger(number) || number < 1 || number > 50 || !title) return { error: 'Enter a unit number and a title.' };
  const { error } = await supabase.from('units').insert({ course_id: courseId, number, title });
  if (error) return { error: error.code === '23505' ? `Unit ${number} already exists.` : 'Could not add the unit.' };
  refresh();
  return { success: 'Unit added.' };
}

export async function deleteUnit(id: string): Promise<FormState | void> {
  const supabase = await ctx();
  await supabase.from('units').delete().eq('id', id); // material in it moves to "Other material"
  refresh();
}

// ---------- Notes and videos ----------
export async function addNote(input: { courseId: string; unitId: string; title: string; description: string; path: string }): Promise<FormState> {
  const supabase = await ctx();
  if (!input.title.trim() || !input.path.startsWith(`${input.courseId}/`)) return { error: 'Add a title and a file.' };
  const { error } = await supabase.from('resources').insert({
    course_id: input.courseId, unit_id: orNull(input.unitId), kind: 'note',
    title: input.title.trim(), description: input.description.trim(), storage_path: input.path,
  });
  if (error) return { error: 'Could not save the note.' };
  refresh();
  return { success: 'Note published.' };
}

export async function addVideo(courseId: string, _: FormState, fd: FormData): Promise<FormState> {
  const supabase = await ctx();
  const url = str(fd, 'url');
  const title = str(fd, 'title');
  if (!title) return { error: 'Add a title.' };
  const id = youtubeId(url);
  if (!id) return { error: 'That does not look like a YouTube link.' };
  const { error } = await supabase.from('resources').insert({
    course_id: courseId, unit_id: orNull(str(fd, 'unit')), kind: 'video', title,
    description: str(fd, 'description'), url: `https://www.youtube.com/watch?v=${id}`,
  });
  if (error) return { error: 'Could not save the video.' };
  refresh();
  return { success: 'Video added.' };
}

export async function deleteResource(id: string): Promise<FormState | void> {
  const supabase = await ctx();
  const { data } = await supabase.from('resources').select('storage_path').eq('id', id).maybeSingle();
  if (data?.storage_path) await supabase.storage.from('course-files').remove([data.storage_path]);
  await supabase.from('resources').delete().eq('id', id);
  refresh();
}

// ---------- Assignments ----------
export async function createAssignment(input: {
  courseId: string; unitId: string; title: string; instructions: string; dueAt: string; maxMarks: number; filePath: string | null;
}): Promise<FormState> {
  const supabase = await ctx();
  if (!input.title.trim()) return { error: 'Add a title.' };
  if (!Number.isInteger(input.maxMarks) || input.maxMarks < 1 || input.maxMarks > 1000) return { error: 'Maximum marks must be a whole number.' };
  const { error } = await supabase.from('assignments').insert({
    course_id: input.courseId, unit_id: orNull(input.unitId), title: input.title.trim(), instructions: input.instructions.trim(),
    due_at: istToIso(input.dueAt), max_marks: input.maxMarks, file_path: input.filePath,
  });
  if (error) return { error: 'Could not create the assignment.' };
  refresh();
  return { success: 'Assignment published.' };
}

export async function deleteAssignment(id: string): Promise<FormState | void> {
  const supabase = await ctx();
  const { data } = await supabase.from('assignments').select('file_path').eq('id', id).maybeSingle();
  if (data?.file_path) await supabase.storage.from('course-files').remove([data.file_path]);
  await supabase.from('assignments').delete().eq('id', id);
  refresh();
}

export async function gradeSubmission(submissionId: string, maxMarks: number, _: FormState, fd: FormData): Promise<FormState> {
  const supabase = await ctx();
  const marks = Number(str(fd, 'marks'));
  if (str(fd, 'marks') === '' || isNaN(marks) || marks < 0 || marks > maxMarks) return { error: `Marks must be between 0 and ${maxMarks}.` };
  const { error } = await supabase.from('submissions').update({ marks, feedback: str(fd, 'feedback') || null, graded_at: new Date().toISOString() }).eq('id', submissionId);
  if (error) return { error: 'Could not save the grade.' };
  refresh();
  return { success: 'Grade saved.' };
}

// ---------- Quizzes ----------
export type QuizInput = {
  courseId: string; unitId: string; title: string; description: string; timeLimit: string; publish: boolean;
  questions: { text: string; options: string[]; correct: number; explanation: string }[];
};

export async function createQuiz(input: QuizInput): Promise<FormState> {
  const supabase = await ctx();
  if (!input.title.trim()) return { error: 'Give the quiz a title.' };
  const limit = input.timeLimit ? parseInt(input.timeLimit, 10) : null;
  if (limit !== null && (!Number.isInteger(limit) || limit < 1 || limit > 300)) return { error: 'Time limit must be between 1 and 300 minutes.' };
  if (!input.questions.length) return { error: 'Add at least one question.' };

  const prepared: { text: string; options: string[]; correct: number; explanation: string }[] = [];
  for (const [n, q] of input.questions.entries()) {
    const opts = q.options.map((o, idx) => ({ o: o.trim(), idx })).filter((x) => x.o);
    const correct = opts.findIndex((x) => x.idx === q.correct);
    if (!q.text.trim()) return { error: `Question ${n + 1} has no text.` };
    if (opts.length < 2) return { error: `Question ${n + 1} needs at least two options.` };
    if (correct < 0) return { error: `Question ${n + 1}: mark which option is correct.` };
    prepared.push({ text: q.text.trim(), options: opts.map((x) => x.o), correct, explanation: q.explanation.trim() });
  }

  const { data: quiz, error } = await supabase.from('quizzes').insert({
    course_id: input.courseId, unit_id: orNull(input.unitId), title: input.title.trim(), description: input.description.trim(),
    time_limit_minutes: limit, is_published: input.publish,
  }).select('id').single();
  if (error || !quiz) return { error: 'Could not create the quiz.' };

  const { data: qs, error: qErr } = await supabase.from('questions')
    .insert(prepared.map((q, i) => ({ quiz_id: quiz.id, position: i + 1, text: q.text, options: q.options, explanation: q.explanation })))
    .select('id,position');
  if (qErr || !qs) {
    await supabase.from('quizzes').delete().eq('id', quiz.id);
    return { error: 'Could not save the questions.' };
  }
  const keys = qs.map((q: any) => ({ question_id: q.id, correct_index: prepared[q.position - 1].correct }));
  const { error: kErr } = await supabase.from('question_keys').insert(keys);
  if (kErr) {
    await supabase.from('quizzes').delete().eq('id', quiz.id);
    return { error: 'Could not save the answer key.' };
  }
  refresh();
  return { success: input.publish ? 'Quiz published. Students can take it now.' : 'Quiz saved as a draft.' };
}

export async function toggleQuiz(id: string, publish: boolean): Promise<FormState | void> {
  const supabase = await ctx();
  await supabase.from('quizzes').update({ is_published: publish }).eq('id', id);
  refresh();
}

export async function deleteQuiz(id: string): Promise<FormState | void> {
  const supabase = await ctx();
  await supabase.from('quizzes').delete().eq('id', id);
  refresh();
}

// ---------- Announcements ----------
export async function createAnnouncement(_: FormState, fd: FormData): Promise<FormState> {
  const supabase = await ctx();
  const title = str(fd, 'title');
  if (!title) return { error: 'Add a title.' };
  const course = str(fd, 'course');
  const kind = str(fd, 'kind') === 'deadline' ? 'deadline' : 'announcement';
  const due = istToIso(str(fd, 'due_at'));
  if (kind === 'deadline' && !due) return { error: 'Choose the deadline date and time.' };
  const { error } = await supabase.from('announcements').insert({
    course_id: course === 'all' ? null : course, title, body: str(fd, 'body'), kind, due_at: kind === 'deadline' ? due : null,
  });
  if (error) return { error: 'Could not post this.' };
  refresh();
  return { success: 'Posted. Students will see it in Notifications.' };
}

export async function deleteAnnouncement(id: string): Promise<FormState | void> {
  const supabase = await ctx();
  await supabase.from('announcements').delete().eq('id', id);
  refresh();
}
