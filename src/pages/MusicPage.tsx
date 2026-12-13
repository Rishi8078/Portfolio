import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { bandPhotos } from '../data/photos';
import BounceCards from '../components/BounceCards';
import GlitchHeading from '../components/GlitchHeading';
import { fadeUpVariants } from '../lib/motion';

const bandCards = bandPhotos.map(photo => ({ src: photo.url, alt: photo.caption }));
// The stage photo sits in the middle of the top row and stands out until the first hover.
const singer = { src: '/img/singer.webp', alt: 'Rishib singing on stage' };
const bandRows = [[...bandCards.slice(0, 2), singer, ...bandCards.slice(2, 4)], bandCards.slice(4)];

export default function MusicPage() {
    // Scroll to top on mount
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, []);

    // Bounce Cards takes pixel sizes: fit the fan to the width available (small cards: the photos aren't sharp).
    const liveRef = useRef<HTMLDivElement>(null);
    const [liveW, setLiveW] = useState(0);
    useEffect(() => {
        const el = liveRef.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setLiveW(e.contentRect.width));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const card = liveW < 640 ? 145 : 250;
    const spreadFor = (n: number) => Math.max(0, Math.min(card * 0.9, (liveW - card - 40) / (n - 1)));

    return (
        <div className="min-h-screen bg-[#040810] relative overflow-hidden pt-32 pb-24">
            {/* Background Glow */}
            <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
                <div
                    className="absolute top-1/4 h-[40rem] w-[40rem] rounded-full bg-purple-900/10 blur-[150px]"
                    style={{ animation: 'orb-pulse 10s ease-in-out infinite' }}
                />
            </div>
            <div
                className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
                style={{
                    backgroundImage: 'linear-gradient(to right, rgb(117, 113, 113) 1px, transparent 1px), linear-gradient(to bottom, rgb(117, 113, 113) 1px, transparent .1px)',
                    backgroundSize: '40px 40px',
                }}
            />

            <Link
                to="/"
                aria-label="Back to home"
                className="absolute left-6 top-28 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.03] text-white/60 transition hover:bg-white/10 hover:text-white sm:left-10 lg:left-16"
            >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 12H5m7 7-7-7 7-7" /></svg>
            </Link>

            <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-16"
            >

                {/* Heading: same layout as /background */}
                <motion.div
                    variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.15 } } }}
                    initial="hidden"
                    animate="visible"
                    className="mx-auto mb-16 flex max-w-4xl flex-col items-center justify-center text-center sm:mb-24"
                >
                    <GlitchHeading variants={fadeUpVariants} dataText="MUSIC & BAND" className="section-heading-glow font-pixel text-[3rem] uppercase leading-[0.85] tracking-tight text-white sm:text-[4.5rem] md:text-[6rem] lg:text-[7.5rem]">
                        Music &<br />
                        <span className="text-white/60">Band</span>
                    </GlitchHeading>
                    <motion.p variants={fadeUpVariants} className="mt-8 max-w-xl text-[1.05rem] leading-relaxed text-white/70">
                        I sing lead in a band.
                    </motion.p>
                </motion.div>

                {/* Band Photos */}
                <div className="flex flex-col gap-6">
                    <div ref={liveRef} className="w-full">
                        {liveW > 0 && bandRows.map((row, i) => (
                            <BounceCards
                                key={i}
                                images={row}
                                containerWidth="100%"
                                containerHeight={card + (i === 0 ? 100 : 60)}
                                featured={i === 0 ? 2 : -1}
                                cardSize={card}
                                spread={spreadFor(row.length)}
                                rotation={8}
                                pushDistance={card * 0.55}
                                hoverScale={1.04}
                                borderWidth={3}
                                borderColor="rgba(255,255,255,0.85)"
                                radius={16}
                            />
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
