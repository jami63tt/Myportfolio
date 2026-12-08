import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactFooter } from './components/ContactFooter';
import { CustomCursor } from './components/CustomCursor';
import { HeroCarousel } from './components/HeroCarousel';
import { HobbiesSection } from './components/HobbiesSection';
import { MissionVisionSection } from './components/MissionVisionSection';
import { Navbar } from './components/Navbar';
import { ReviewsSection } from './components/ReviewsSection';
import { WorksSection } from './components/WorksSection';

const SECTION_IDS = ['hero', 'about', 'works', 'mission', 'hobbies', 'reviews', 'contact'];

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200">
      <CustomCursor enabled={cursorEnabled} />
      <Navbar activeSection={activeSection} />

      <main>
        <HeroCarousel
          theme={theme}
          onToggleTheme={toggleTheme}
          cursorEnabled={cursorEnabled}
          onToggleCursor={() => setCursorEnabled((prev) => !prev)}
        />

        {/* Subtle Editorial Marquee Divider */}
        <div
          className="overflow-hidden border-y border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 py-3 select-none"
          aria-hidden="true"
        >
          <div className="flex w-max animate-marquee whitespace-nowrap text-xs font-mono text-zinc-500 dark:text-zinc-400">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 pr-8">
                <span>full-stack engineering</span>
                <span>·</span>
                <span>interactive chess arena</span>
                <span>·</span>
                <span>distributed typescript systems</span>
                <span>·</span>
                <span>web audio acoustics</span>
                <span>·</span>
                <span>applied mathematics &amp; physics</span>
                <span>·</span>
                <span>morse telegraphy</span>
                <span>·</span>
              </div>
            ))}
          </div>
        </div>

        <AboutSection />
        <WorksSection />
        <MissionVisionSection />
        <HobbiesSection />
        <ReviewsSection />
      </main>

      <ContactFooter />

      {/* Unobtrusive Floating Corner Light/Dark Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full backdrop-blur-xl bg-white/85 dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 shadow-lg flex items-center justify-center text-zinc-800 dark:text-zinc-100 hover:border-blue-600 transition-colors"
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 text-amber-400" />
        ) : (
          <Moon className="w-4 h-4 text-blue-600" />
        )}
      </button>
    </div>
  );
}
