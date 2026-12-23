'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BookOpenCheck, LayoutDashboard, LogOut, Megaphone, UserCheck } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { logout } from '@/app/(auth)/actions';
import { cn } from '@/lib/utils';

export function AdminNav({ name, pending }: { name: string; pending: number }) {
  const path = usePathname();
  const items = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/admin/requests', label: 'Join requests', icon: UserCheck, badge: pending },
    { href: '/admin/courses', label: 'Course content', icon: BookOpenCheck },
    { href: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ];
  const isActive = (href: string, exact?: boolean) => (exact ? path === href : path.startsWith(href));

  return (
    <>
      <aside className="sticky top-0 hidden h-screen self-start w-64 shrink-0 flex-col bg-ink p-5 text-white lg:flex">
        <Logo href="/admin" light />
        <p className="mt-8 px-3 text-xs font-medium text-white/50">Professor panel</p>
        <nav className="mt-2 flex-1 space-y-1" aria-label="Admin">
          {items.map(({ href, label, icon: Icon, exact, badge }) => {
            const active = isActive(href, exact);
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                className={cn('flex items-center gap-3 rounded-md2 px-3 py-2.5 text-sm font-medium transition-colors', active ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white')}>
                <Icon className={cn('h-4 w-4', active && 'text-gold')} aria-hidden />
                <span className="flex-1">{label}</span>
                {!!badge && <span className="rounded-full bg-gold px-1.5 text-[11px] font-semibold text-ink">{badge}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/15 pt-4">
          <p className="truncate text-sm font-medium">{name}</p>
          <form action={logout}><button className="mt-2 flex items-center gap-2 text-sm text-white/70 hover:text-white"><LogOut className="h-4 w-4" />Sign out</button></form>
        </div>
      </aside>

      <header className="bg-ink text-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Logo href="/admin" light />
          <form action={logout}><button className="rounded-md2 border border-white/25 p-2 hover:bg-white/10" aria-label="Sign out"><LogOut className="h-4 w-4" /></button></form>
        </div>
        <nav className="flex gap-1.5 overflow-x-auto px-3 pb-3" aria-label="Admin">
          {items.map(({ href, label, exact, badge }) => {
            const active = isActive(href, exact);
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                className={cn('flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium', active ? 'bg-white text-ink' : 'bg-white/10 text-white/80')}>
                {label}{!!badge && <span className="rounded-full bg-gold px-1.5 text-[11px] text-ink">{badge}</span>}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}
