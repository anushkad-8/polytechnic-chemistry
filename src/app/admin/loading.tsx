export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-12 w-2/3" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><div className="skeleton h-28" /><div className="skeleton h-28" /><div className="skeleton h-28" /><div className="skeleton h-28" /></div>
      <div className="skeleton h-64" />
    </div>
  );
}
