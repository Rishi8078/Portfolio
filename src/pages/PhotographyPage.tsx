import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import { galleryPhotos } from '../data/photos';
import GlitchHeading from '../components/GlitchHeading';
import { fadeUpVariants } from '../lib/motion';

export default function PhotographyPage() {
    // Scroll to top on mount
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, []);

    return (
        <div className="min-h-screen bg-[#040810] relative overflow-hidden pt-32 pb-24">
            {/* Background Grid & Glow */}
            <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
                <div
                    className="absolute top-1/4 h-[40rem] w-[40rem] rounded-full bg-blue-900/10 blur-[120px]"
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
                className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-16"
            >
                {/* Heading: same layout as /background */}
                <motion.div
                    variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.15 } } }}
                    initial="hidden"
                    animate="visible"
                    className="mx-auto mb-16 flex max-w-4xl flex-col items-center justify-center text-center sm:mb-24"
                >
                    <GlitchHeading variants={fadeUpVariants} dataText="PHOTOGRAPHY" className="section-heading-glow font-pixel text-[3rem] uppercase leading-[0.85] tracking-tight text-white sm:text-[4.5rem] md:text-[6rem] lg:text-[7.5rem]">
                        Photo<br />
                        <span className="text-white/60">graphy</span>
                    </GlitchHeading>
                    <motion.p variants={fadeUpVariants} className="mt-8 max-w-xl text-[1.05rem] leading-relaxed text-white/70">
                        Photos from my travels, from the Alps and the Dolomites to the Himalayas and the markets of Meghalaya.
                    </motion.p>
                </motion.div>

                {/* Masonry Layout Grid */}
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                    {galleryPhotos.map((photo, index) => (
                        <div
                            key={photo.id}
                            className="group relative overflow-hidden rounded-2xl bg-white/[0.02] border border-white/10 break-inside-avoid"
                        >
                            <div className="relative w-full overflow-hidden">
                                <img
                                    src={photo.url}
                                    alt={photo.caption}
                                    width={photo.width}
                                    height={photo.height}
                                    loading={index < 6 ? 'eager' : 'lazy'}
                                    decoding="async"
                                    className="w-full h-auto object-cover transform transition-transform duration-700 group-hover:scale-105"
                                />

                                {/* Dark Vignette Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#040810]/80 via-transparent to-transparent [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity duration-500" />

                                {/* Caption on hover */}
                                <div className="absolute bottom-0 left-0 right-0 p-6 [@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 transition duration-500">
                                    <span className="font-mono text-xs uppercase tracking-widest text-white/80">
                                        {photo.caption}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
