import { cn } from '@/lib/utils';

export type Tone = 'primary' | 'cool' | 'sage' | 'leaf' | 'gold' | 'white';

const FILL: Record<Tone, string> = { primary: 'bg-ink', cool: 'bg-cool', sage: 'bg-sage', leaf: 'bg-leaf', gold: 'bg-gold', white: 'bg-white' };
const STROKE: Record<Tone, string> = { primary: 'stroke-ink', cool: 'stroke-cool', sage: 'stroke-sage', leaf: 'stroke-leaf', gold: 'stroke-gold', white: 'stroke-white' };

/** Progress bar. (File name kept from the first version so existing imports keep working.) */
export function ProgressStrip({ value, label, className, tone = 'sage' }: { value: number; label?: string; className?: string; tone?: Tone }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-bench-deep', className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? 'Progress'}>
      <div className={cn('h-full rounded-full transition-[width] duration-500', FILL[tone])} style={{ width: `${v}%` }} />
    </div>
  );
}

/** Circular progress with the percentage in the middle. */
export function ProgressRing({ value, tone = 'leaf', size = 88, label }: { value: number; tone?: Tone; size?: number; label?: string }) {
  const v = Math.min(100, Math.max(0, value));
  const r = 40, c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? 'Progress'}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" className="stroke-bench-deep" />
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} className={cn('transition-[stroke-dashoffset] duration-700', STROKE[tone])} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-semibold tabular-nums text-ink">{v}%</span>
    </div>
  );
}
