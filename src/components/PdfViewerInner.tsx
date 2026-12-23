'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, Loader2, ZoomIn, ZoomOut } from 'lucide-react';

pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export default function PdfViewerInner({ url }: { url: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="panel overflow-hidden" onContextMenu={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between gap-2 border-b border-line bg-bench px-3 py-2">
        <div className="flex items-center gap-1">
          <button className="btn btn-secondary btn-sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[88px] text-center text-sm tabular-nums">Page {page} of {pages || '…'}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page >= pages} aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button className="btn btn-secondary btn-sm" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} aria-label="Zoom out"><ZoomOut className="h-4 w-4" /></button>
          <button className="btn btn-secondary btn-sm" onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))} aria-label="Zoom in"><ZoomIn className="h-4 w-4" /></button>
        </div>
      </div>
      <div ref={box} className="max-h-[78vh] overflow-auto bg-bench-deep p-2 sm:p-4">
        {failed ? (
          <p className="p-6 text-center text-sm text-bad">This file could not be loaded. Refresh the page, or ask your professor to re-upload it.</p>
        ) : (
          <Document
            file={url}
            onLoadSuccess={({ numPages }) => setPages(numPages)}
            onLoadError={() => setFailed(true)}
            loading={<div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-ink-soft" /></div>}
          >
            <div className="mx-auto w-fit">
              <Page pageNumber={page} width={Math.max(200, (width - 16) * zoom)} renderTextLayer={false} renderAnnotationLayer={false} />
            </div>
          </Document>
        )}
      </div>
    </div>
  );
}
