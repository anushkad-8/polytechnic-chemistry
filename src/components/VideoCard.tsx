'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import MarkDoneButton from '@/components/MarkDoneButton';

export default function VideoCard({ id, slug, title, description, videoId, done }: { id: string; slug: string; title: string; description: string; videoId: string; done: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className="panel overflow-hidden">
      <div className="relative aspect-video bg-ink">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlaying(true)} className="group absolute inset-0 flex items-center justify-center" aria-label={`Play ${title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-ink transition-transform group-hover:scale-105">
              <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden />
            </span>
          </button>
        )}
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-ink-soft">{description}</p>}
        </div>
        <MarkDoneButton resourceId={id} slug={slug} done={done} label="Mark watched" />
      </div>
    </article>
  );
}
