import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import { bandPhotos } from '../data/photos';
import Masonry from '../components/Masonry';

const bandItems = bandPhotos.map(photo => ({
    id: photo.id,
    img: photo.url,
    width: photo.width,
    height: photo.height,
    alt: photo.caption,
}));

export default function MusicPage() {
    // Scroll to top on mount
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, []);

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

            <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-16"
            >
                {/* Navigation */}
                <div className="mb-12">
                    <Link
                        to="/"
                        className="group flex w-11 h-11 items-center justify-center rounded-full bg-white/[0.03] border border-white/20 text-white/60 transition duration-200 hover:bg-white/10 hover:text-white hover:border-white/20 hover:scale-105"
                        aria-label="Back to home"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="transition-transform duration-500 group-hover:-translate-x-0.5"
                        >
                            <path d="M19 12H5" />
                            <path d="M12 19l-7-7 7-7" />
                        </svg>
                    </Link>
                </div>

                {/* Hero Area */}
                <div className="flex flex-col md:flex-row gap-10 md:gap-16 items-start mb-20">
                    {/* Album Art / Singer Profile */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.6 }}
                        className="w-full max-w-[300px] shrink-0"
                    >
                        <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white/5 border border-white/10 shadow-2xl">
                            <img
                                src="/img/IMG_5955.webp"
                                alt="Rishib singing on stage"
                                className="w-full h-full object-cover object-top"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        </div>
                    </motion.div>

                    {/* Details */}
                    <div className="flex flex-col gap-6 pt-4">
                        <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-md self-start">
                            <p className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-white/70">
                                Main Singer / Vocals
                            </p>
                        </div>
                        <div>
                            <h2 className="font-pixel text-4xl sm:text-5xl uppercase tracking-tight text-white/90">
                                The <span className="text-white/60">Sound</span>
                            </h2>
                            <p className="max-w-xl text-white/70 text-[1.05rem] leading-relaxed mt-4">
                                When I'm not writing code, I'm writing melodies. I am the lead singer for an indie-electronic project.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Band Photos */}
                <div className="flex flex-col gap-6">
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-white/80 border-b border-white/10 pb-4">
                        Live
                    </h3>
                    <Masonry
                        items={bandItems}
                        columns="auto"
                        columnWidth={240}
                        gap={16}
                        radius={16}
                        animateFrom="bottom"
                        hoverEffect="zoom"
                        captions="none"
                        lightbox
                    />
                </div>
            </motion.div>
        </div>
    );
}
