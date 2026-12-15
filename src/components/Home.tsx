import React, { useEffect, useState, useRef } from 'react';
import Particles from '../fx/Particles';
import { Aurora, FloatingItems, Tree, Truck, Wave } from '../fx/Scenery';
import { VALUE_SCENES } from '../fx/Scenes';
import Journey from './Journey';
import { useApp } from '../context/AppContext';
import { useMetrics } from '../lib/useMetrics';
import { motion, AnimatePresence, useInView, useMotionValue, useReducedMotion, useSpring, type Variants } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  GraduationCap,
  Leaf,
  Maximize2,
  Sparkles,
  Sprout,
  Trash2,
  TreePine,
  TrendingUp,
  Users,
  X
} from 'lucide-react';

const carouselImages: { url: string; label: string; caption: string; position?: string; note?: string }[] = [
  {
    url: "/images/recognition.webp",
    label: "Recognition by nationwide recycling initiatives",
    caption: "Certificates of appreciation from ITC's WOW - Well Being Out of Waste initiative.",
    position: "50% 88%",
    note: "Certificates from ITC WOW."
  },
  {
    url: "/images/school-event.webp",
    label: "Educational event at government school",
    caption: "Talking with students about sorting and recycling waste.",
    position: "50% 35%",
    note: "Recycling session at school."
  },
  {
    url: "/images/sacks.webp",
    label: "Regional Hub Batching",
    caption: "Live classified recovery sacks staged at Deccan Hub for verified secondary processing loops."
  },
  {
    url: "/images/sorting.webp",
    label: "Metal Scrap Sorting",
    caption: "Manual grade segregation of ferrous and non-ferrous alloys ensuring high purity smelting batches."
  },
  {
    url: "/images/batching.webp",
    label: "Scrap Containerization",
    caption: "Staging dense industrial metal cuts into standardized crates for zero-loss circular logistics."
  },
  {
    url: "/images/floor.webp",
    label: "Floor Sorting & Density Batching",
    caption: "Physical separation of heavy-gauge plates and cutouts directly at depot processing grounds."
  },
  {
    url: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80",
    label: "Soil Regeneration",
    caption: "Verified compostable organic soil enrichment derived from clean municipal bio-waste."
  },
  {
    url: "https://images.unsplash.com/photo-1595275312706-e81215a3b925?auto=format&fit=crop&w=800&q=80",
    label: "Glass & Recovery",
    caption: "Color-graded post-consumer glass prepared for low-emission smelting loops."
  },
  {
    url: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
    label: "Carbon Sink Protection",
    caption: "Preserving intact micro-climates by scaling certified recycled post-consumer fiber streams."
  },
  {
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    label: "Ocean Preservation",
    caption: "Proactive high-density plastic diversion intercepts waste upstream of sensitive marine channels."
  }
];

const hubGalleryPhotos: { id: string; url: string; title: string; category: string; metrics: string; description: string; location: string; position?: string; event?: boolean }[] = [
  {
    id: 'recognition',
    url: '/images/recognition.webp',
    title: 'Recognition by nationwide recycling initiatives',
    category: 'Recognition',
    metrics: 'Certificates of Appreciation',
    description: "Certificates of appreciation from ITC's WOW - Well Being Out of Waste initiative, for contributing dry recyclable waste.",
    location: 'Hyderabad',
    position: '50% 94%',
    event: true
  },
  {
    id: 'school-event',
    url: '/images/school-event.webp',
    title: 'Educational event at government school',
    category: 'Education',
    metrics: 'Student Session',
    description: 'Our team talking with students at a government school about sorting and recycling waste.',
    location: 'Government School',
    position: '50% 35%',
    event: true
  },
  {
    id: 'sack-batching',
    url: '/images/sacks.webp',
    title: 'Regional Hub Aggregation & Segregated Storage Sacks',
    category: 'Deccan Sorting Facility',
    metrics: '850+ KG Classified Polymers & Organics',
    description: 'Batches of classified recyclable materials sorted into specialized breathable storage sacks, staged for final weight verification before transfer to certified circular processors.',
    location: 'Telangana Central Hub'
  },
  {
    id: 'metal-inspection',
    url: '/images/sorting.webp',
    title: 'Precision Metal Scrap Sorting & Grade Verification',
    category: 'Mechanical Workshop Depot',
    metrics: 'Ferrous & Non-Ferrous Alloys',
    description: 'Manual grade verification and contaminant removal of collected industrial and architectural metal cuts prior to smelting and casting.',
    location: 'Workshop Segregation Unit'
  },
  {
    id: 'metal-batching',
    url: '/images/batching.webp',
    title: 'Workshop Scrap Batching & Containerization',
    category: 'Material Preparation Floor',
    metrics: 'High-Density Steel & Iron Offcuts',
    description: 'Staging dense metal cutouts into standardized logistics crates for transport to secondary re-rolling plants.',
    location: 'Material Handling Bay'
  },
  {
    id: 'floor-segregation',
    url: '/images/floor.webp',
    title: 'Floor Segregation & Physical Density Sorting',
    category: 'Depot Sorting Ground',
    metrics: 'Structural Scrap Segregation',
    description: 'Comprehensive physical separation of heavy-gauge scrap plates directly on the workshop floor, separating structural iron from secondary offcuts.',
    location: 'Heavy Depot Processing Floor'
  }
];


// Detailed animated helper for real-time numerical counters triggered on scroll
function AnimatedCounter({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const previousValueRef = useRef(0);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (!isInView) return;

    const start = hasStartedRef.current ? previousValueRef.current : 0;
    const end = value;

    previousValueRef.current = value;
    hasStartedRef.current = true;

    if (start === end) {
      setDisplayValue(end);
      return;
    }

    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // cubic-bezier(0.16, 1, 0.3, 1) easeOutExpo style progression
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(start + (end - start) * ease);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration, isInView]);

  return <span ref={ref}>{displayValue.toLocaleString()}</span>;
}

// Detailed animated helper for real-time percentages triggered on scroll
function AnimatedPercentage({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const previousValueRef = useRef(0);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (!isInView) return;

    const start = hasStartedRef.current ? previousValueRef.current : 0;
    const end = value;

    previousValueRef.current = value;
    hasStartedRef.current = true;

    if (start === end) {
      setDisplayValue(end);
      return;
    }

    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // cubic-bezier(0.16, 1, 0.3, 1) easeOutExpo style progression
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = start + (end - start) * ease;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration, isInView]);

  return <span ref={ref}>{displayValue.toFixed(1)}%</span>;
}

// Custom helper for parsing and animating formatted string values (e.g. schools, communities, events)
function StringAnimatedCounter({ value }: { value: string }) {
  // Extract only numbers for the counter
  const cleanNumStr = value.replace(/[^0-9]/g, '');
  const numericVal = parseInt(cleanNumStr) || 0;
  // Get non-numeric characters at the end (e.g. '+')
  const suffix = value.replace(/[0-9,.]/g, '');

  return (
    <>
      <AnimatedCounter value={numericVal} />
      {suffix}
    </>
  );
}

const fadeInUpVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
  }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12
    }
  }
};

export default function Home() {
  const { setActivePage } = useApp();
  const metrics = useMetrics();
  const reduced = useReducedMotion();
  const [slides, setSlides] = useState(carouselImages);
  const tiltX = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });
  const tiltCard = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 14);
    tiltX.set(((e.clientY - r.top) / r.height - 0.5) * -12);
  };
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedHubPhoto, setSelectedHubPhoto] = useState<typeof hubGalleryPhotos[0] | null>(null);
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);
  const galleryScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);
  const slide = slides[currentImageIndex % slides.length];

  // Continuous smooth auto-scrolling ticker loop for hub operations gallery
  useEffect(() => {
    const container = galleryScrollRef.current;
    if (!container || reduced) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    const speed = 0.7; // pixels per frame
    let at = container.scrollLeft;

    const step = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;

      if (!isGalleryHovered) {
        const loop = container.scrollWidth / 2; // the photos are listed twice
        at = (Math.abs(container.scrollLeft - at) > 2 ? container.scrollLeft : at) + (speed * delta) / 16.6;
        if (at >= loop) at -= loop;
        container.scrollLeft = at;
      } else at = container.scrollLeft;
      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isGalleryHovered, reduced]);

  const handleManualGalleryScroll = (direction: 'left' | 'right') => {
    if (galleryScrollRef.current) {
      const scrollOffset = 380;
      galleryScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollOffset : scrollOffset,
        behavior: 'smooth'
      });
    }
  };

  // Calculates percentage safely
  const percentage = Math.min((metrics.currentKg / metrics.targetKg) * 100, 100);

  const dashboardRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const onRoad = useInView(roadRef, { once: true, margin: '-60px' });

  const stats = [
    { 
      value: `${metrics.schoolsCount}`, 
      label: 'Schools Collaborated', 
      icon: GraduationCap, 
      color: 'text-green-400',
      borderColor: 'hover:border-green-500/40',
      glowColor: 'via-green-500/10',
      bgImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=80' 
    },
    { 
      value: `${metrics.eventsCount}`, 
      label: 'Events Hosted', 
      icon: Calendar, 
      color: 'text-teal-400',
      borderColor: 'hover:border-teal-500/40',
      glowColor: 'via-teal-500/10',
      bgImage: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80' 
    },
    { 
      value: `${metrics.volunteersCount}`, 
      label: 'Active Volunteers', 
      icon: Users, 
      color: 'text-sky-400',
      borderColor: 'hover:border-sky-500/40',
      glowColor: 'via-sky-500/10',
      bgImage: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=600&q=80' 
    },
    { 
      value: `${metrics.communitiesCount}`, 
      label: 'Communities Collaborated', 
      icon: Globe, 
      color: 'text-emerald-400',
      borderColor: 'hover:border-emerald-500/40',
      glowColor: 'via-emerald-500/10',
      bgImage: 'https://images.unsplash.com/photo-1416339306562-f3d12fefd36f?auto=format&fit=crop&w=600&q=80' 
    }
  ];

  const valueCards = [
    {
      title: 'Reduce Waste',
      description: 'Optimize diversion rates and scale local sorting networks to prevent plastics, heavy metals, and organic material from impacting oceans and landfill reservoirs.',
      icon: Trash2,
      accent: 'border-green-500/20 group-hover:border-green-500/60',
      bgGlow: 'group-hover:bg-green-500/10',
      bgImage: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=850&q=80'
    },
    {
      title: 'Protect Nature',
      description: 'Safeguard sensitive regional eco-systems, preserve ancient forests, and reduce biodiversity loss by replacing virgin manufacturing demands with certified recycled sources.',
      icon: TreePine,
      accent: 'border-emerald-500/20 group-hover:border-emerald-500/60',
      bgGlow: 'group-hover:bg-emerald-500/10',
      bgImage: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=850&q=80'
    },
    {
      title: 'Create Impact',
      description: 'Deploy actionable tools and educational curricula that enable citizen-pioneers, local businesses, and municipal bodies to spark permanent, measurable community transformations.',
      icon: Users,
      accent: 'border-sky-500/20 group-hover:border-sky-500/60',
      bgGlow: 'group-hover:bg-sky-500/10',
      bgImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=850&q=80'
    }
  ];

  const isMilestoneReached = (threshold: number) => {
    return metrics.currentKg >= threshold;
  };

  // Dynamically generate 10 milestones evenly spaced up to metrics.targetKg
  const milestones = React.useMemo(() => {
    const list: { kg: number; label: string }[] = [];
    const numMilestones = 10;
    const step = metrics.targetKg / numMilestones;
    for (let i = 1; i <= numMilestones; i++) {
      const value = Math.round(step * i);
      list.push({
        kg: value,
        label: value >= 1000 ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : `${value}`
      });
    }
    return list;
  }, [metrics.targetKg]);

  const scrollDown = () => {
    document.getElementById('impact-dashboard')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative bg-slate-950 text-white min-h-screen">
      
      {/* BACKGROUND EFFECTS */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] rounded-full bg-green-500/10 blur-[120px]" />
        <div className="absolute bottom-[20%] right-[5%] w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute top-[60%] left-[40%] w-[350px] h-[350px] rounded-full bg-sky-500/5 blur-[120px]" />
      </div>

      {/* HERO SECTION */}
      <section
        id="hero_section"
        className="relative min-h-screen flex flex-col justify-center items-center px-6 overflow-hidden pt-[110px] pb-28 lg:pt-[90px] lg:pb-0 border-b border-white/5"
      >
        {/* Beautiful high-end environmental & recyclable banner image backdrop for Hero */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1920&q=80"
            alt="Young green plant sprout and eco recycling environment"
            className="w-full h-full object-cover opacity-[0.16] mix-blend-lighten filter saturate-[0.85] contrast-[1.12]"
            style={{ transform: 'translateY(calc(var(--scroll-y, 0px) * 0.16)) scale(1.15)', transformOrigin: 'center center' }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-slate-950 to-transparent" />
          <div className="absolute inset-0 bg-slate-950/20" />
        </div>

        <Aurora />
        <FloatingItems />

        {/* Floating eco elements styled via framer motion */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
          <motion.div
            animate={{
              y: [0, -25, 0],
              rotate: [0, 10, -10, 0],
              scale: [1, 1.05, 1],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-[18%] left-[15%] text-green-500/40"
          >
            <Leaf className="w-10 h-10" />
          </motion.div>

          <motion.div
            animate={{
              y: [0, 30, 0],
              rotate: [0, -15, 15, 0],
              scale: [1, 0.95, 1],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute bottom-[20%] left-[12%] text-emerald-500/30"
          >
            <Sprout className="w-12 h-12" />
          </motion.div>

          <motion.div
            animate={{
              y: [0, -35, 0],
              rotate: [0, 8, -8, 0],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
            className="absolute top-[25%] right-[14%] text-sky-400/30"
          >
            <Leaf className="w-8 h-8" />
          </motion.div>

          <motion.div
            animate={{
              y: [0, 25, 0],
              x: [0, 10, -10, 0],
            }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute bottom-[25%] right-[18%] text-green-400/25"
          >
            <TreePine className="w-11 h-11" />
          </motion.div>
        </div>

        {/* Ambient background decoration - Apple style circle */}
        <div className="absolute w-[600px] h-[600px] bg-emerald-500/10 rounded-full border border-emerald-500/10 blur-xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 scale-75 animate-pulse memory-safe"></div>

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center px-4 md:px-6">
          
          {/* Left Column: Descriptive Context and Call to Actions */}
          <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
            
            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white text-emerald-950 border border-emerald-300 shadow-xl shadow-green-950/10"
            >
              
              <span className="text-xs font-bold tracking-wider uppercase">
                A Dedicated Circular Initiative
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="space-y-4"
            >
              <span className="text-xs font-black tracking-widest uppercase text-emerald-400 block tracking-widest leading-none">
                RENEWEA / SUSTAINABILITY UNIT
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-[1.08] text-white">
                {['Transforming', 'waste', 'into', 'a', 'sustainable', 'future'].map((word, i) => (
                  <React.Fragment key={word}>
                    <motion.span
                      className={`inline-block relative ${word === 'sustainable' ? 'text-green-400 font-serif italic tracking-wide font-medium' : ''}`}
                      initial={{ opacity: 0, y: 42, rotateX: -70 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{ duration: 0.8, delay: 0.15 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {word}
                      {word === 'sustainable' && (
                        <svg viewBox="0 0 300 26" className="fx-vine absolute left-0 top-[88%] w-full overflow-visible" aria-hidden="true">
                          <path d="M4 16c40-14 76 10 118 0s80-12 118-2 40 4 54-4" pathLength="100" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
                          {[[62, 11], [128, 14], [196, 8], [262, 14]].map(([x, y], k) => (
                            <g key={x} style={{ animationDelay: `${1.5 + k * 0.25}s` }}>
                              <path transform={`translate(${x} ${y}) scale(1 ${k % 2 ? 1 : -1})`} d="M0 0C4 11 14 14 23 11 21 2 10-3 0 0z" fill={k % 2 ? '#4ade80' : '#16a34a'} style={{ strokeDasharray: 'none', animation: 'none' }} />
                            </g>
                          ))}
                        </svg>
                      )}
                    </motion.span>{' '}
                  </React.Fragment>
                ))}
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-base md:text-lg text-slate-300 font-sans font-medium leading-relaxed max-w-xl"
            >
              We are empowering local communities through verified, responsible recycling loops, smart waste collection registries, and targeted environmental activities. Together, we close the loop.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2 w-full sm:w-auto"
            >
              <button
                id="hero_join_btn"
                onClick={() => setActivePage('volunteer')}
                className="px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-xl shadow-green-950/30 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center space-x-2 text-sm"
              >
                <span>Take Part In Initiative</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                id="hero_learn_btn"
                onClick={scrollDown}
                className="px-6 py-4 bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer text-sm font-medium flex items-center justify-center"
              >
                Explore Active Dashboard
              </button>
            </motion.div>
          </div>

          {/* Right Column: Premium Framed Card Image with Badging */}
          <div className="lg:col-span-5 flex justify-center items-center w-full relative" onPointerMove={tiltCard} onPointerLeave={() => { tiltX.set(0); tiltY.set(0); }}>
            <Particles shape="loop" count={9600} zoom={0.385} size={1.1} className="absolute -z-10 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] lg:w-[980px] lg:h-[980px] max-w-none" />
            <motion.div
              style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1000 }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.2 }}
              className="group relative w-full max-w-[490px] aspect-[4/3] rounded-[2rem] border-[4px] border-white/95 p-1 bg-slate-950/40 shadow-2xl shadow-black/80 overflow-visible"
            >
              {/* Floating "Active Quota" sticker on left top, showing the current dynamic status label */}
              <div className="absolute -top-7 -left-5 z-25 bg-white text-slate-900 px-5 py-4 rounded-2xl shadow-2xl border border-slate-100 max-w-[210px] space-y-1 text-left select-none pointer-events-none">
                <div className="flex items-center space-x-1.5 text-emerald-600 text-xs font-black tracking-wider uppercase">
                  <Sprout className="w-4 h-4 text-emerald-500 animate-bounce" />
                  <span>Eco Registry</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentImageIndex}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.25 }}
                    className="text-[11px] text-slate-600 font-medium leading-relaxed font-sans"
                  >
                    {slide.note ?? `Monitoring active regional loops for ${slide.label}.`}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Core Image Wrapper */}
              <div className="w-full h-full rounded-[1.75rem] overflow-hidden relative bg-slate-900">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentImageIndex}
                    src={slide.url}
                    onError={() => setSlides((all) => (all.length > 1 ? all.filter((x) => x.url !== slide.url) : all))}
                    alt={slide.label}
                    style={{ objectPosition: slide.position }}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.6 }}
                    className="absolute inset-0 w-full h-full object-cover filter saturate-[1.12] contrast-[1.08] brightness-[0.85]"
                    referrerPolicy="no-referrer"
                  />
                </AnimatePresence>
                
                {/* Visual shadow overlay inside card */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent z-10 pointer-events-none" />

                {/* Left Arrow Controls (Hover In) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex((prev) => (prev - 1 + slides.length) % slides.length);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 bg-slate-950/85 hover:bg-emerald-600 text-white rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl hover:scale-105 cursor-pointer"
                  title="Previous Slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Right Arrow Controls (Hover In) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex((prev) => (prev + 1) % slides.length);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 bg-slate-950/85 hover:bg-emerald-600 text-white rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl hover:scale-105 cursor-pointer"
                  title="Next Slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Interactive Pagination Dot Indicators */}
                <div className="absolute bottom-[86px] left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-slate-950/70 backdrop-blur-md py-1 px-3 rounded-full border border-white/10">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex(index);
                      }}
                      className={`w-1.5 h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        index === currentImageIndex 
                          ? 'bg-green-400 w-3 shadow-[0_0_8px_rgba(74,222,128,0.5)]' 
                          : 'bg-white/40 hover:bg-white/75'
                      }`}
                      title={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>

                {/* Caption at the bottom */}
                <div className="absolute bottom-4 inset-x-4 bg-slate-950/85 backdrop-blur-md px-4 py-3 rounded-xl border border-white/10 z-20 text-left pointer-events-none select-none min-h-[58px] flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={currentImageIndex}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.3 }}
                      className="text-[11px] text-slate-300 font-sans leading-relaxed"
                    >
                      <span className="text-white font-bold">{slide.label}<span className="hidden sm:inline">:</span></span> <span className="hidden sm:inline">{slide.caption}</span>
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Centered Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-slate-400 flex flex-col items-center space-y-1 text-xs cursor-pointer" onClick={scrollDown}>
          <span className="tracking-widest uppercase font-semibold text-[10px]">Impact Tracker</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="w-5 h-5 text-green-400" />
          </motion.div>
        </div>
      </section>

      {/* LIVE COLLECTION DASHBOARD */}
      <section
        id="impact-dashboard"
        className="py-24 px-6 max-w-7xl mx-auto relative z-10"
      >
        <Aurora className="!-inset-x-[20vw]" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-3 mb-16"
        >
          <div
            className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20"
          >
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
            <span className="text-[11px] font-bold tracking-widest uppercase text-green-400">Live Telemetry Metrics</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-heading">
            Environmental Impact Dashboard
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
            Watch our active recovery process update in real-time as regional hubs recycle plastic, metals, glass and paper daily.
          </p>
        </motion.div>

        {/* Dashboard Box (Glassmorphism Container) */}
        <motion.div
          id="dashboard_data_box"
          ref={dashboardRef}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="fx-border glass-container-dark rounded-3xl p-6 sm:p-8 md:p-12 border border-white/5 relative overflow-hidden backdrop-blur-3xl shadow-2xl"
        >
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#F8FAFC_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

          {/* Top Row: Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 text-center md:text-left relative z-10">
            <div id="stat_current_kg" data-glow className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 relative [&>*]:relative">
              <div className="!absolute inset-0"><Wave level={percentage} /></div>
              <span className="text-slate-400 text-xs font-semibold tracking-wider uppercase block mb-1">Current Collection</span>
              <div className="flex items-baseline justify-center md:justify-start space-x-2">
                <span className="text-4xl md:text-5xl font-black font-heading text-green-400">
                  <AnimatedCounter value={metrics.currentKg} />
                </span>
                <span className="text-lg font-bold text-slate-500">KG</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-2 flex items-center justify-center md:justify-start space-x-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                <span>Redirected from municipal landfill</span>
              </p>
            </div>

            <div id="stat_progress_pct" data-glow className="relative bg-slate-900/40 p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
              <div>
                <span className="text-slate-400 text-xs font-semibold tracking-wider uppercase block mb-1">Target Progress</span>
                <span className="text-4xl md:text-5xl font-black font-heading text-sky-400 block">
                  <AnimatedPercentage value={percentage} />
                </span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 mt-4 overflow-hidden border border-white/5 relative">
                <motion.div
                  key={`top-bar-${percentage}`}
                  className="bg-gradient-to-r from-sky-500 to-indigo-400 h-full rounded-full relative overflow-hidden"
                  initial={{ width: "0%" }}
                  animate={{ width: onRoad ? `${percentage}%` : '0%' }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* Flowing energy particle traversing the progress bar */}
                  <motion.div
                    className="absolute top-0 bottom-0 w-24 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                    initial={{ left: "-6rem" }}
                    animate={{ left: "100%" }}
                    transition={{
                      duration: 2.0,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                  {/* Glowing dynamic tip indicator */}
                  <motion.div 
                    className="absolute right-0 top-0 bottom-0 w-2 bg-white blur-[2px] rounded-full"
                    animate={{ opacity: [0.4, 0.9, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                </motion.div>
              </div>
            </div>

            <div id="stat_target_kg" data-glow className="relative bg-slate-900/40 p-6 rounded-2xl border border-white/5">
              <span className="text-slate-400 text-xs font-semibold tracking-wider uppercase block mb-1">Current Initiative Target</span>
              <div className="flex items-baseline justify-center md:justify-start space-x-2">
                <span className="text-4xl md:text-5xl font-black font-heading text-white">
                  <AnimatedCounter value={metrics.targetKg} />
                </span>
                <span className="text-lg font-bold text-slate-500">KG</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Phase 1 regional quota collection goal
              </p>
            </div>
          </div>

          {/* MAIN ELEMENT: Animated Horizontal Waste Tracker */}
          <div className="space-y-6 relative z-10">
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-slate-400 tracking-wide sm:tracking-wider whitespace-nowrap">
              <span>0 KG</span>
              <span className="text-green-400 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>TARGET MILESTONE CORRIDOR</span>
              </span>
              <span><AnimatedCounter value={metrics.targetKg} /> KG</span>
            </div>

            {/* Tracker Track & Milestone Bullets */}
            <div ref={roadRef} className="relative pt-28 sm:pt-36 pb-10 -mt-2">
              {/* The corridor as a road: trees grow at each milestone and the truck parks at today's total */}
              <div className="absolute inset-x-0 top-0 bottom-[68px] pointer-events-none" aria-hidden="true">
                {milestones.map((m, i) => (
                  <div key={m.kg} className="absolute bottom-0 -translate-x-1/2 w-[8.5%] max-w-[74px]" style={{ left: `${((i + 0.5) / milestones.length) * 100}%` }}>
                    <Tree grown={isMilestoneReached(m.kg)} kind={i} delay={i * 0.16} className="w-full" />
                  </div>
                ))}
              </div>
              <motion.div
                className="absolute bottom-[46px] z-20 -translate-x-[88%] w-20 sm:w-28 pointer-events-none"
                initial={{ left: '0%' }}
                animate={{ left: onRoad ? `${percentage}%` : '0%' }}
                transition={{ duration: 3, ease: [0.3, 0, 0.2, 1] }}
              >
                <Truck className="w-full drop-shadow-[0_8px_16px_rgba(16,185,129,.35)]" />
              </motion.div>
              {/* Outer Slider Line Track background */}
              <div className="absolute bottom-[40px] left-0 right-0 h-2 bg-slate-900 rounded-full border border-white/5"></div>
              
              {/* Green filled active progress track */}
              <motion.div
                id="active_progress_track"
                className="absolute bottom-[40px] left-0 h-2 bg-gradient-to-r from-green-400 via-emerald-500 to-emerald-400 rounded-full shadow-[0_0_15px_rgba(52,211,153,0.6)] overflow-hidden"
                initial={{ width: "0%" }}
                animate={{ width: onRoad ? `${percentage}%` : '0%' }}
                transition={{ duration: 3, ease: [0.3, 0, 0.2, 1] }}
              >
                {/* Flowing energy particle traversing the milestone corridor bar */}
                <motion.div
                  className="absolute top-0 bottom-0 w-32 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12"
                  initial={{ left: "-8rem" }}
                  animate={{ left: "100%" }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
                {/* Visual glow element sliding right on top of the progressive tracker */}
                <motion.div 
                  className="absolute right-0 top-0 bottom-0 w-3 bg-white blur-[3px] rounded-full"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                />
              </motion.div>

              {/* Milestone Pulse nodes along the track */}
              <div className="absolute inset-x-0 bottom-0 h-[88px] flex items-center justify-between pointer-events-none select-none z-10">
                {milestones.map((milestone) => {
                  const reached = isMilestoneReached(milestone.kg);
                  return (
                    <div
                      key={milestone.kg}
                      className="relative flex flex-col items-center"
                      style={{
                        position: 'absolute',
                        left: `${(milestone.kg / metrics.targetKg) * 100}%`,
                        transform: 'translateX(-50%)'
                      }}
                    >
                      {/* Milestone Bullet node with sophisticated glowing ring visual */}
                      <div className="relative origin-bottom scale-[.55] sm:scale-100">
                        {reached && (
                          <motion.div
                            className="absolute -inset-2 rounded-full bg-green-500/25 blur-sm"
                            animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0.8, 0.4] }}
                            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                          />
                        )}

                        <motion.div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all relative z-10 ${
                            reached
                              ? 'bg-green-500 border-green-300 shadow-[0_0_15px_rgba(34,197,94,0.7)] text-slate-950 scale-125'
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}
                          animate={reached ? { scale: [1.2, 1.35, 1.2] } : {}}
                          transition={reached ? { duration: 2, repeat: Infinity, repeatType: 'reverse', ease: "easeInOut" } : {}}
                        >
                          {reached ? (
                            <span className="text-[7.5px] font-black uppercase">ok</span>
                          ) : (
                            <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                          )}
                        </motion.div>
                      </div>

                      {/* Milestone Label */}
                      <span className={`text-[10px] font-semibold mt-3 relative z-10 transition-all ${reached ? 'text-green-400 font-bold drop-shadow-[0_0_8px_rgba(34,197,94,0.3)]' : 'text-slate-500'}`}>
                        {milestone.label}
                      </span>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Feedback system overlay at success */}
            {percentage >= 100 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-300 text-sm text-center font-semibold"
              >
                🎉 Outstanding! The target quota of {metrics.targetKg.toLocaleString()} KG is fully completed and processed! Let's scale our volunteer logistics drives.
              </motion.div>
            )}
          </div>



        </motion.div>
      </section>

      {/* SECTION 1: Why ReneweA (Three Premium Cards) */}
      <section id="why_renewea_section" className="py-24 bg-slate-950/20 border-t border-b border-white/5 relative overflow-hidden">
        {/* Subtle decorative environmental background backdrop */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1920&q=80"
            alt="Nature panorama pattern background"
            className="w-full h-full object-cover opacity-[0.06] filter saturate-[0.5]"
            style={{ transform: 'translateY(calc(var(--scroll-y, 0px) * 0.08)) scale(1.15)', transformOrigin: 'center center' }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-slate-950 to-transparent" />
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-slate-950 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-950 to-transparent" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-center space-y-4 mb-20"
          >
            <span className="text-xs font-bold tracking-widest uppercase text-green-500">Pillar Philosophy</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-heading">
              Why ReneweA exists
            </h2>
            <p className="text-slate-400 max-w-lg mx-auto text-sm md:text-base">
              The modern circular economy requires professional organization, reliable checkpoints, and high stakeholder alignment.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {valueCards.map((card, idx) => {
              const Scene = VALUE_SCENES[idx];
              return (
              <motion.div
                key={idx}
                data-glow
                id={`value_card_${idx}`}
                variants={fadeInUpVariants}
                whileHover={{ y: -10 }}
                className={`group p-8 rounded-2xl bg-slate-950/80 border ${card.accent} backdrop-blur-md transition-all duration-300 flex flex-col justify-between min-h-[320px] relative overflow-hidden`}
              >
                {/* Embedded environmental design background */}
                <div className="absolute inset-0 z-0 overflow-hidden rounded-2xl">
                  <img
                    src={card.bgImage}
                    alt={card.title}
                    className="w-full h-full object-cover opacity-10 saturate-[0.7] brightness-[0.6] group-hover:opacity-25 group-hover:scale-105 transition-all duration-700 pointer-events-none select-none"
                    referrerPolicy="no-referrer"
                  />
                  {/* Absolute core vignette overlay block for readability constraint */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-transparent" />
                </div>

                <div className={`absolute -inset-px rounded-2xl ${card.bgGlow} transition-colors duration-300 pointer-events-none z-10`}></div>
                
                <div className="absolute top-4 right-4 w-44 z-10"><Scene /></div>
                <div className="space-y-4 relative z-20">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-green-400 group-hover:text-green-300 group-hover:scale-105 group-hover:border-white/10 transition-all duration-300">
                    <card.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold font-heading text-white tracking-tight">{card.title}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed group-hover:text-slate-200 transition-colors duration-300">{card.description}</p>
                </div>
              </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* SECTION: Live Hub Operations & Real Sorting Gallery (Scrolling Showcase) */}
      <section id="live_hub_operations" className="py-24 bg-slate-950/40 border-b border-white/5 relative overflow-hidden">
        {/* Subtle radial ambient backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-emerald-500/5 blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10 mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-3"
            >
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Hub In Action</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-300 font-normal">Real-Time Sorting Stream</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-heading text-white">
                Field Operations & Material Recovery
              </h2>
              <p className="text-slate-400 max-w-2xl text-sm md:text-base leading-relaxed">
                Authentic field documentation from our regional collection centers, physical segregation workshops, and classified sack batching yards across Telangana.
              </p>
            </motion.div>

            {/* Scrolling controls */}
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => handleManualGalleryScroll('left')}
                className="w-10 h-10 rounded-xl bg-slate-900 border border-white/10 hover:border-emerald-500/40 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-95"
                title="Scroll left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleManualGalleryScroll('right')}
                className="w-10 h-10 rounded-xl bg-slate-900 border border-white/10 hover:border-emerald-500/40 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-95"
                title="Scroll right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Auto-scrolling Strip */}
        <div
          ref={galleryScrollRef}
          onMouseEnter={() => setIsGalleryHovered(true)}
          onMouseLeave={() => setIsGalleryHovered(false)}
          className="flex space-x-6 overflow-x-auto scrollbar-none px-6 max-w-[100vw] py-4 select-none cursor-grab active:cursor-grabbing"
        >
          {[...hubGalleryPhotos, ...hubGalleryPhotos].map((photo, index) => (
            <motion.div
              key={`${photo.id}-${index}`}
              whileHover={{ y: -6, scale: 1.01 }}
              transition={{ duration: 0.3 }}
              data-glow
              onClick={() => setSelectedHubPhoto(photo)}
              className="flex-shrink-0 w-[310px] sm:w-[360px] md:w-[400px] bg-slate-900/80 rounded-2xl border border-white/10 overflow-hidden shadow-2xl group cursor-pointer transition-all duration-300 hover:border-emerald-500/40 hover:shadow-emerald-500/10"
            >
              {/* Photo viewport */}
              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-950">
                <img
                  src={photo.url}
                  alt={photo.title}
                  style={{ objectPosition: photo.position }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-300" />

                {/* Location badge */}
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/10 text-[10px] font-medium text-slate-300">
                    {photo.location}
                  </span>
                </div>

                {/* Zoom indicator button */}
                <div className="absolute bottom-4 right-4 w-9 h-9 rounded-xl bg-slate-950/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105">
                  <Maximize2 className="w-4 h-4 text-emerald-400" />
                </div>
              </div>

              {/* Photo Info Content */}
              <div className="p-5 space-y-3">
                <h3 className="text-base font-bold text-white font-heading leading-snug group-hover:text-emerald-300 transition-colors line-clamp-2 min-h-[2.75em]">
                  {photo.title}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                  {photo.description}
                </p>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="text-slate-300 font-medium">{photo.metrics}</span>
                  <span className="text-slate-400 font-normal">{photo.category}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Interactive Photo Inspector Modal */}
        <AnimatePresence>
          {selectedHubPhoto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/85 backdrop-blur-xl"
              onClick={() => setSelectedHubPhoto(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl w-full bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
              >
                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setSelectedHubPhoto(null)}
                  className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-slate-950/80 hover:bg-slate-800 text-white flex items-center justify-center border border-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Left: High-resolution picture display */}
                <div className="md:w-3/5 bg-slate-950 flex items-center justify-center relative min-h-[300px] md:min-h-[500px]">
                  <img
                    src={selectedHubPhoto.url}
                    alt={selectedHubPhoto.title}
                    className="w-full h-full object-contain max-h-[80vh]"
                  />
                </div>

                {/* Right: Hub Details Panel */}
                <div className="md:w-2/5 p-6 sm:p-8 flex flex-col justify-between space-y-6 overflow-y-auto">
                  <div className="space-y-4">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                      <span>{selectedHubPhoto.location}</span>
                    </div>

                    <h3 className="text-xl font-extrabold text-white font-heading leading-tight">
                      {selectedHubPhoto.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {selectedHubPhoto.description}
                    </p>

                    <div className="space-y-3 pt-3 border-t border-white/10">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">{selectedHubPhoto.event ? 'Location:' : 'Hub Location:'}</span>
                        <span className="text-white font-semibold">{selectedHubPhoto.location}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">{selectedHubPhoto.event ? 'Type:' : 'Facility Unit:'}</span>
                        <span className="text-white font-semibold">{selectedHubPhoto.category}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">{selectedHubPhoto.event ? 'Details:' : 'Material Classification:'}</span>
                        <span className="text-emerald-400 font-semibold">{selectedHubPhoto.metrics}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">ReneweA Material Loop</span>
                    <button
                      type="button"
                      onClick={() => setSelectedHubPhoto(null)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Close View
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

       {/* SECTION 2: Impact Numbers (Animated counters view) */}
       <section id="metrics_highlight" className="py-24 bg-slate-950 relative">
         <div className="max-w-7xl mx-auto px-6">
           <motion.div
             variants={staggerContainer}
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true, margin: "-100px" }}
             className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
           >
             {stats.map((stat, idx) => (
               <motion.div
                 key={idx}
                 id={`stat_card_row_${idx}`}
                 data-glow
                 variants={fadeInUpVariants}
                 whileHover={{ y: -10, scale: 1.05 }}
                 whileTap={{ scale: 0.98 }}
                 transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                 className={`group relative p-6 md:p-8 bg-slate-900/50 backdrop-blur-md rounded-2xl border border-white/5 ${stat.borderColor} text-center space-y-4 overflow-hidden shadow-2xl transition-all duration-300 cursor-default animate-fade-in`}
               >
                 {/* Beautiful high-end environmental background image with extreme vignette */}
                 <div className="absolute inset-0 z-0 overflow-hidden rounded-2xl">
                   <img
                     src={stat.bgImage}
                     alt={stat.label}
                     className="w-full h-full object-cover opacity-20 saturate-[0.95] brightness-[0.45] group-hover:opacity-35 group-hover:scale-110 transition-all duration-500 pointer-events-none select-none"
                     referrerPolicy="no-referrer"
                   />
                   {/* Premium dark gradient overlay for deep contrast & pristine readability */}
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />
                 </div>

                 {/* Glow backdrop matching the theme */}
                 <div className={`absolute -inset-px rounded-2xl bg-gradient-to-r from-transparent ${stat.glowColor} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10`} />

                 {/* Subtle top horizontal green/emerald glow accent */}
                 <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/0 group-hover:via-emerald-500/50 to-transparent transition-all duration-500 z-10" />

                 {/* Animated status glow/ring inside card on hover */}
                 <div className="relative z-10 w-12 h-12 rounded-xl bg-white/5 border border-white/5 group-hover:border-white/10 group-hover:bg-white/10 mx-auto mt-2 mb-3 flex items-center justify-center transition-all duration-300">
                   <svg viewBox="0 0 80 80" className="absolute -inset-4 w-20 h-20" aria-hidden="true">
                     <circle className="fx-spin fx-slow" cx="40" cy="40" r="37" fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="60 24 8 24" strokeLinecap="round" opacity=".7" />
                     <circle className="fx-ring" style={{ animationDelay: `${idx * 0.6}s` }} cx="40" cy="40" r="26" fill="none" stroke="#38bdf8" />
                   </svg>
                   <stat.icon className={`w-5.5 h-5.5 ${stat.color} group-hover:scale-110 transition-transform duration-300`} />
                 </div>

                 <div className="relative z-10 space-y-1">
                   <h3 className="text-3xl md:text-4xl font-black font-heading text-white tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                     <StringAnimatedCounter value={stat.value} />
                   </h3>
                   <p className="text-[9px] md:text-[10px] lg:text-xs font-black text-slate-400 group-hover:text-amber-300 uppercase tracking-widest leading-relaxed transition-colors duration-300">
                     {stat.label}
                   </p>
                 </div>
               </motion.div>
             ))}
           </motion.div>
         </div>
       </section>

      {/* SECTION 3: Recycling Journey (Beautiful timeline map) */}
      <section id="journey_section" className="py-24 bg-slate-950/20 border-t border-white/5 relative overflow-hidden">
        {/* Environmental stream and nature background backdrop */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=1920&q=80"
            alt="Pristine dynamic river stream water preservation nature backdrop"
            className="w-full h-full object-cover opacity-[0.05] filter saturate-[0.6] contrast-[1.05]"
            style={{ transform: 'translateY(calc(var(--scroll-y, 0px) * 0.1)) scale(1.15)', transformOrigin: 'center center' }}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-slate-950 to-transparent" />
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-slate-950 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-950 to-transparent" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-center space-y-4 mb-4"
          >
            <span className="text-xs font-bold tracking-widest uppercase text-sky-400">Step-By-Step Cycle</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-heading">
              Our Certified Recycling Journey
            </h2>
            <p className="text-slate-400 max-w-lg mx-auto text-sm md:text-base">
              Explore how materials we collect undergo state-of-the-art sorting and reprocessing to enter production loops again.
            </p>
          </motion.div>

          <Journey />
        </div>
      </section>

    </div>
  );
}
