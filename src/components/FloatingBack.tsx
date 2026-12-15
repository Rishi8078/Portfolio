import { useLayoutEffect, useRef } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import gsap from 'gsap';

/** Floating back button: bottom-right on phones (thumb reach, clear of Safari's own back arrow), top-left on desktop. */
export default function FloatingBack({ label = 'Back to home', ...link }: Omit<LinkProps, 'children' | 'className'> & { label?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', phone: '(max-width: 1023px)' }, ({ conditions }) => {
      if (!conditions?.motion) return;
      // Phones: bottom-right in thumb reach, pops up and ducks while scrolling down. Desktop: top-left under the nav, drops in.
      gsap.from(el, { y: conditions.phone ? 90 : -60, scale: 0.4, rotate: -120, autoAlpha: 0, duration: 0.9, delay: 0.5, ease: 'back.out(1.6)' });
      if (!conditions.phone) return;
      let lastY = window.scrollY, hidden = false;
      const onScroll = () => {
        const y = window.scrollY, hide = y > lastY && y > 160;
        if (Math.abs(y - lastY) < 6) return;
        lastY = y;
        if (hide === hidden) return;
        hidden = hide;
        gsap.to(el, { y: hide ? 110 : 0, rotate: hide ? 45 : 0, duration: 0.5, ease: hide ? 'power3.in' : 'back.out(1.6)', overwrite: true });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    });
    return () => mm.revert();
  }, []);

  return (
    <Link
      {...link}
      ref={ref}
      aria-label={label}
      className="group fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-5 z-[90] flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#0d1628]/75 text-white/75 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.9),0_0_24px_-6px_rgba(37,99,235,0.45)] backdrop-blur-md transition-colors hover:border-blue-400/50 hover:text-white sm:right-8 lg:bottom-auto lg:left-16 lg:right-auto lg:top-28"
    >
      <svg aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 12H5m7 7-7-7 7-7" />
      </svg>
    </Link>
  );
}
