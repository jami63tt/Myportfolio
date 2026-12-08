import { ArrowDownRight, ArrowRight, ChevronLeft, ChevronRight, MousePointer, Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_METRICS, HERO_SLIDES } from '../data/portfolioData';

interface HeroCarouselProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  cursorEnabled: boolean;
  onToggleCursor: () => void;
}

export function HeroCarousel({
  theme,
  onToggleTheme,
  cursorEnabled,
  onToggleCursor,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const pointerStartX = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const totalSlides = HERO_SLIDES.length;

  const goToSlide = useCallback(
    (index: number) => {
      const normalized = ((index % totalSlides) + totalSlides) % totalSlides;
      setActiveIndex(normalized);
    },
    [totalSlides]
  );

  const nextSlide = useCallback(() => goToSlide(activeIndex + 1), [activeIndex, goToSlide]);
  const prevSlide = useCallback(() => goToSlide(activeIndex - 1), [activeIndex, goToSlide]);

  // Subtle auto-advance pauses when interacting
  useEffect(() => {
    if (isDragging) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isDragging, totalSlides]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore button clicks inside carousel controls
    if ((e.target as HTMLElement).closest('button, a')) return;
    pointerStartX.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    setDragOffset(Math.max(-140, Math.min(140, delta)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    if (delta < -48) {
      nextSlide();
    } else if (delta > 48) {
      prevSlide();
    }
    pointerStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  // Supports horizontal trackpad/wheel gestures anywhere on carousel, plus vertical wheel on control strip
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>, allowVertical = false) => {
    const now = Date.now();
    if (now - wheelLockRef.current < 420) return;

    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);

    if (absX > 18 && absX > absY) {
      e.preventDefault();
      wheelLockRef.current = now;
      if (e.deltaX > 0) nextSlide();
      else prevSlide();
    } else if (allowVertical && absY > 18) {
      e.preventDefault();
      wheelLockRef.current = now;
      if (e.deltaY > 0) nextSlide();
      else prevSlide();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextSlide();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevSlide();
    }
  };

  const scrollToTarget = (selector: string) => {
    const id = selector.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      id="hero"
      className="pt-8 pb-16 lg:pt-12 lg:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      {/* 2-Column Split Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Column: Typographic Anchor + Enter Portfolio CTA */}
        <div className="lg:col-span-5 flex flex-col justify-between py-2">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Full-Stack Web Developer</span>
              <span aria-hidden="true">·</span>
              <span>{currentSlide.category}</span>
            </div>

            <h1
              className="font-display font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 3.8vw, 3.45rem)',
                textWrap: 'balance',
              }}
            >
              {currentSlide.title}
            </h1>

            <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-xl">
              {currentSlide.subtitle}
            </p>

            {/* Primary Entry CTA + Secondary Playground Shortcut */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToTarget('#about')}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <span>Enter Portfolio</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToTarget(currentSlide.targetSection)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Utility Toolbar: Theme Switch & Custom Cursor Switch */}
          <div className="pt-8 mt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-blue-500/60 transition-colors whitespace-nowrap shrink-0"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-600" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleCursor}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-blue-500/60 transition-colors whitespace-nowrap shrink-0"
                aria-pressed={cursorEnabled}
              >
                <MousePointer className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{cursorEnabled ? 'Kinetic Cursor On' : 'Standard Cursor'}</span>
              </button>
            </div>

            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              Slide {currentSlide.indexLabel}
            </span>
          </div>
        </div>

        {/* Right Column: Interactive Banner Carousel (Click + Touch + Drag + Scroll) */}
        <div className="lg:col-span-7 flex flex-col">
          <div
            ref={stageRef}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Portfolio highlights carousel"
            data-cursor="drag"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={(e) => handleWheel(e, false)}
            onKeyDown={handleKeyDown}
            className="relative flex-1 min-h-[340px] sm:min-h-[420px] lg:min-h-[500px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 select-none touch-pan-y focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {/* Sliding Track */}
            <div
              className={`flex h-full w-full ${
                isDragging ? '' : 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
              }`}
              style={{
                transform: `translate3d(calc(${-activeIndex * 100}% + ${dragOffset}px), 0, 0)`,
              }}
            >
              {HERO_SLIDES.map((slide) => {
                const isBroken = failedImages[slide.id];
                return (
                  <div key={slide.id} className="relative w-full h-full shrink-0">
                    {!isBroken ? (
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 flex flex-col items-center justify-center p-8 text-center">
                        <span className="text-xs font-mono text-zinc-400">{slide.indexLabel}</span>
                        <p className="font-display text-2xl text-zinc-100 mt-2">{slide.category}</p>
                      </div>
                    )}

                    {/* Measured Gradient Scrim */}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />

                    {/* Slide Caption */}
                    <div className="absolute bottom-16 left-6 right-6 flex items-end justify-between gap-4 pointer-events-none">
                      <div className="max-w-lg">
                        <p className="text-xs font-mono text-zinc-300 mb-1">
                          {slide.indexLabel} · Showcase Banner
                        </p>
                        <p className="font-display text-lg sm:text-xl font-semibold text-white">
                          {slide.category}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Bottom Control Rail (Supports Click + Wheel Scroll) */}
            <div
              onWheel={(e) => handleWheel(e, true)}
              className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 px-3 py-2 rounded-xl bg-black/55 backdrop-blur-md border border-white/15"
            >
              <div className="flex items-center gap-1.5">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${slide.category}`}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      idx === activeIndex
                        ? 'w-8 bg-blue-500'
                        : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
                <span className="hidden sm:inline-block ml-3 text-[11px] text-zinc-300 whitespace-nowrap">
                  Click, swipe, or scroll bar
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-Column Quantitative Strip below Hero Split */}
      <div className="mt-10 pt-8 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
        {HERO_METRICS.map((metric) => (
          <div key={metric.label} className="space-y-1">
            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 tabular-nums">
              {metric.value}
            </p>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">{metric.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
