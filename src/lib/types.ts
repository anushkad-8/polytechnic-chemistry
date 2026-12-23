export type FormState = { error?: string; success?: string } | undefined;

export type Profile = {
  id: string;
  full_name: string;
  enrollment_id: string;
  college_name: string;
  email: string;
  role: 'student' | 'professor';
  notifications_seen_at: string;
};

export type Course = { id: string; slug: string; title: string; semester: number; description: string };
export type Unit = { id: string; course_id: string; number: number; title: string };
export type Resource = {
  id: string;
  course_id: string;
  unit_id: string | null;
  kind: 'note' | 'video';
  title: string;
  description: string;
  storage_path: string | null;
  url: string | null;
  created_at: string;
};
export type Assignment = {
  id: string;
  course_id: string;
  unit_id: string | null;
  title: string;
  instructions: string;
  file_path: string | null;
  due_at: string | null;
  max_marks: number;
};
export type Submission = {
  id: string;
  assignment_id: string;
  user_id: string;
  answer_text: string;
  file_path: string | null;
  submitted_at: string;
  marks: number | null;
  feedback: string | null;
};
export type Quiz = {
  id: string;
  course_id: string;
  unit_id: string | null;
  title: string;
  description: string;
  time_limit_minutes: number | null;
  is_published: boolean;
};
export type Announcement = {
  id: string;
  course_id: string | null;
  title: string;
  body: string;
  kind: 'announcement' | 'deadline';
  due_at: string | null;
  created_at: string;
};
export type AiFeedback = { overall: string; explanations: Record<string, string> };
