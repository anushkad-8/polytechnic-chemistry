import { FileText, ListChecks, PlayCircle, ClipboardList } from 'lucide-react';
import { Logo } from '@/components/Logo';

const points = [
  { icon: FileText, text: 'Unit-wise notes you can read in the browser' },
  { icon: PlayCircle, text: 'Video lectures for every unit' },
  { icon: ClipboardList, text: 'Assignments with deadlines and feedback' },
  { icon: ListChecks, text: 'MCQ quizzes with instant grades' },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-ink p-10 text-white lg:flex">
        <Logo light />
        <div>
          <span className="block h-0.5 w-10 rounded-full bg-gold" />
          <h2 className="mt-5 max-w-md font-display text-4xl font-semibold !text-white">Your chemistry course, organised unit by unit.</h2>
          <ul className="mt-8 space-y-3">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/85">
                <span className="flex h-8 w-8 items-center justify-center rounded-md2 bg-white/10"><Icon className="h-4 w-4" aria-hidden /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/60">Basic Chemistry (311305) · Applied Chemistry (312308)</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Logo className="mb-8 lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
