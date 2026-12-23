import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary: deep academic teal
        ink: { DEFAULT: '#183B4E', dark: '#112C3B', soft: '#516273', faint: '#6B7B8A' },
        // Page background: warm off-white
        bench: { DEFAULT: '#F7F7F3', deep: '#ECEDE6' },
        line: '#DDE2DB',
        // Secondary: muted sage (used for links, active states, Applied Chemistry identity)
        litmus: { DEFAULT: '#52796F', dark: '#3E6159', tint: '#E8EFEC' },
        sage: { DEFAULT: '#52796F', dark: '#3E6159', soft: '#E8EFEC', tint: '#F2F6F4' },
        // Basic Chemistry identity: clear, friendly blue
        cool: { DEFAULT: '#1B6FE5', dark: '#1556B8', soft: '#DCE9FD', tint: '#EEF4FE' },
        // Applied Chemistry identity and student dashboard: fresh green
        leaf: { DEFAULT: '#23794F', dark: '#1A5E3C', deep: '#124A31', soft: '#E1F2E8', tint: '#F0F8F3' },
        // Soft pastel pink (landing page)
        rose: { DEFAULT: '#C9788A', dark: '#8F3C52', soft: '#F8E1E6', tint: '#FCF0F3', line: '#EFC9D1' },
        // Accent: muted gold
        gold: { DEFAULT: '#C49A59', dark: '#7F5F2A', soft: '#F4EBDB' },
        good: { DEFAULT: '#2D7A55', tint: '#E3F0E9' },
        bad: { DEFAULT: '#B53F2E', tint: '#F9E8E4' },
        warn: { DEFAULT: '#7F5F2A', tint: '#F4EBDB' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Public Sans Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: { sm2: '4px', md2: '8px', lg2: '10px' },
      boxShadow: { card: '0 1px 2px rgba(24, 59, 78, 0.05)', lift: '0 4px 14px rgba(24, 59, 78, 0.08)' },
    },
  },
  plugins: [],
};
export default config;
