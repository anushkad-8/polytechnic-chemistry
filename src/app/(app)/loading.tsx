export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-36" />
      <div className="grid gap-5 md:grid-cols-2"><div className="skeleton h-52" /><div className="skeleton h-52" /></div>
      <div className="skeleton h-40" />
    </div>
  );
}
