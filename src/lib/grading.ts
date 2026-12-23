export type Grade = { letter: string; label: string };

export function gradeFor(pct: number): Grade {
  if (pct >= 90) return { letter: 'A+', label: 'Outstanding' };
  if (pct >= 80) return { letter: 'A', label: 'Excellent' };
  if (pct >= 70) return { letter: 'B', label: 'Good work' };
  if (pct >= 60) return { letter: 'C', label: 'Fair, keep practising' };
  if (pct >= 40) return { letter: 'D', label: 'Needs revision' };
  return { letter: 'F', label: 'Revise this unit and retry' };
}

export type Award = { id: string; title: string; detail: string; unlocked: boolean };

/** Award for a single quiz attempt. */
export function attemptAward(pct: number): { tier: 'gold' | 'silver' | 'bronze' | null; title: string } {
  if (pct >= 90) return { tier: 'gold', title: 'Gold flask' };
  if (pct >= 75) return { tier: 'silver', title: 'Silver flask' };
  if (pct >= 60) return { tier: 'bronze', title: 'Bronze flask' };
  return { tier: null, title: 'No award yet' };
}

/** Overall achievements, computed from real data (nothing is stored separately). */
export function achievements(input: {
  attempts: { quiz_id: string; score: number; total: number }[];
  courseProgress: { notesTotal: number; notesDone: number; percent: number }[];
}): Award[] {
  const best = new Map<string, number>();
  for (const a of input.attempts) {
    const pct = a.total > 0 ? (a.score / a.total) * 100 : 0;
    best.set(a.quiz_id, Math.max(best.get(a.quiz_id) ?? 0, pct));
  }
  const bests = [...best.values()];
  return [
    { id: 'first', title: 'First quiz', detail: 'Complete any quiz', unlocked: bests.length >= 1 },
    { id: 'perfect', title: 'Perfect score', detail: 'Score 100% on a quiz', unlocked: bests.some((b) => b === 100) },
    { id: 'steady', title: 'Steady learner', detail: 'Score 70%+ on 3 different quizzes', unlocked: bests.filter((b) => b >= 70).length >= 3 },
    {
      id: 'reader',
      title: 'Cover to cover',
      detail: 'Read every note in a course',
      unlocked: input.courseProgress.some((c) => c.notesTotal > 0 && c.notesDone === c.notesTotal),
    },
    { id: 'complete', title: 'Course complete', detail: 'Reach 100% in a course', unlocked: input.courseProgress.some((c) => c.percent === 100) },
  ];
}
