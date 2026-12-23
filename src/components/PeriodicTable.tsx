'use client';

import { useState } from 'react';
import { CATEGORY_INFO, ELEMENTS, position, type Element } from '@/content/elements';

// Colours are written as hex + two-digit alpha so the table stays light and see-through until you point at it.
const A = { rest: '1C', same: '4D', border: '38' };

function Cell({ el, active, sameCategory, onHover }: { el: Element; active: boolean; sameCategory: boolean; onHover: (e: Element) => void }) {
  const c = CATEGORY_INFO[el.category];
  const p = position(el.z);
  return (
    <div
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(el)}
      onClick={() => onHover(el)}
      style={{
        gridRow: p.row,
        gridColumn: p.col,
        background: active ? c.dark : c.base + (sameCategory ? A.same : A.rest),
        borderColor: active ? c.dark : c.base + A.border,
        color: active ? '#fff' : 'rgba(24,59,78,0.55)',
        transform: active ? 'scale(1.3)' : undefined,
        boxShadow: active ? '0 4px 12px rgba(24,59,78,0.25)' : undefined,
        zIndex: active ? 10 : undefined,
      }}
      className="relative flex aspect-square cursor-default select-none items-center justify-center rounded-[3px] border text-[10px] font-semibold leading-none transition-[background-color,transform,box-shadow] duration-150 sm:text-[11px]"
    >
      <span className="hidden sm:block">{el.symbol}</span>
    </div>
  );
}

export default function PeriodicTable() {
  const [active, setActive] = useState<Element | null>(null);
  const activeCat = active?.category;
  const main = ELEMENTS.filter((e) => !position(e.z).f);
  const fBlock = ELEMENTS.filter((e) => position(e.z).f);
  const info = active ? CATEGORY_INFO[active.category] : null;

  return (
    <figure className="w-full" onPointerLeave={() => setActive(null)}>
      <div role="group" aria-label="Interactive periodic table. Point at an element to see its details.">
        <div className="grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[2px] sm:gap-[3px]">
          {main.map((el) => (
            <Cell key={el.z} el={el} active={active?.z === el.z} sameCategory={!!activeCat && activeCat === el.category && active?.z !== el.z} onHover={setActive} />
          ))}

          {/* Markers for the rows shown below the table */}
          {[{ row: 6, label: '57–71' }, { row: 7, label: '89–103' }].map(({ row, label }) => (
            <div key={row} style={{ gridRow: row, gridColumn: 3 }} className="flex aspect-square items-center justify-center rounded-[3px] border border-dashed border-ink/15 text-[7px] text-ink/40 sm:text-[8px]" aria-hidden>
              <span className="hidden sm:block">{label}</span>
            </div>
          ))}

          {/* Readout sits in the empty space of the table */}
          <div style={{ gridColumn: '3 / span 10', gridRow: '1 / span 3' }} className="z-0 flex items-center gap-2.5 px-1 sm:gap-4 sm:px-3" aria-live="polite">
            {active && info ? (
              <>
                <div style={{ background: info.dark }} className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-md2 text-white sm:h-[72px] sm:w-[72px]">
                  <span className="text-[8px] leading-none opacity-80 sm:text-[11px]">{active.z}</span>
                  <span className="font-display text-xl font-semibold leading-none sm:text-4xl">{active.symbol}</span>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-semibold leading-tight text-ink sm:text-2xl">{active.name}</p>
                  <p className="mt-0.5 hidden text-xs leading-snug text-ink-soft sm:block">Atomic number {active.z}<br />Atomic mass {active.mass}</p>
                  <p className="mt-0.5 truncate text-[10px] font-medium sm:mt-1 sm:text-xs" style={{ color: info.dark }}>{info.label}</p>
                </div>
              </>
            ) : (
              <div>
                <p className="font-display text-sm font-semibold text-ink sm:text-xl">Periodic table</p>
                <p className="mt-0.5 text-[11px] text-ink-soft sm:text-sm">Point at an element to explore it.</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-2 grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[2px] sm:mt-3 sm:gap-[3px]">
          {fBlock.map((el) => (
            <Cell key={el.z} el={el} active={active?.z === el.z} sameCategory={!!activeCat && activeCat === el.category && active?.z !== el.z} onHover={setActive} />
          ))}
        </div>
      </div>
      <figcaption className="sr-only">Periodic table of the elements with 118 elements, grouped by category.</figcaption>
    </figure>
  );
}
