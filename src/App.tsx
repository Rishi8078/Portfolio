import { useState, useEffect, useLayoutEffect, Suspense, lazy, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Loading } from './components/Loading';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { ActiveSectionProvider } from './context/ActiveSectionContext';
import BackgroundTint from './components/BackgroundTint';

const Navigation = lazy(() => import('./components/Navigation'));
const Hero = lazy(() => import('./components/Hero'));
const Work = lazy(() => import('./components/Work'));
const Blog = lazy(() => import('./components/Blog'));
const Contact = lazy(() => import('./components/Contact'));
const Hobbies = lazy(() => import('./components/Hobbies'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const BlogArchivePage = lazy(() => import('./pages/BlogArchivePage'));
const PhotographyPage = lazy(() => import('./pages/PhotographyPage'));
const MusicPage = lazy(() => import('./pages/MusicPage'));
const BackgroundPage = lazy(() => import('./pages/BackgroundPage'));

function HomeSection() {
  return (
    <main>
      <Hero />
      <Work />
      <Blog />
      <Hobbies />
      <Contact />
    </main>
  );
}

function AppContent() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const scrollPositionRef = useRef(0);

  useLayoutEffect(() => {
    if (isHome) {
      const scrollTarget = location.state?.scrollTo;
      if (scrollTarget) {
        requestAnimationFrame(() => {
          const el = document.getElementById(scrollTarget);
          if (el) el.scrollIntoView({ behavior: 'instant' });
        });
      } else if (scrollPositionRef.current > 0) {
        window.scrollTo(0, scrollPositionRef.current);
      }
    } else {
      scrollPositionRef.current = window.scrollY;
      window.scrollTo(0, 0);
    }
  }, [location.key, isHome]);

  return (
    <ActiveSectionProvider isHome={isHome}>
      {isHome && <BackgroundTint />}
      <Navigation />
      <div style={{ display: isHome ? 'block' : 'none' }}>
        <HomeSection />
      </div>
      {!isHome && (
        <Routes>
          <Route path="/post/:id" element={<BlogPost />} />
          <Route path="/blog" element={<BlogArchivePage />} />
          <Route path="/photography" element={<PhotographyPage />} />
          <Route path="/music" element={<MusicPage />} />
          <Route path="/background" element={<BackgroundPage />} />
        </Routes>
      )}
    </ActiveSectionProvider>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    if (!isLoading) setHasLoadedOnce(true);
  }, [isLoading]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <div className="min-h-screen overflow-x-clip bg-[#040810] text-white selection:bg-white/30 transition-colors relative">
          <AnimatePresence>
            {isLoading && !hasLoadedOnce && (
              <Loading setIsLoading={setIsLoading} />
            )}
          </AnimatePresence>

          {(!isLoading || hasLoadedOnce) && (
            <Suspense fallback={null}>
              <motion.div
                key="app-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.2 }}
                className="pb-safe-bottom"
              >
                <AppContent />
              </motion.div>
            </Suspense>
          )}
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}
