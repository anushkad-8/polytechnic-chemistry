'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

// Colours of universal indicator, pH 1 to 14, with a typical (approximate) example for each.
const SCALE = [
  { c: '#E5322D', dark: false, ex: 'Stomach acid' },
  { c: '#EE5B2B', dark: false, ex: 'Lemon juice' },
  { c: '#F58A2F', dark: false, ex: 'Vinegar' },
  { c: '#F8B93A', dark: true, ex: 'Tomato juice' },
  { c: '#E6D83A', dark: true, ex: 'Black coffee' },
  { c: '#B3D43E', dark: true, ex: 'Milk' },
  { c: '#6DBF4B', dark: true, ex: 'Pure water' },
  { c: '#2FAE6E', dark: false, ex: 'Seawater' },
  { c: '#18A7A0', dark: false, ex: 'Borax solution' },
  { c: '#1E8FC9', dark: false, ex: 'Milk of magnesia' },
  { c: '#3B64C9', dark: false, ex: 'Household ammonia' },
  { c: '#5B4BB5', dark: false, ex: 'Limewater' },
  { c: '#7B3FA3', dark: false, ex: 'Bleach' },
  { c: '#8E2F8F', dark: false, ex: 'Sodium hydroxide, 1 M' },
];

function kind(ph: number) {
  return ph < 7 ? 'Acidic' : ph === 7 ? 'Neutral' : 'Basic';
}

/** Vertical pH scale. Point at (or tap) a band to see its pH and a typical example. */
export function PhScale() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="sticky top-24 flex flex-col items-center gap-1.5" onPointerLeave={() => setOpen(null)}>
      <span className="hidden text-[11px] font-semibold text-ink-soft lg:block">Acid</span>
      <div className="flex h-[clamp(340px,62vh,560px)] w-[14px] flex-col gap-[2px] lg:w-8" aria-hidden="true">
        {SCALE.map((s, i) => (
          <div key={s.c} className="relative flex-1">
            <button
              type="button"
              tabIndex={-1}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
              onClick={() => setOpen((o) => (o === i ? null : i))}
              style={{ background: s.c, color: s.dark ? '#183B4E' : '#fff' }}
              className={cn(
                'flex h-full w-full origin-left items-center justify-center text-[10px] font-bold transition-transform duration-150 hover:scale-x-[1.35]',
                i === 0 && 'rounded-t-full', i === SCALE.length - 1 && 'rounded-b-full', open === i && 'scale-x-[1.35]'
              )}
            >
              <span className="hidden lg:block">{i + 1}</span>
            </button>
            {open === i && (
              <div className="pointer-events-none absolute left-full top-1/2 z-40 ml-3 w-48 -translate-y-1/2 rounded-md2 border border-line bg-white p-3 shadow-lift">
                <p className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                  <span className="h-3 w-3 rounded-full" style={{ background: s.c }} />pH {i + 1}
                </p>
                <p className="mt-0.5 text-sm text-slate-700">{s.ex}</p>
                <p className="mt-1 text-xs text-ink-soft">{kind(i + 1)} · typical, approximate</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <span className="hidden text-[11px] font-semibold text-ink-soft lg:block">Base</span>
    </div>
  );
}

/**
 * Puts the pH scale in a left-hand rail next to the page.
 * With `courseSlug`, the rail only shows on the course overview and the four section lists
 * (not on notes, quiz or assignment detail pages, where the space is better used for reading).
 */
export function PhRailShell({ children, courseSlug }: { children: React.ReactNode; courseSlug?: string }) {
  const path = usePathname();
  const show = courseSlug ? path.split('/').filter(Boolean).length <= 3 : true;
  if (!show) return <>{children}</>;
  return (
    <div className="grid grid-cols-[22px_minmax(0,1fr)] gap-3 lg:grid-cols-[52px_minmax(0,1fr)] lg:gap-6">
      <div className="relative z-20"><PhScale /></div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
