import Link from 'next/link';
import { cn } from '@/lib/utils';

export function BenzeneMark({ size = 32, light }: { size?: number; light?: boolean }) {
  const stroke = light ? '#FFFFFF' : '#183B4E';
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <polygon points="20,3 34.5,11.5 34.5,28.5 20,37 5.5,28.5 5.5,11.5" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" fill={light ? 'rgba(255,255,255,0.08)' : '#FFFFFF'} />
      <polygon points="20,10 28.5,15 28.5,25 20,30 11.5,25 11.5,15" stroke="#52796F" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="2.6" fill="#C49A59" />
    </svg>
  );
}

export function Logo({ href = '/', className, light }: { href?: string; className?: string; light?: boolean }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5', className)} aria-label="Polytechnic Chemistry home">
      <BenzeneMark light={light} />
      <span className="leading-tight">
        <span className={cn('block font-display text-[17px] font-bold', light ? 'text-white' : 'text-ink')}>Polytechnic Chemistry</span>
        <span className={cn('block text-xs', light ? 'text-white/70' : 'text-ink-soft')}>by Suchita Dabhade</span>
      </span>
    </Link>
  );
}
