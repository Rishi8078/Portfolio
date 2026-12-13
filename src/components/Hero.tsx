import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { EASE_OUT } from '../lib/motion';
import GridMotion from './GridMotion';

// 10 distinct project tiles, pre-cropped to 1000px in public/img/wall.
// 4 rows: some tiles repeat (accepted).
const wallItems = Array.from({ length: 10 }, (_, i) => `/img/wall/${String(i + 1).padStart(2, '0')}.webp`);

const tickerItems = [
  'EMBEDDED SYSTEMS',
  'EDGE COMPUTING',
  'ROBOTICS & AUTOMATION',
  'TINYML',
  'IOT PROTOCOLS',
  'MICROELECTRONICS',
];

// Heading lines rise, then the paragraph and buttons follow.
const T = { heading: 0.1, rest: 0.6 };

export default function Hero() {
  const reduce = useReducedMotion();
  const start = reduce ? false : 'hidden';

  return (
    <section id="intro" className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#040810]">
      {/* Drifting wall of project and photography tiles, kept dim behind the text */}
      <GridMotion
        items={wallItems}
        rows={4}
        aspectRatio={1.4}
        gap={14}
        radius={14}
        angle={-12}
        speed={14}
        parallax={0.35}
        spotlight={0.5}
        dim={0.45}
        grayscale
        fade={0.6}
        tileColor="#0a1120"
        className="!absolute inset-0 opacity-80"
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(4,8,16,0.95)_0%,rgba(4,8,16,0.75)_35%,rgba(4,8,16,0.15)_75%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#040810_100%)]" />


      <div className="relative z-10 flex w-full flex-1 items-end px-6 pb-36 pt-28 sm:px-10 sm:pb-40 lg:px-16">
        <div className="flex flex-col items-start text-left">
          <h1 className="section-heading-glow font-pixel text-[3rem] uppercase leading-[0.85] tracking-tight text-white sm:text-[4.5rem] md:text-[6rem] xl:text-[7.5rem]">
            {['Rishib', 'Iyapady'].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className={`block ${i === 1 ? 'text-white/60' : ''}`}
                  initial={start}
                  animate="visible"
                  variants={{ hidden: { y: '105%' }, visible: { y: 0 } }}
                  transition={{ duration: 0.8, delay: T.heading + i * 0.15, ease: EASE_OUT }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={start}
            animate="visible"
            variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.8, delay: T.rest, ease: EASE_OUT }}
            className="flex flex-col items-start"
          >
            <p className="mt-8 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base md:text-lg">
              I design circuit boards, write firmware, and build robots that run their own AI.
            </p>

            <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row">
              <a
                href="#work"
                className="group relative flex items-center justify-center overflow-hidden rounded-full bg-white px-8 py-4 text-xs font-bold uppercase tracking-[0.15em] text-black transition-transform hover:scale-105"
              >
                <span className="relative z-10">Explore Work</span>
                <div className="absolute inset-0 z-0 bg-gradient-to-r from-gray-200 to-white opacity-0 transition-opacity group-hover:opacity-100" />
              </a>
              <Link
                to="/background"
                className="group flex items-center justify-center rounded-full border border-white/20 bg-black/20 px-8 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-white/10"
              >
                My Background
              </Link>
            </div>
          </motion.div>
        </div>

      </div>

      {/* Bottom Sleek Ticker */}
      <div className="pointer-events-none absolute bottom-6 z-20 w-full select-none border-t border-white/5 bg-black/50 py-5 backdrop-blur-md sm:bottom-8 sm:py-6">
        <div className="flex w-max font-mono text-xs font-bold uppercase tracking-[0.25em] text-white/55 sm:text-[0.9rem]">
          <div className="flex gap-16 whitespace-nowrap" style={{ animation: 'ticker-scroll 25s linear infinite' }}>
            {[...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems].map((item, index) => (
              <span key={`${item}-${index}`} className="inline-flex items-center gap-16">
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-white/20" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
