import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import GlassSurface from './GlassSurface';
import resume from '../assets/resume.pdf';
import { motion, AnimatePresence } from 'framer-motion';
import { useActiveSection } from '../context/ActiveSectionContext';

const sections = ['intro', 'work', 'background', 'blog', 'hobbies', 'contact'] as const;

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

  const brandLinkProps = isHome
    ? { as: 'a' as const, href: '#intro' }
    : { as: Link as any, to: '/' };

  return (
    <>
      {/* Mobile/Tablet Menu */}
      <AnimatePresence mode="wait">
        {isMenuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ duration: 0.3 }}
            className="lg:hidden fixed top-0 left-0 right-0 h-screen z-[100] bg-[#040810]/95 backdrop-blur-xl"
          >
            <motion.div className="h-full flex flex-col justify-center items-start px-8 pb-8">
              <div className="space-y-6 w-full">
                {sections.map(sec => {
                  const { as: Comp, ...linkProps } = navLinkProps(sec);
                  return (
                    <motion.div
                      key={sec}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.1 }}
                    >
                      <Comp
                        {...linkProps}
                        className={`block font-body text-lg font-medium tracking-wide leading-none py-2 flex items-center gap-3 transition-colors ${isActive(sec) ? 'text-white' : 'text-white/60 hover:text-white/90'}`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {isActive(sec) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white/80 inline-block" />
                        )}
                        <span>{sec.charAt(0).toUpperCase() + sec.slice(1)}</span>
                      </Comp>
                    </motion.div>
                  );
                })}
                <div className="pt-6 mt-4 w-full border-t border-white/10">
                  <a
                    href={resume}
                    download
                    onClick={() => setIsMenuOpen(false)}
                    className="inline-block rounded-full border border-white/10 bg-white/[0.03] px-6 py-2.5 text-sm font-semibold uppercase tracking-[0.08em] text-white/80 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    Resume ↓
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
        {isHome ? (
          <a
            href="#intro"
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white/90"
          >
            Rishib
          </a>
        ) : (
          <Link
            to="/"
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-white/90"
          >
            Rishib
          </Link>
        )}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </motion.div>
    </>
  );
}