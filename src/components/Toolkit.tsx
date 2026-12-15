import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Aurora, FloatingItems } from '../fx/Scenery';
import { Rocket as RocketArt, TOOLKIT_SCENES } from '../fx/Scenes';
import InitiativeForm from './InitiativeForm';
import {
  Rocket,
  Search,
  Users,
  MapPin,
  Briefcase,
  BarChart3
} from 'lucide-react';

export default function Toolkit() {
  const road = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: road, offset: ['start 70%', 'end 60%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const dot = useTransform(grow, (v) => `${Math.min(Math.max(v, 0), 1) * 100}%`);
  const steps = [
    {
      step: '01',
      title: 'Identify Waste Sources',
      desc: 'Conduct a thorough audit of your workspace, local school, or building complex. Catalog which recyclable material flows (PLA plastics, high-density paper, metals) are discarded in highest volume.',
      icon: Search,
      badgeClr: 'bg-green-500/10 text-green-400'
    },
    {
      step: '02',
      title: 'Build Your Team',
      desc: 'Bring together local environmental ambassadors, safety wardens, and volunteers. Define core pickup intervals, assign task leaders, and schedule your launch coordinates.',
      icon: Users,
      badgeClr: 'bg-sky-500/10 text-sky-400'
    },
    {
      step: '03',
      title: 'Create Collection Points',
      desc: 'Deploy clearly color-coded, labeled, and weatherproof collection bins at highly frequented hub locations. Ensure sorting compliance and easy transfer logistics.',
      icon: MapPin,
      badgeClr: 'bg-emerald-500/10 text-emerald-400'
    },
    {
      step: '04',
      title: 'Partner With Recyclers',
      desc: 'Connect your collection volumes to verified municipal recyclers, waste management processors, or ReneweA collection hubs to assure closed-loop processing.',
      icon: Briefcase,
      badgeClr: 'bg-indigo-500/10 text-indigo-400'
    },
    {
      step: '05',
      title: 'Measure Impact',
      desc: 'Log weekly collection values, compute total landfill diversion weights on the platform, and evaluate reductions in carbon footprints to share with community backers.',
      icon: BarChart3,
      badgeClr: 'bg-purple-500/10 text-purple-400'
    }
  ];

  return (
    <div className="bg-slate-950 text-white min-h-screen py-24 sm:py-32 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Decorative macro foliage & biological vein background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <img
          src="https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=1920&q=80"
          alt="Macro green leaf vein bio sustainability backdrop"
          className="w-full h-full object-cover opacity-[0.06] filter saturate-50 contrast-[1.12]"
          style={{ transform: 'translateY(calc(var(--scroll-y, 0px) * 0.12)) scale(1.15)', transformOrigin: 'center center' }}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-slate-950 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-slate-950 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-slate-950 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-slate-950 to-transparent" />
      </div>

      <Aurora />
      <div className="absolute inset-x-0 top-0 h-[620px]"><FloatingItems edges /></div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-24">
        
        {/* HERO HEADER */}
        <div className="text-center space-y-6 max-w-3xl mx-auto relative">
          <div className="hidden lg:block absolute -right-40 xl:-right-52 -top-6 w-32 xl:w-40"><RocketArt /></div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-semibold uppercase tracking-widest"
          >
            <Rocket className="w-3.5 h-3.5 animate-pulse" />
            <span>Launch Guide Accelerator</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-black font-heading tracking-tighter leading-[1.08]"
          >
            Start Your Recycling Initiative
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-400"
          >
            Everything you need to launch, organize, and monitor a successful localized waste collection program. Empower your crew with industrial-grade efficiency.
          </motion.p>
        </div>

        {/* ACCELERATOR ROADMAP STEPS (Connected Layout) */}
        <div ref={road} className="space-y-12 max-w-5xl mx-auto relative">
          
          {/* Timeline background linkage line */}
          <div className="absolute left-[34px] md:left-[44px] top-4 bottom-4 w-0.5 bg-slate-800 z-0 hidden sm:block">
            <motion.div className="absolute inset-0 origin-top bg-gradient-to-b from-green-400 via-emerald-500 to-sky-400 shadow-[0_0_14px_#34d399]" style={{ scaleY: grow }} />
            <motion.div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-emerald-200 shadow-[0_0_22px_6px_rgba(52,211,153,.75)]" style={{ top: dot }} />
          </div>

          {steps.map((item, idx) => {
            const Icon = item.icon;
            const Scene = TOOLKIT_SCENES[idx];
            return (
              <motion.div
                key={item.step}
                id={`toolkit_step_${item.step}`}
                data-glow
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                whileHover={{ x: 5 }}
                className="flex flex-wrap md:flex-nowrap items-start md:items-center gap-y-5 space-x-4 sm:space-x-6 md:space-x-8 bg-slate-900/30 hover:bg-slate-900/50 p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-white/5 hover:border-sky-500/20 backdrop-blur-md transition-all duration-300 relative z-10"
              >
                {/* Visual Index bubble */}
                <div className="flex-shrink-0 flex flex-col items-center">
                  <div className="w-12 h-12 sm:w-[52px] sm:h-[52px] md:w-[68px] md:h-[68px] rounded-xl sm:rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-center text-green-400 relative">
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" />
                    <span className="absolute -top-1.5 -right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-800 border border-white/10 text-slate-400">
                      {item.step}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-heading text-white">{item.title}</h3>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 px-2 py-0.5 bg-white/5 rounded-full">
                      Step {item.step}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </div>

                <div className="basis-full md:basis-auto !ml-0 md:!ml-6 md:w-52 shrink-0"><div className="max-w-60 mx-auto"><Scene /></div></div>
              </motion.div>
            );
          })}

        </div>

        <InitiativeForm />

      </div>
    </div>
  );
}
