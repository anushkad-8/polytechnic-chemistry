import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/public-sans';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Polytechnic Chemistry by Suchita Dabhade', template: '%s | Polytechnic Chemistry' },
  description: 'Notes, video lectures, assignments and quizzes for Basic Chemistry and Applied Chemistry.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#183B4E' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
