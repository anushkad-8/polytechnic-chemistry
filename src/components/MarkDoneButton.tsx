'use client';

import { useState, useTransition } from 'react';
import { Check } from 'lucide-react';
import { setResourceDone } from '@/app/(app)/actions';
import { cn } from '@/lib/utils';

export default function MarkDoneButton({ resourceId, slug, done, label }: { resourceId: string; slug: string; done: boolean; label: string }) {
  const [value, setValue] = useState(done);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={value}
      onClick={() => {
        const next = !value;
        setValue(next);
        start(async () => {
          try { await setResourceDone(resourceId, slug, next); } catch { setValue(!next); }
        });
      }}
      className={cn('btn btn-sm', value ? 'border border-good/30 bg-good-tint text-good hover:bg-good-tint' : 'btn-secondary')}
    >
      <Check className="h-4 w-4" aria-hidden />
      {value ? 'Done' : label}
    </button>
  );
}
