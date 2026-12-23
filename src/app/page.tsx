import Link from 'next/link';
import { ArrowRight, ClipboardList, FileText, ListChecks, PlayCircle, RotateCcw, UserRound } from 'lucide-react';
import { Logo } from '@/components/Logo';
import PeriodicTable from '@/components/PeriodicTable';
import { HexPattern } from '@/components/ui';
import { getProfile } from '@/lib/auth';
import { COURSES } from '@/lib/course-meta';
import { site } from '@/content/site';

const resources = [
  { icon: FileText, title: 'Unit-wise notes', text: 'Read notes and slides in the browser, organised by unit.' },
  { icon: PlayCircle, title: 'Video lectures', text: 'Watch lectures for each unit and tick them off as you go.' },
  { icon: ClipboardList, title: 'Assignments', text: 'See instructions and deadlines, submit online and get marks with feedback.' },
  { icon: ListChecks, title: 'Interactive MCQ practice', text: 'Attempt quizzes, get an instant grade and an explanation for every wrong answer.' },
  { icon: RotateCcw, title: 'Revision resources', text: 'Revisit notes and retake quizzes as often as you need before exams.' },
];

export default async function Home() {
  const profile = await getProfile();
  const home = profile?.role === 'professor' ? '/admin' : '/dashboard';
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-bench">
      <header className="sticky top-0 z-30 border-b border-line bg-bench/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-soft md:flex" aria-label="Page sections">
            <a href="#about" className="hover:text-ink">About</a>
            <a href="#courses" className="hover:text-ink">Courses</a>
            <a href="#resources" className="hover:text-ink">Resources</a>
          </nav>
          <div className="flex items-center gap-2">
            {profile ? (
              <Link href={home} className="btn btn-primary btn-sm">Open dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn btn-secondary btn-sm">Sign in</Link>
                <Link href="/register" className="btn btn-primary btn-sm hidden sm:inline-flex">Create account</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-12 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div>
            <p className="kicker">Semester I and Semester II chemistry</p>
            <h1 className="mt-4 text-4xl font-semibold sm:text-5xl lg:text-[3.2rem]">Everything for your polytechnic chemistry course, in one place!</h1>
            <p className="mt-5 max-w-xl text-lg text-ink-soft">
              Notes, video lectures, assignments and MCQ practice for Basic Chemistry and Applied Chemistry, taught by {site.professor}.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#courses" className="btn btn-primary px-5 py-3">Explore courses</a>
              {profile ? (
                <Link href={home} className="btn btn-secondary px-5 py-3">Open my dashboard</Link>
              ) : (
                <Link href="/login" className="btn btn-secondary px-5 py-3">Sign in</Link>
              )}
            </div>
            {!profile && (
              <p className="mt-4 text-sm text-ink-soft">
                New here? <Link href="/register" className="link">Create an account</Link>
              </p>
            )}
          </div>
          <PeriodicTable />
        </div>

        {/* Courses offered */}
        <aside className="relative mt-12 overflow-hidden rounded-lg2 border border-rose-line bg-rose-soft p-6 sm:p-8" aria-label="Courses offered">
          <HexPattern className="pointer-events-none absolute -right-6 -top-4 w-72 text-rose/25" />
          <p className="relative text-sm font-semibold text-rose-dark">Courses offered</p>
          <ul className="relative mt-4 grid gap-5 sm:grid-cols-2 sm:gap-10">
            {COURSES.map((c, i) => (
              <li key={c.slug} className={i > 0 ? 'border-t border-rose-line pt-5 sm:border-l sm:border-t-0 sm:pl-10 sm:pt-0' : ''}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <p className="font-display text-2xl font-semibold text-ink">{c.title}</p>
                  {c.slug === 'basic-chemistry' && <span className="chip bg-white text-rose-dark">Applicable for all branches</span>}
                </div>
                <p className="mt-1 text-sm text-ink-soft">Course code {c.code} · {c.semesterLabel}</p>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {/* 2. About the author */}
      <section id="about" className="border-y border-line bg-sage-soft">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:py-16 md:grid-cols-[minmax(0,280px)_1fr] md:gap-14">
          <div className="mx-auto w-full max-w-[280px] md:mx-0">
            {site.author.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={site.author.photo} alt={`Portrait of ${site.professor}`} className="aspect-[4/5] w-full rounded-lg2 border border-line object-cover" />
            ) : (
              <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-lg2 border border-sage/25 bg-white text-sage" role="img" aria-label="Photograph placeholder">
                <UserRound className="h-20 w-20" strokeWidth={1.2} aria-hidden />
                <span className="mt-2 font-display text-2xl font-semibold text-ink">SD</span>
              </div>
            )}
          </div>
          <div className="self-center">
            <h2 className="kicker">About the author</h2>
            <p className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">{site.professor}</p>
            <p className="mt-2 font-medium text-ink">{site.author.role}</p>
            <p className="text-sm text-ink-soft">{site.author.since}</p>
            <div className="mt-5 max-w-2xl space-y-3 text-[17px] leading-relaxed">
              {site.author.bio.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Explore courses */}
      <section id="courses" className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
        <h2 className="kicker">Explore courses</h2>
        <p className="mt-3 max-w-2xl font-display text-3xl font-semibold text-ink sm:text-4xl">One course for each semester.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {COURSES.map((c) => (
            <article key={c.slug} className="panel flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
              <div className={`relative h-28 overflow-hidden border-b ${c.theme.band}`}>
                <HexPattern className={`absolute -right-4 -top-2 w-64 ${c.theme.text} opacity-30`} />
                <span className={`chip absolute bottom-4 left-5 bg-white ${c.theme.text}`}>{c.semesterLabel}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-2xl font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">Course code {c.code}</p>
                <p className="mt-3 flex-1">{c.blurb}</p>
                <Link href={`/courses/${c.slug}`} className={`btn mt-6 self-start ${c.theme.solid}`}>Explore course <ArrowRight className="h-4 w-4" aria-hidden /></Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-soft">You will be asked to sign in. After you enter your course code, your professor approves your access.</p>
      </section>

      {/* 4. Learning resources */}
      <section id="resources" className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
          <h2 className="kicker">Learning resources</h2>
          <p className="mt-3 max-w-2xl font-display text-3xl font-semibold text-ink sm:text-4xl">Everything for the course, in one place.</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {resources.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-lg2 border border-line bg-bench p-5 transition-all hover:-translate-y-0.5 hover:border-sage/40 hover:bg-white hover:shadow-lift">
                <span className="flex h-10 w-10 items-center justify-center rounded-md2 bg-sage-soft text-sage-dark"><Icon className="h-5 w-5" aria-hidden /></span>
                <h3 className="mt-4 font-sans text-base font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Learning philosophy */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <div className="max-w-2xl">
            <span className="block h-0.5 w-10 rounded-full bg-gold" />
            <h2 className="mt-5 text-3xl font-semibold !text-white sm:text-5xl">Learn beyond the textbook.</h2>
            <p className="mt-5 text-lg text-white/80">Build strong fundamentals, explore concepts at your own pace and strengthen your understanding through continuous practice.</p>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-ink-soft">Chemistry notes, lectures, assignments and quizzes by {site.professor}.</p>
          </div>
          <nav aria-label="Explore">
            <p className="text-sm font-semibold text-ink">Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li><a href="#about" className="hover:text-ink">About the author</a></li>
              <li><a href="#courses" className="hover:text-ink">Courses</a></li>
              <li><a href="#resources" className="hover:text-ink">Learning resources</a></li>
            </ul>
          </nav>
          <nav aria-label="Courses">
            <p className="text-sm font-semibold text-ink">Courses</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              {COURSES.map((c) => <li key={c.slug}><Link href={`/courses/${c.slug}`} className="hover:text-ink">{c.title}</Link></li>)}
            </ul>
          </nav>
          <div>
            <p className="text-sm font-semibold text-ink">Account</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              {profile ? (
                <li><Link href={home} className="hover:text-ink">My dashboard</Link></li>
              ) : (
                <>
                  <li><Link href="/login" className="hover:text-ink">Sign in</Link></li>
                  <li><Link href="/register" className="hover:text-ink">Create account</Link></li>
                </>
              )}
              {site.contact.email && <li><a href={`mailto:${site.contact.email}`} className="hover:text-ink">{site.contact.email}</a></li>}
              {site.contact.phone && <li><a href={`tel:${site.contact.phone}`} className="hover:text-ink">{site.contact.phone}</a></li>}
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-ink-soft">© {year} {site.name} by {site.professor}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
