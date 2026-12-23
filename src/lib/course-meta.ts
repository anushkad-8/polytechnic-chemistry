// Display-only details for the two courses, matched by the course "slug" in the database.
// Edit course codes, semester labels or descriptions here. No database change is needed.

export type Theme = {
  key: 'cool' | 'sage';
  tone: 'cool' | 'leaf';
  band: string;      // soft tinted header background + border
  hero: string;      // solid, bold header background (student course pages)
  soft: string;      // soft fill
  iconWrap: string;  // icon container
  text: string;      // accent text
  chip: string;      // small label
  solid: string;     // solid accent (buttons)
  tabActive: string; // active tab styles
  ring: string;      // SVG stroke class for progress rings
};

export const THEMES: Record<'cool' | 'sage', Theme> = {
  // Basic Chemistry: blue
  cool: {
    key: 'cool', tone: 'cool',
    band: 'bg-cool-soft/70 border-cool/20', hero: 'bg-cool text-white', soft: 'bg-cool-tint',
    iconWrap: 'bg-cool-soft text-cool-dark', text: 'text-cool-dark', chip: 'bg-cool-soft text-cool-dark',
    solid: 'bg-cool text-white hover:bg-cool-dark', tabActive: 'border-cool text-cool-dark', ring: 'stroke-cool',
  },
  // Applied Chemistry: green
  sage: {
    key: 'sage', tone: 'leaf',
    band: 'bg-leaf-soft border-leaf/20', hero: 'bg-leaf text-white', soft: 'bg-leaf-tint',
    iconWrap: 'bg-leaf-soft text-leaf-dark', text: 'text-leaf-dark', chip: 'bg-leaf-soft text-leaf-dark',
    solid: 'bg-leaf text-white hover:bg-leaf-dark', tabActive: 'border-leaf text-leaf-dark', ring: 'stroke-leaf',
  },
};

export type CourseMeta = { slug: string; code: string; title: string; semesterLabel: string; blurb: string; theme: Theme };

export const COURSES: CourseMeta[] = [
  {
    slug: 'basic-chemistry', code: '311305', title: 'Basic Chemistry', semesterLabel: 'Semester I', theme: THEMES.cool,
    blurb: 'Unit-wise notes, video lectures, assignments and MCQ practice to build the foundations of chemistry.',
  },
  {
    slug: 'applied-chemistry', code: '312308', title: 'Applied Chemistry', semesterLabel: 'Semester II', theme: THEMES.sage,
    blurb: 'Unit-wise notes, video lectures, assignments and MCQ practice for applying chemistry to real-world problems.',
  },
];

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

export function getCourseMeta(slug: string, semester?: number, title?: string): CourseMeta {
  const found = COURSES.find((c) => c.slug === slug);
  if (found) return found;
  // Any extra course added later still gets a sensible look.
  return {
    slug, code: '', title: title ?? slug, semesterLabel: semester ? `Semester ${ROMAN[semester] ?? semester}` : '',
    blurb: '', theme: (semester ?? 1) % 2 === 1 ? THEMES.cool : THEMES.sage,
  };
}
