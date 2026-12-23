import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-sm text-ink-soft">The page may have moved, or you may not have access to it.</p>
      <Link href="/" className="btn btn-primary mt-6">Back to home</Link>
    </div>
  );
}
