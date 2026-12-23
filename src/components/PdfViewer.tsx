'use client';

import dynamic from 'next/dynamic';

const Inner = dynamic(() => import('./PdfViewerInner'), {
  ssr: false,
  loading: () => <div className="panel h-64 animate-pulse bg-bench-deep" />,
});

export default function PdfViewer({ url }: { url: string }) {
  return <Inner url={url} />;
}
