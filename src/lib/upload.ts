import { createClient } from '@/lib/supabase/client';
import { safeFileName } from '@/lib/utils';

/** Uploads a file from the browser. RLS on the bucket decides who is allowed. Returns the storage path. */
export async function uploadFile(bucket: 'course-files' | 'submissions', folder: string, file: File): Promise<string> {
  const supabase = createClient();
  const path = `${folder}/${Date.now()}-${safeFileName(file.name)}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return path;
}
