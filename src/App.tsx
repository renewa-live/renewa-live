import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import ErrorBoundary from './components/ErrorBoundary';
import { AppProvider, useApp, type PageType } from './context/AppContext';
import { MetricsProvider } from './lib/useMetrics';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
import About from './components/About';
import Methods from './components/Methods';
import Toolkit from './components/Toolkit';
import Volunteer from './components/Volunteer';
import Login from './components/Login';

const Admin = lazy(() => import('./admin/Admin'));

const META: Record<PageType, [title: string, description: string]> = {
  home: ['ReneweA | Premium Environmental Sustainability & Recyclable Waste Tracker', 'Track live waste recovery, metrics, and circular economy loops with ReneweA in Hyderabad.'],
  about: ['About Us & Our Mission | ReneweA Circularity Story', "Discover ReneweA's mission to close the loop on material waste in India, and the team behind it."],
  methods: ['Methods of Recycling | ReneweA', 'Learn how plastics, metals, glass, paper, e-waste and organic waste are sorted and recycled.'],
  toolkit: ['Circularity & Waste Sorting Toolkit | ReneweA', 'Five steps to launch a recycling initiative in your school, office or community.'],
  volunteer: ['Volunteer Recruitment & Stewardship | ReneweA India', 'Apply to become a ReneweA volunteer and help with collection drives and school sessions.'],
  login: ['Console Access | ReneweA', 'Sign in to the ReneweA admin console.'],
  admin: ['Admin Console | ReneweA', 'ReneweA admin console.'],
  missing: ['Page not found | ReneweA', 'This page does not exist.'],
};

function Missing() {
  const { setActivePage } = useApp();
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center gap-5 px-6 pt-32">
      <h1 className="text-4xl md:text-5xl font-black">We can’t find that page</h1>
      <p className="text-slate-400">The address may have changed. Everything is in the menu above.</p>
      <button onClick={() => setActivePage('home')} className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 font-bold rounded-xl text-sm">Go to the home page</button>
    </div>
  );
}

const VIEWS: Partial<Record<PageType, () => React.ReactNode>> = { home: Home, about: About, methods: Methods, toolkit: Toolkit, volunteer: Volunteer, login: Login, missing: Missing };

function Site() {
  const { activePage } = useApp();

  useEffect(() => {
    const [title, description] = META[activePage];
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', 'https://renewa.live/' + (activePage === 'home' || activePage === 'missing' ? '' : activePage));
  }, [activePage]);

  useEffect(() => {
    const root = document.documentElement;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scroll = () => root.style.setProperty('--scroll-y', `${window.scrollY}px`);
    const glow = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>('[data-glow]');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--gx', `${e.clientX - r.left}px`);
      card.style.setProperty('--gy', `${e.clientY - r.top}px`);
    };
    // Background photos come from another site. If one is missing, show the plain background.
    const broken = (e: Event) => e.target instanceof HTMLImageElement && (e.target.style.visibility = 'hidden');
    if (!still) window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pointermove', glow, { passive: true });
    document.addEventListener('error', broken, true);
    return () => {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pointermove', glow);
      document.removeEventListener('error', broken, true);
    };
  }, []);

  if (activePage === 'admin') {
    return <Suspense fallback={<p className="p-16 text-center text-slate-400">Opening the console…</p>}><Admin /></Suspense>;
  }
  const View = VIEWS[activePage]!;
  return (
    <div className="flex flex-col min-h-screen bg-slate-950 font-sans selection:bg-green-500/30 selection:text-white relative overflow-x-hidden">
      <Navbar />
      <main className="flex-grow relative z-10">
        <AnimatePresence mode="wait">
          <motion.div key={activePage} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
            <View />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <MetricsProvider>
          <Site />
        </MetricsProvider>
      </AppProvider>
    </MotionConfig>
    </ErrorBoundary>
  );
}
