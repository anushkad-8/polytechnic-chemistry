// Small date helpers, always in India time so everyone sees the same "today".

const parts = () => {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hour12: false });
  const o: Record<string, number> = {};
  for (const p of f.formatToParts(new Date())) if (p.type !== 'literal') o[p.type] = parseInt(p.value, 10);
  return o;
};

export function greeting() {
  const h = parts().hour % 24;
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

/** Whole days since 1 Jan 1970 in India time. Changes at midnight IST. */
export function dayNumber() {
  const p = parts();
  return Math.floor(Date.UTC(p.year, p.month - 1, p.day) / 86400000);
}
