import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PageHeader({ title, description, action, className }: { title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const TONES = {
  neutral: 'bg-bench-deep text-ink-soft',
  sage: 'bg-sage-soft text-sage-dark',
  cool: 'bg-cool-soft text-cool-dark',
  gold: 'bg-gold-soft text-gold-dark',
  bad: 'bg-bad-tint text-bad',
} as const;

export function StatCard({ label, value, hint, icon: Icon, tone = 'sage', href }: {
  label: string; value: React.ReactNode; hint?: string; icon?: LucideIcon; tone?: keyof typeof TONES; href?: string;
}) {
  const body = (
    <div className={cn('panel flex h-full items-start justify-between gap-3 p-5', href && 'transition-shadow hover:shadow-lift')}>
      <div className="min-w-0">
        <p className="text-sm text-ink-soft">{label}</p>
        <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink sm:text-4xl">{value}</p>
        {hint && <p className="mt-1 text-xs text-ink-faint">{hint}</p>}
      </div>
      {Icon && <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-md2', TONES[tone])}><Icon className="h-5 w-5" aria-hidden /></span>}
    </div>
  );
  return href ? <Link href={href} className="block">{body}</Link> : body;
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-xl font-semibold">{children}</h2>
      {action}
    </div>
  );
}

export function Initials({ name, className }: { name: string; className?: string }) {
  const letters = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
  return <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sm font-semibold text-sage-dark', className)} aria-hidden>{letters || '?'}</span>;
}

/** Quiet hexagon lattice used as a decorative background. Colour it with text-* classes. */
export function HexPattern({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 160" fill="none" aria-hidden="true">
      {[0, 1, 2, 3].flatMap((r) =>
        [0, 1, 2, 3, 4].map((c) => {
          const x = 24 + c * 44 + (r % 2 ? 22 : 0);
          const y = 24 + r * 38;
          return <polygon key={`${r}-${c}`} points={`${x},${y - 18} ${x + 16},${y - 9} ${x + 16},${y + 9} ${x},${y + 18} ${x - 16},${y + 9} ${x - 16},${y - 9}`} stroke="currentColor" strokeWidth="1.4" />;
        })
      )}
    </svg>
  );
}
