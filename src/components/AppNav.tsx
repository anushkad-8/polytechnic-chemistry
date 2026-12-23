'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, LayoutDashboard, LogOut } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { logout } from '@/app/(auth)/actions';
import { cn } from '@/lib/utils';

export function AppNav({ name, unread }: { name: string; unread: number }) {
  const path = usePathname();
  const items = [
    { href: '/dashboard', label: 'My courses', icon: LayoutDashboard, active: path === '/dashboard' || path.startsWith('/courses') },
    { href: '/notifications', label: 'Notifications', icon: Bell, active: path.startsWith('/notifications'), badge: unread },
  ];
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo href="/dashboard" />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {items.map(({ href, label, icon: Icon, active, badge }) => (
              <Link key={href} href={href} className={cn('relative flex items-center gap-2 rounded-md2 px-3 py-2 text-sm font-medium', active ? 'bg-litmus-tint text-litmus-dark' : 'text-ink-soft hover:bg-bench')}>
                <Icon className="h-4 w-4" aria-hidden />
                {label}
                {!!badge && <span className="rounded-full bg-bad px-1.5 text-[11px] font-semibold text-white">{badge > 9 ? '9+' : badge}</span>}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[160px] truncate text-sm text-ink-soft sm:block">{name}</span>
            <form action={logout}>
              <button className="btn btn-secondary btn-sm" aria-label="Sign out"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button>
            </form>
          </div>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-line bg-white md:hidden" aria-label="Main mobile">
        {items.map(({ href, label, icon: Icon, active, badge }) => (
          <Link key={href} href={href} className={cn('relative flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium', active ? 'text-litmus-dark' : 'text-ink-soft')}>
            <span className="relative">
              <Icon className="h-5 w-5" aria-hidden />
              {!!badge && <span className="absolute -right-2 -top-1.5 rounded-full bg-bad px-1 text-[10px] font-semibold text-white">{badge > 9 ? '9+' : badge}</span>}
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
