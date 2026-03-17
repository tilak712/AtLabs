'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, AlertTriangle, TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import { FaceViewer } from '@/components/three/FaceModel';

// Score configuration
interface ScoreMetric {
  name: string;
  score: number;
  maxScore: number;
  description: string;
  fix: string;
  priority: 'critical' | 'high' | 'medium';
}

interface AnalysisResult {
  overall: number;
  metrics: ScoreMetric[];
  verdict: string;
  smvImpact: string;
}

// Score ring component
function ScoreRing({ score, size = 120, strokeWidth = 6, color = '#fff' }: {
  score: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 10) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-3xl font-bold" style={{ color }}>{score.toFixed(1)}</span>
      </div>
    </div>
  );
}

// Metric card
function MetricCard({ metric, index }: { metric: ScoreMetric; index: number }) {
  const [expanded, setExpanded] = useState(false);
  
  const priorityColors = {
    critical: '#ff3b30',
    high: '#ff9500',
    medium: '#0a84ff',
  };

  const trend = metric.score >= 7 ? 'up' : metric.score >= 5 ? 'neutral' : 'down';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="card-apple overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-5 flex items-center gap-4 text-left"
      >
        <ScoreRing
          score={metric.score}
          size={60}
          strokeWidth={4}
          color={priorityColors[metric.priority]}
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-title text-white">{metric.name}</span>
            {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
            {trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
            {trend === 'neutral' && <Minus className="w-4 h-4 text-gray-500" />}
          </div>
          <p className="text-caption truncate">{metric.description}</p>
        </div>
        
        <div 
          className="px-3 py-1 rounded-full text-caption font-medium"
          style={{ 
            background: `${priorityColors[metric.priority]}20`,
            color: priorityColors[metric.priority]
          }}
        >
          {metric.priority}
        </div>
        
        <motion.div
          animate={{ rotate: expanded ? 90 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </motion.div>
      </button>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-white/5"
          >
            <div className="p-5 bg-white/[0.02]">
              <div className="flex items-start gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-body text-white mb-1">The Fix</p>
                  <p className="text-caption">{metric.fix}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Main Analysis Screen
interface FaceAnalysisProps {
  onBack?: () => void;
  onStartProtocol?: () => void;
}

export function FaceAnalysis({ onBack, onStartProtocol }: FaceAnalysisProps) {
  const [isScanning, setIsScanning] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  // Simulate analysis
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsScanning(false);
      setAnalysis({
        overall: 5.2,
        metrics: [
          {
            name: 'Hunter Eyes',
            score: 4.8,
            maxScore: 10,
            description: 'Positive canthal tilt absent. Upper eyelid exposure detected.',
            fix: 'Consider surgical canthoplasty. Oral mewing for orbital support. Reduce body fat to 10-12% for deeper set appearance.',
            priority: 'critical',
          },
          {
            name: 'Jaw Ratio',
            score: 5.5,
            maxScore: 10,
            description: 'Moderate jaw definition. Slight recession in lower third.',
            fix: 'Mewing (proper tongue posture) 8+ hours daily. Consider chin filler or implant if recession is skeletal. Lower body fat to reveal underlying structure.',
            priority: 'high',
          },
          {
            name: 'Forward Growth',
            score: 4.2,
            maxScore: 10,
            description: 'Recessed maxilla detected. Suboptimal facial projection.',
            fix: 'Surgery is the only permanent fix. Consider palate expander if young. Mewing may provide marginal improvement over years.',
            priority: 'critical',
          },
          {
            name: 'Facial Harmony',
            score: 6.1,
            maxScore: 10,
            description: 'Acceptable symmetry. Minor imbalances in midface.',
            fix: 'Address primary issues first. Harmony improves as individual features are corrected.',
            priority: 'medium',
          },
          {
            name: 'Skin Quality',
            score: 5.8,
            maxScore: 10,
            description: 'Texture irregularities. Signs of photoaging present.',
            fix: 'Tretinoin 0.025% nightly. Vitamin C serum mornings. Sunscreen 50+ daily. Consider chemical peels or laser for faster results.',
            priority: 'high',
          },
          {
            name: 'Hairline',
            score: 6.5,
            maxScore: 10,
            description: 'Mild temporal recession. Norwood 2 pattern emerging.',
            fix: 'Finasteride 1mg daily immediately. Minoxidil 5% twice daily. Consider microneedling 1.5mm weekly. Hair transplant if progression continues.',
            priority: 'high',
          },
        ],
        verdict: 'You are operating at a fraction of your genetic potential. Several correctable issues are dragging down your SMV.',
        smvImpact: 'Current facial metrics suggest below-average mating value. Prioritize the critical issues to ascend.',
      });
      setTimeout(() => setShowResults(true), 300);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!showResults || !analysis) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="w-80 h-80 mb-8 relative">
          <FaceViewer isScanning={isScanning} />
          {isScanning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
                <p className="text-caption">Analyzing facial structure...</p>
              </div>
            </div>
          )}
        </div>
        
        {!isScanning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-10 h-10 text-green-500" />
            </div>
            <p className="text-title text-white mb-2">Analysis Complete</p>
            <p className="text-caption">Loading detailed results...</p>
          </motion.div>
        )}
      </div>
    );
  }

  const overallColor = analysis.overall >= 7 ? '#30d158' : analysis.overall >= 5 ? '#0a84ff' : '#ff3b30';

  return (
    <div className="min-h-screen pb-24">
      {/* Hero section with overall score */}
      <div className="px-6 pt-12 pb-8 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <div className="inline-block">
            <ScoreRing score={analysis.overall} size={140} strokeWidth={8} color={overallColor} />
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <p className="text-caption uppercase tracking-widest mb-2">PSL Rating</p>
          <h1 className="text-headline text-gradient-white mb-4">{analysis.overall.toFixed(1)}/10</h1>
          <p className="text-body text-gray-400 max-w-md mx-auto">{analysis.verdict}</p>
        </motion.div>
      </div>

      {/* SMV Impact Banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mx-6 mb-8 p-4 rounded-2xl bg-[#ff3b30]/10 border border-[#ff3b30]/20"
      >
        <div className="flex items-center gap-3">
          <Info className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-caption text-red-300">{analysis.smvImpact}</p>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="px-6 space-y-3">
        {analysis.metrics.map((metric, index) => (
          <MetricCard key={metric.name} metric={metric} index={index} />
        ))}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="fixed bottom-0 left-0 right-0 p-6 glass safe-bottom"
      >
        <button
          onClick={onStartProtocol}
          className="w-full btn-primary text-center"
        >
          View Your Protocol Stack
        </button>
      </motion.div>
    </div>
  );
}
