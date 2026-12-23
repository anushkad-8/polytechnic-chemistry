import type { AiFeedback } from '@/lib/types';

type WrongItem = { id: string; question: string; options: string[]; chosen: string | null; correct: string; teacher_note: string };

/** Asks Claude for short explanations of the wrong answers. Server-side only. */
export async function requestFeedback(input: { quizTitle: string; score: number; total: number; wrong: WrongItem[] }): Promise<AiFeedback> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('AI feedback is not switched on for this site yet.');

  const prompt = `A diploma (polytechnic) student in India just finished a chemistry quiz called "${input.quizTitle}" and scored ${input.score} out of ${input.total}.
For each question they got wrong or skipped, explain in simple English why the correct answer is right and, if they chose an option, why that option is wrong. Use 2 to 4 short sentences per question. Use the teacher's note if it is given. Do not invent facts beyond standard chemistry.
Also write "overall": 2 to 3 encouraging sentences that name what to revise.
Reply with JSON only, no other text, in this shape:
{"overall": "...", "explanations": {"<question id>": "..."}}

Questions:
${JSON.stringify(input.wrong)}`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
      max_tokens: 3000,
      system: 'You are a patient chemistry tutor. You answer with valid JSON only.',
      messages: [{ role: 'user', content: prompt }],
    }),
    signal: AbortSignal.timeout(50_000),
  });
  if (!res.ok) throw new Error('The AI service did not respond. Try again in a minute.');

  const body = await res.json();
  const text: string = (body.content ?? []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  const parsed = JSON.parse(json);
  if (typeof parsed.overall !== 'string' || typeof parsed.explanations !== 'object') throw new Error('bad shape');
  const explanations: Record<string, string> = {};
  for (const w of input.wrong) if (typeof parsed.explanations[w.id] === 'string') explanations[w.id] = parsed.explanations[w.id];
  return { overall: parsed.overall, explanations };
}
