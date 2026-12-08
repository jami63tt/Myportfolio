import { useEffect, useRef, useState } from 'react';

type CursorVariant = 'default' | 'pointer' | 'drag' | 'view' | 'chess' | 'play';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export function CustomCursor({ enabled }: { enabled: boolean }) {
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number | null>(null);
  const rippleCounter = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaPointer = window.matchMedia('(pointer: fine)');
    const mediaMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateCapability = () => {
      const active = enabled && mediaPointer.matches && !mediaMotion.matches;
      setIsFinePointer(active);
      if (active) {
        document.body.classList.add('custom-cursor-active');
      } else {
        document.body.classList.remove('custom-cursor-active');
      }
    };

    updateCapability();
    mediaPointer.addEventListener('change', updateCapability);
    mediaMotion.addEventListener('change', updateCapability);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      mediaPointer.removeEventListener('change', updateCapability);
      mediaMotion.removeEventListener('change', updateCapability);
    };
  }, [enabled]);

  useEffect(() => {
    if (!isFinePointer) return;

    const handleMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      if (!visible) setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      if (!target) {
        setVariant('default');
        return;
      }

      const customZone = target.closest<HTMLElement>('[data-cursor]');
      if (customZone) {
        const mode = customZone.dataset.cursor as CursorVariant;
        setVariant(mode || 'pointer');
        return;
      }

      const interactive = target.closest('a, button, input, select, textarea, [role="button"]');
      setVariant(interactive ? 'pointer' : 'default');
    };

    const handleDown = (e: MouseEvent) => {
      setPressed(true);
      const id = ++rippleCounter.current;
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 450);
    };

    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    const animateRing = () => {
      const ease = 0.2;
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * ease;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * ease;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`;
      }
      rafRef.current = requestAnimationFrame(animateRing);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    rafRef.current = requestAnimationFrame(animateRing);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isFinePointer, visible]);

  if (!isFinePointer) return null;

  const badgeLabel =
    variant === 'drag'
      ? 'Drag · Scroll'
      : variant === 'view'
      ? 'Inspect'
      : variant === 'play'
      ? 'Play'
      : variant === 'chess'
      ? 'Move'
      : null;

  const ringSizeClass =
    variant === 'drag' || variant === 'view' || variant === 'play'
      ? 'w-20 h-9 rounded-full bg-blue-600/90 dark:bg-blue-500/90 border-blue-500 text-white shadow-lg shadow-blue-600/20'
      : variant === 'chess'
      ? 'w-11 h-11 rounded-lg border-2 border-blue-600 dark:border-blue-400 bg-blue-600/10'
      : variant === 'pointer'
      ? 'w-10 h-10 rounded-full border border-blue-600/80 dark:border-blue-400/80 bg-blue-600/10 dark:bg-blue-400/10'
      : 'w-8 h-8 rounded-full border border-zinc-900/40 dark:border-zinc-100/40';

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      {/* Click echo ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className="fixed -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-blue-500/60 animate-ping opacity-60"
        />
      ))}

      {/* Outer spring-interpolated kinetic ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-[width,height,border-radius,background-color,border-color,opacity] duration-150 ease-out will-change-transform ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${ringSizeClass} ${pressed ? 'scale-90' : 'scale-100'}`}
      >
        {badgeLabel ? (
          <span className="text-[11px] font-medium tracking-tight whitespace-nowrap px-2">
            {badgeLabel}
          </span>
        ) : (
          <span className="w-full h-px bg-transparent" />
        )}
      </div>

      {/* Inner instant precision reticle dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform transition-opacity duration-100 ${
          visible && !badgeLabel ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`rounded-full transition-transform duration-100 ${
            pressed ? 'scale-75' : 'scale-100'
          } ${
            variant === 'pointer'
              ? 'w-2 h-2 bg-blue-600 dark:bg-blue-400'
              : 'w-1.5 h-1.5 bg-zinc-900 dark:bg-zinc-50'
          }`}
        />
      </div>
    </div>
  );
}
