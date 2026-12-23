export default function ScoreRing({ pct, grade }: { pct: number; grade: string }) {
  const r = 52, c = 2 * Math.PI * r;
  const color = pct >= 75 ? '#1B7F55' : pct >= 50 ? '#B7791F' : '#C2412F';
  return (
    <div className="relative h-36 w-36 shrink-0" role="img" aria-label={`Score ${pct} percent, grade ${grade}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E7EDF1" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold tabular-nums">{pct}%</span>
        <span className="text-sm text-ink-soft">Grade {grade}</span>
      </div>
    </div>
  );
}
