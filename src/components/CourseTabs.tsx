'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ClipboardCheck, FileText, LayoutGrid, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { THEMES } from '@/lib/course-meta';

type Counts = Record<'notes' | 'videos' | 'assignments' | 'quizzes', { done: number; total: number }>;

export function CourseTabs({ slug, counts, theme = 'sage' }: { slug: string; counts: Counts; theme?: 'cool' | 'sage' }) {
  const path = usePathname();
  const t = THEMES[theme];
  const tabs = [
    { key: 'notes', label: 'Notes', icon: FileText },
    { key: 'videos', label: 'Videos', icon: PlayCircle },
    { key: 'assignments', label: 'Assignments', icon: BookOpen },
    { key: 'quizzes', label: 'Quizzes', icon: ClipboardCheck },
  ] as const;
  const base = `/courses/${slug}`;
  const cls = (active: boolean) =>
    cn('-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors', active ? t.tabActive : 'border-transparent text-ink-soft hover:text-ink');

  return (
    <nav aria-label="Course sections" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex min-w-max gap-1 border-b border-line">
        <li>
          <Link href={base} aria-current={path === base ? 'page' : undefined} className={cls(path === base)}>
            <LayoutGrid className="h-4 w-4" aria-hidden />Overview
          </Link>
        </li>
        {tabs.map(({ key, label, icon: Icon }) => {
          const href = `${base}/${key}`;
          const active = path.startsWith(href);
          const c = counts[key];
          return (
            <li key={key}>
              <Link href={href} aria-current={active ? 'page' : undefined} className={cls(active)}>
                <Icon className="h-4 w-4" aria-hidden />
                {label}
                <span className="rounded-full bg-bench-deep px-2 py-0.5 text-xs tabular-nums text-ink-soft">{c.done}/{c.total}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
