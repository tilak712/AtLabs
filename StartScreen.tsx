'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronDown, Zap, Dna, Pill, Brain, Heart, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

// Scroll progress hook
function useScrollProgress() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return smoothProgress;
}

// Apple-style scroll section
interface ScrollSectionProps {
  children: React.ReactNode;
  className?: string;
}

function ScrollSection({ children, className = '' }: ScrollSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// Feature card with 3D tilt
interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
  delay?: number;
}

function FeatureCard({ icon, title, description, gradient, delay = 0 }: FeatureCardProps) {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateX = (e.clientY - centerY) / 20;
    const rotateY = (centerX - e.clientX) / 20;
    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => setRotation({ x: 0, y: 0 });

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.1, 0.25, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        transformStyle: 'preserve-3d',
      }}
      className="relative group cursor-pointer"
    >
      {/* Glow effect */}
      <div className={`absolute -inset-0.5 rounded-3xl ${gradient} opacity-0 group-hover:opacity-100 blur-xl transition-all duration-500`} />
      
      {/* Card */}
      <div className="relative h-full p-8 rounded-3xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/10 backdrop-blur-xl overflow-hidden transition-all duration-300 group-hover:border-white/20">
        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Icon */}
        <div className={`w-14 h-14 rounded-2xl ${gradient} flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110`}
             style={{ transform: 'translateZ(20px)' }}>
          {icon}
        </div>
        
        {/* Content */}
        <h3 className="text-2xl font-semibold text-white mb-3" style={{ transform: 'translateZ(15px)' }}>{title}</h3>
        <p className="text-gray-400 leading-relaxed" style={{ transform: 'translateZ(10px)' }}>{description}</p>
      </div>
    </motion.div>
  );
}

// Animated stat counter
function AnimatedStat({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isVisible, value]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-gray-400 mt-2 text-lg">{label}</div>
    </div>
  );
}

// Main props
interface StartScreenProps {
  onStartChat: (message: string) => void;
}

export function StartScreen({ onStartChat }: StartScreenProps) {
  const [inputValue, setInputValue] = useState('');
  const heroRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useScrollProgress();
  
  // Parallax values
  const heroY = useTransform(scrollProgress, [0, 0.5], [0, -200]);
  const heroOpacity = useTransform(scrollProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollProgress, [0, 0.3], [1, 0.9]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00f5ff', '#c026d3', '#ff00ff', '#00ff88'],
      });
      onStartChat(inputValue.trim());
    }
  };

  const handleQuickAction = (action: string) => {
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.7 },
      colors: ['#00f5ff', '#c026d3'],
    });
    onStartChat(action);
  };

  const features = [
    {
      icon: <Dna className="w-7 h-7 text-white" />,
      title: 'Peptide Protocols',
      description: 'Deep knowledge of healing peptides, growth factors, and recovery compounds with precise dosing.',
      gradient: 'bg-gradient-to-br from-cyan-500 to-blue-600',
    },
    {
      icon: <Brain className="w-7 h-7 text-white" />,
      title: 'Cognitive Enhancement',
      description: 'Nootropics and cognitive optimization protocols for peak mental performance.',
      gradient: 'bg-gradient-to-br from-purple-500 to-pink-600',
    },
    {
      icon: <Heart className="w-7 h-7 text-white" />,
      title: 'Anti-Aging Science',
      description: 'Cutting-edge longevity interventions, senolytics, and regenerative protocols.',
      gradient: 'bg-gradient-to-br from-rose-500 to-orange-500',
    },
    {
      icon: <Pill className="w-7 h-7 text-white" />,
      title: 'Pharmaceutical Intel',
      description: 'Off-label applications, drug interactions, and real-world efficacy data.',
      gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    },
    {
      icon: <Zap className="w-7 h-7 text-white" />,
      title: 'Biohacking Stack',
      description: 'Personalized supplement stacks and optimization protocols based on your goals.',
      gradient: 'bg-gradient-to-br from-amber-500 to-yellow-500',
    },
    {
      icon: <Sparkles className="w-7 h-7 text-white" />,
      title: 'Honest Analysis',
      description: 'No corporate filter. Real talk about what works, what doesn\'t, and what we don\'t know yet.',
      gradient: 'bg-gradient-to-br from-violet-500 to-indigo-600',
    },
  ];

  const quickActions = [
    "I'm super bloated, help me debloat",
    "Best peptide stack for tendon repair",
    "Optimize my sleep and recovery",
    "Anti-aging protocol for 30s",
  ];

  return (
    <div className="relative min-h-[400vh]">
      {/* Hero Section */}
      <motion.div
        ref={heroRef}
        style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
        className="sticky top-0 min-h-screen flex flex-col items-center justify-center px-4 pt-20"
      >
        {/* Main title with glow */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-8"
        >
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">AT</span>
            <span className="text-white">Labs</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 font-light max-w-2xl mx-auto">
            Your uncensored pharmaceutical & peptide research assistant
          </p>
        </motion.div>

        {/* Main input */}
        <motion.form
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          onSubmit={handleSubmit}
          className="w-full max-w-2xl mb-8"
        >
          <div className="relative group">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-30 group-hover:opacity-50 group-focus-within:opacity-60 blur transition-all duration-500" />
            <div className="relative flex items-center bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 group-focus-within:border-white/20 transition-colors">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything about peptides, pharma, or protocols..."
                className="flex-1 bg-transparent border-none outline-none px-6 py-5 text-white text-lg placeholder-gray-500"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="m-2 px-6 py-3 rounded-xl bg-white text-black font-semibold transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 flex items-center gap-2"
              >
                <span>Ask</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.form>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-wrap justify-center gap-3 max-w-2xl"
        >
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={() => handleQuickAction(action)}
              className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105"
            >
              {action}
            </button>
          ))}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ChevronDown className="w-8 h-8 text-gray-500" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Features Section */}
      <div className="relative z-10">
        <ScrollSection className="min-h-screen flex items-center py-32 px-4">
          <div className="max-w-7xl mx-auto w-full">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-20"
            >
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
                The <span className="text-cyan-400">smartest</span> pharma AI
              </h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                Deep expertise in peptides, nootropics, and cutting-edge biohacking. No corporate filter, just real science.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <FeatureCard key={i} {...feature} delay={i * 0.1} />
              ))}
            </div>
          </div>
        </ScrollSection>

        {/* Stats Section */}
        <ScrollSection className="min-h-screen flex items-center py-32 px-4">
          <div className="max-w-5xl mx-auto w-full">
            <div className="grid md:grid-cols-3 gap-16">
              <AnimatedStat value={50} label="Peptide Protocols" suffix="+" />
              <AnimatedStat value={200} label="Research Compounds" suffix="+" />
              <AnimatedStat value={1000} label="Successful Consultations" suffix="+" />
            </div>
          </div>
        </ScrollSection>

        {/* CTA Section */}
        <ScrollSection className="min-h-screen flex items-center py-32 px-4">
          <div className="max-w-4xl mx-auto w-full text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 blur-3xl" />
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-12 md:p-20">
                <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
                  Ready to optimize?
                </h2>
                <p className="text-xl text-gray-400 mb-10 max-w-xl mx-auto">
                  Join thousands who've discovered the truth about peptides and biohacking.
                </p>
                <button
                  onClick={() => onStartChat("Tell me about the most effective peptides for recovery")}
                  className="px-10 py-5 rounded-2xl bg-white text-black text-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover:scale-105 inline-flex items-center gap-3"
                >
                  <Sparkles className="w-5 h-5" />
                  Start Your Journey
                </button>
              </div>
            </motion.div>
          </div>
        </ScrollSection>

        {/* Footer */}
        <footer className="py-12 px-4 border-t border-white/10">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-gray-500 text-sm">
              For research purposes only. Not medical advice. Snapchat: atlabs0
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
