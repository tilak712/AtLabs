'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { ChevronDown, Copy, Check, FlaskConical } from 'lucide-react';

const MoleculeViewer = dynamic(
  () => import('@/components/three/MoleculeViewer'),
  { ssr: false }
);

// Compound data
const COMPOUNDS = [
  {
    id: 'mk677',
    name: 'MK-677',
    subtitle: 'Ibutamoren',
    description: 'Oral growth hormone secretagogue that mimics ghrelin, stimulating both GH and IGF-1 release. Unlike injectable GH, it preserves natural production while delivering enhanced results.',
    benefits: ['Increased muscle mass', 'Fat loss', 'Better sleep quality', 'Improved recovery'],
    timeline: '4-6 weeks for noticeable effects',
    dose: '10-25mg daily, taken before bed',
    color: '#00ffc8',
    gradient: 'from-cyan-500 to-teal-500',
  },
  {
    id: 'igf1',
    name: 'IGF-1 LR3',
    subtitle: 'Insulin-like Growth Factor',
    description: 'Extended half-life IGF-1 analog (20-30 hours vs 12-15 hours) that directly stimulates muscle growth, enhances protein synthesis, and accelerates tissue repair at the cellular level.',
    benefits: ['Muscle hypertrophy', 'Fat metabolism', 'Tissue repair', 'Anti-aging effects'],
    timeline: '2-4 weeks for visible changes',
    dose: '20-50mcg daily, post-workout',
    color: '#8b5cf6',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    id: 'hgh',
    name: 'HGH',
    subtitle: 'Human Growth Hormone',
    description: 'Master hormone that stimulates growth, cell reproduction, and regeneration. Affects nearly every tissue in the body, driving muscle growth, fat loss, and recovery.',
    benefits: ['Lean muscle gain', 'Fat reduction', 'Skin quality', 'Joint health'],
    timeline: '2-3 months for full benefits',
    dose: '2-4 IU daily, 5 days on 2 off',
    color: '#10b981',
    gradient: 'from-emerald-500 to-green-500',
  },
  {
    id: 'bpc157',
    name: 'BPC-157',
    subtitle: 'Body Protection Compound',
    description: 'Synthetic peptide derived from gastric juice that accelerates healing of tendons, ligaments, and gut tissue through angiogenesis and collagen synthesis.',
    benefits: ['Tendon repair', 'Gut healing', 'Joint recovery', 'Anti-inflammatory'],
    timeline: '1-2 weeks for injury relief',
    dose: '250-500mcg twice daily',
    color: '#f43f5e',
    gradient: 'from-rose-500 to-pink-500',
  },
  {
    id: 'tb500',
    name: 'TB-500',
    subtitle: 'Thymosin Beta-4',
    description: 'Promotes tissue repair, reduces inflammation, and increases flexibility by upregulating actin—a critical protein for cell movement and wound healing.',
    benefits: ['Tissue regeneration', 'Flexibility', 'Injury prevention', 'Faster recovery'],
    timeline: '2-3 weeks for healing effects',
    dose: '2-2.5mg twice weekly',
    color: '#06b6d4',
    gradient: 'from-cyan-500 to-blue-500',
  },
  {
    id: 'cjc1295',
    name: 'CJC-1295 / Ipamorelin',
    subtitle: 'GH Secretagogue Stack',
    description: 'Synergistic growth hormone releasing hormone analog stack. CJC-1295 extends the GH pulse while Ipamorelin amplifies it cleanly without cortisol or prolactin spikes.',
    benefits: ['GH optimization', 'Fat loss', 'Deep sleep', 'Tissue repair'],
    timeline: '4-6 weeks for results',
    dose: '100mcg each, before bed',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-500',
  },
];

// Progress indicator
function ProgressDots({ current, total, colors }: { current: number; total: number; colors: string[] }) {
  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3 hidden lg:flex">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full"
          animate={{
            scale: current === i ? 1.5 : 1,
            backgroundColor: current === i ? colors[i] : 'rgba(255,255,255,0.2)',
          }}
          transition={{ duration: 0.3 }}
        />
      ))}
    </div>
  );
}

// Individual compound section
function CompoundSection({ 
  compound, 
  index,
  isActive 
}: { 
  compound: typeof COMPOUNDS[0]; 
  index: number;
  isActive: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('atlabs0');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-6 py-20"
      style={{ scrollSnapAlign: 'start' }}
    >
      <div className="max-w-6xl w-full mx-auto grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        {/* 3D Molecule */}
        <motion.div 
          className="relative h-[40vh] lg:h-[60vh] order-1 lg:order-1"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={isActive ? { opacity: 1, scale: 1 } : { opacity: 0.3, scale: 0.9 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {/* Glow background */}
          <div 
            className="absolute inset-0 opacity-30 blur-3xl"
            style={{ 
              background: `radial-gradient(circle, ${compound.color}40 0%, transparent 70%)` 
            }}
          />
          
          {/* Molecule canvas */}
          <div className="relative w-full h-full">
            <MoleculeViewer compoundId={compound.id} />
          </div>
        </motion.div>

        {/* Compound info */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={isActive ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
          className="space-y-5 order-2 lg:order-2"
        >
          {/* Title */}
          <div>
            <motion.p 
              className="text-tiny font-medium mb-2"
              style={{ color: compound.color }}
            >
              {compound.subtitle}
            </motion.p>
            <h2 className="text-headline text-white">{compound.name}</h2>
          </div>

          {/* Description */}
          <p className="text-body text-gray-400 leading-relaxed max-w-lg">
            {compound.description}
          </p>

          {/* Benefits */}
          <div className="flex flex-wrap gap-2">
            {compound.benefits.map((benefit, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isActive ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                transition={{ delay: 0.2 + i * 0.05, duration: 0.3 }}
                className="px-3 py-1.5 rounded-full text-sm bg-white/5 border border-white/10 text-gray-300"
              >
                {benefit}
              </motion.span>
            ))}
          </div>

          {/* Timeline & Dose */}
          <div className="grid grid-cols-2 gap-3">
            <div className="card-apple p-4">
              <p className="text-tiny text-gray-500 mb-1">Timeline</p>
              <p className="text-body text-white font-medium">{compound.timeline}</p>
            </div>
            <div className="card-apple p-4">
              <p className="text-tiny text-gray-500 mb-1">Standard Dose</p>
              <p className="text-body text-white font-medium">{compound.dose}</p>
            </div>
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="relative"
          >
            <div 
              className="absolute -inset-1 rounded-2xl opacity-50 blur-lg"
              style={{ background: `linear-gradient(135deg, ${compound.color}60, transparent)` }}
            />
            <div className="relative p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-caption text-gray-400">Get it from</p>
                  <p className="text-lg font-semibold text-white">atlabs0 on Snapchat</p>
                </div>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 rounded-xl bg-white text-black font-medium hover:bg-gray-100 transition-colors flex items-center gap-2 flex-shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

// Header
function Header() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center pt-16 pb-8 px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <FlaskConical className="w-10 h-10 mx-auto mb-4 text-cyan-400" />
        <h1 className="text-display text-gradient-white mb-3">Compounds</h1>
        <p className="text-body text-gray-400 max-w-md mx-auto">
          Explore the molecular structures of research compounds. 
          Scroll to discover each one.
        </p>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="mt-6"
      >
        <ChevronDown className="w-6 h-6 mx-auto text-gray-500 animate-bounce" />
      </motion.div>
    </motion.div>
  );
}

// Main Compounds Explorer
export function CompoundsExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Track scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const sections = containerRef.current.querySelectorAll('[data-compound-section]');
      const windowHeight = window.innerHeight;
      
      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        
        // Check if section is in view
        if (rect.top < windowHeight * 0.6 && rect.bottom > windowHeight * 0.4) {
          setActiveIndex(index);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const colors = COMPOUNDS.map(c => c.color);

  return (
    <div ref={containerRef} className="min-h-screen bg-black pb-24" style={{ scrollSnapType: 'y proximity' }}>
      <ProgressDots current={activeIndex} total={COMPOUNDS.length} colors={colors} />
      
      <Header />
      
      {COMPOUNDS.map((compound, index) => (
        <div key={compound.id} data-compound-section>
          <CompoundSection 
            compound={compound} 
            index={index}
            isActive={activeIndex === index}
          />
        </div>
      ))}
    </div>
  );
}

export default CompoundsExplorer;
