import { Inbox, type LucideIcon } from 'lucide-react';

export function Empty({ title, text, icon: Icon = Inbox }: { title: string; text?: string; icon?: LucideIcon }) {
  return (
    <div className="rounded-lg2 border border-dashed border-line bg-white/60 p-8 text-center">
      <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-sage-soft text-sage-dark"><Icon className="h-5 w-5" aria-hidden /></span>
      <p className="mt-3 font-display text-lg font-semibold text-ink">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">{text}</p>}
    </div>
  );
}
