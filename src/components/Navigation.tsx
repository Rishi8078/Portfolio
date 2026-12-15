import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Link, useLocation } from 'react-router-dom';
import GlassSurface from './GlassSurface';
import { motion } from 'framer-motion';
import { useActiveSection } from '../context/ActiveSectionContext';

const sections = ['intro', 'work', 'background', 'blog', 'hobbies', 'contact'] as const;
const menuSections = sections.filter(s => s !== 'intro'); // the avatar already goes to the top

// Side menu: Osmo's "Side Navigation with Wipe Effect" (MIT), three panels wipe in from the left, deepest last
gsap.registerPlugin(CustomEase);
const MAIN_EASE = CustomEase.create('osmo-main', '0.65, 0.01, 0.05, 0.99');
// Blue (experience) and violet (education) wipe in ahead of the page-navy panel
const PANELS = ['#2563eb', '#4f46e5', '#060b16'];
const num = (i: number) => String(i + 1).padStart(2, '0');
const SOCIALS = [
  ['GitHub', 'https://github.com/Rishi8078'],
  ['LinkedIn', 'https://linkedin.com/in/rishib-iyapady'],
  ['Email', 'mailto:rishibiyapady@gmail.com'],
];

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const activeSection = useActiveSection();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  // Osmo's open/close timelines, run whenever the menu state flips
  const navRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    const nav = navRef.current!, btn = buttonRef.current!;
    const q = gsap.utils.selector(nav), [barTop, barBottom] = btn.querySelectorAll('[data-menu-bar]');
    const d = { ease: MAIN_EASE, duration: 0.7 };
    if (!tl.current) { tl.current = gsap.timeline({ defaults: d }); gsap.set(nav, { display: 'none' }); return; }
    // ponytail: reduced motion just plays the same timeline 20x faster
    tl.current.timeScale(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 20 : 1);
    if (isMenuOpen) {
      tl.current.clear()
        .set(nav, { display: 'block' })
        .set(q('[data-menu]'), { xPercent: 0 }, '<')
        .to(barTop, { y: 3.75, rotate: 45 })
        .to(barBottom, { y: -3.75, rotate: -45 }, '<')
        .fromTo(q('[data-overlay]'), { autoAlpha: 0 }, { autoAlpha: 1 }, '<')
        .fromTo(q('[data-panel]'), { xPercent: -101 }, { xPercent: 0, stagger: 0.12, duration: 0.575 }, '<')
        .fromTo(q('[data-link]'), { yPercent: 140, rotate: 10 }, { yPercent: 0, rotate: 0, stagger: 0.05 }, '<+=0.35')
        .fromTo(q('[data-menu-fade]'), { autoAlpha: 0, yPercent: 50 }, { autoAlpha: 1, yPercent: 0, stagger: 0.04 }, '<+=0.2');
    } else {
      tl.current.clear()
        .to(q('[data-overlay]'), { autoAlpha: 0 })
        .to(q('[data-menu]'), { xPercent: -120 }, '<')
        .to([barTop, barBottom], { y: 0, rotate: 0 }, '<')
        .set(nav, { display: 'none' });
    }
  }, [isMenuOpen]);

  const isActive = (section: string) => {
    if (section === 'background') return location.pathname === '/background';
    if (section === 'hobbies' && !isHome && (location.pathname === '/photography' || location.pathname === '/music')) return true;
    return isHome && activeSection === section;
  };

  const navLinkProps = (sec: string) => {
    if (sec === 'background') return { as: Link as any, to: '/background' };
    if (isHome) {
      return { as: 'a' as const, href: `#${sec}` };
    }
    return { as: Link as any, to: '/', state: { scrollTo: sec } };
  };


  return (
    <>
      {/* Mobile/Tablet Menu: wipe-in side panel (GSAP timeline above) */}
      <div className="lg:hidden">
      <div ref={navRef} className="fixed inset-0 z-[100]">
        <div data-overlay className="absolute inset-0 bg-black/50" onClick={() => setIsMenuOpen(false)} />
        <nav
          data-menu
          aria-label="Site"
          className="relative mr-auto flex h-full w-full flex-col justify-between gap-16 overflow-y-auto pb-10 pt-28 sm:w-[30rem]"
        >
          {PANELS.map((bg, i) => (
            <div key={bg} data-panel className="absolute inset-0 overflow-hidden sm:rounded-r-2xl" style={{ backgroundColor: bg }}>
              {i === PANELS.length - 1 && (
                <>
                  <div className="absolute -left-40 top-1/3 h-[28rem] w-[28rem] rounded-full bg-blue-700/20 blur-[110px]" />
                  <div
                    className="absolute inset-0 opacity-[0.05]"
                    style={{
                      backgroundImage: 'linear-gradient(to right, rgb(117,113,113) 1px, transparent 1px), linear-gradient(to bottom, rgb(117,113,113) 1px, transparent 1px)',
                      backgroundSize: '40px 40px',
                    }}
                  />
                </>
              )}
            </div>
          ))}
          <ul className="relative">
            {menuSections.map((sec, i) => {
              const { as: Comp, ...linkProps } = navLinkProps(sec);
              return (
                <li key={sec} className="overflow-hidden">
                  <Comp
                    {...linkProps}
                    data-link
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={isActive(sec) ? 'page' : undefined}
                    className={`wipe-link relative flex items-baseline gap-4 px-6 py-3 sm:px-8 ${isActive(sec) ? 'text-white' : 'text-white/45'}`}
                  >
                    <span className={`relative z-10 w-5 font-mono text-xs ${isActive(sec) ? 'text-blue-400' : 'text-white/35'}`}>{num(i)}</span>
                    <span className="relative z-10 block overflow-hidden font-pixel text-[1.75rem] uppercase leading-[1.1] sm:text-4xl">
                      <span className="wipe-link__heading block">{sec}</span>
                    </span>
                    {isActive(sec) && <span aria-hidden="true" className="relative z-10 h-2 w-2 self-center bg-blue-400" />}
                    <span aria-hidden="true" className="wipe-link__bg absolute inset-0 bg-blue-500/15" />
                  </Comp>
                </li>
              );
            })}
          </ul>
          <div className="relative flex flex-col gap-6 px-6 sm:px-8">
            <div data-menu-fade className="flex items-center gap-3">
              <img src="/img/avatar.webp" alt="" className="h-11 w-11 rounded-full border border-white/20 object-cover" />
              <div>
                <p className="font-display text-sm font-semibold text-white/90">Rishib Iyapady</p>
                <p className="text-xs text-white/50">Embedded systems and robotics, Hamburg</p>
              </div>
            </div>
            <div className="flex gap-6 border-t border-white/10 pt-5">
              {SOCIALS.map(([name, href]) => (
                <a key={name} data-menu-fade href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="font-mono text-xs uppercase tracking-widest text-white/60 transition-colors hover:text-white">
                  {name}
                </a>
              ))}
            </div>
          </div>
        </nav>
      </div>
      </div>

      {/* Desktop Navigation */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="fixed left-0 top-0 z-[101] hidden w-full lg:block"
      >
        {/* Name and résumé pinned to the edges; section links sit in a glass pill in the middle */}
        <div className="relative mt-6 flex h-[52px] items-center justify-between px-10 xl:px-14">
            {isHome ? (
              <a
                href="#intro"
                className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-white/90 transition-colors hover:text-white"
              >
                Rishib
              </a>
            ) : (
              <Link
                to="/"
                className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-white/90 transition-colors hover:text-white"
              >
                Rishib
              </Link>
            )}
            <GlassSurface
              width="auto"
              height={52}
              borderRadius={26}
              backgroundOpacity={0.12}
              distortionScale={-120}
              className="!absolute left-1/2 top-0 -translate-x-1/2"
              style={{ colorScheme: 'dark' }}
            >
              <div className="flex items-center gap-6 px-5">
              {sections.map(sec => {
                const { as: Comp, ...linkProps } = navLinkProps(sec);
                return (
                  <Comp
                    key={sec}
                    {...linkProps}
                    className={`text-sm font-medium tracking-wide transition-colors duration-300 ${isActive(sec) ? 'text-white' : 'text-white/60 hover:text-white/90'}`}
                  >
                    {sec.charAt(0).toUpperCase() + sec.slice(1)}
                  </Comp>
                );
              })}
              </div>
            </GlassSurface>
            <img
              src="/img/avatar.webp"
              alt="Rishib Iyapady"
              className="h-12 w-12 rounded-full border border-white/20 object-cover shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)]"
            />
        </div>
      </motion.nav>

      {/* Mobile Top Bar */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className={`lg:hidden fixed top-0 left-0 right-0 z-[101] flex items-center justify-between px-5 py-4 transition duration-500 ${isScrolled || isMenuOpen || !isHome ? 'border-b border-white/10 bg-[#040810]/70 backdrop-blur-md' : 'bg-transparent'}`}
      >
        <button
          ref={buttonRef}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          className="-ml-2 flex h-11 w-11 flex-col items-center justify-center gap-[6px] text-white/80 transition-colors hover:text-white"
        >
          <span aria-hidden="true" data-menu-bar className="h-[1.5px] w-5 rounded-full bg-current" />
          <span aria-hidden="true" data-menu-bar className="h-[1.5px] w-5 rounded-full bg-current" />
        </button>
        <Link to="/" state={{ scrollTo: 'intro' }} aria-label="Home" onClick={() => setIsMenuOpen(false)}>
          <img src="/img/avatar.webp" alt="" className="h-9 w-9 rounded-full border border-white/20 object-cover" />
        </Link>
      </motion.div>
    </>
  );
}