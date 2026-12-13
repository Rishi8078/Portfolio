import { useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import { BackgroundFull } from '../components/Background';

export default function BackgroundPage() {
  useLayoutEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, []);
  return (
    <div className="relative min-h-screen bg-[#040810]">
      <Link
        to="/"
        aria-label="Back to home"
        className="absolute left-6 top-28 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.03] text-white/60 transition hover:bg-white/10 hover:text-white sm:left-10 lg:left-16"
      >
        <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 12H5m7 7-7-7 7-7" /></svg>
      </Link>
      <BackgroundFull />
    </div>
  );
}
