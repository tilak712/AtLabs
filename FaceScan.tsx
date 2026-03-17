'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, RotateCcw, Check, User, UserCircle, AlertTriangle, ChevronDown, ChevronUp, TrendingUp, TrendingDown, Target, Zap, Brain, Heart, MessageCircle } from 'lucide-react';

// ========================================
// PEPTIDE RECOMMENDATIONS BASED ON METRICS
// ========================================
interface PeptideRecommendation {
  name: string;
  benefit: string;
}

// Map metrics to relevant peptides based on what they help with
const METRIC_PEPTIDE_MAP: Record<string, PeptideRecommendation[]> = {
  'Skin Quality': [
    { name: 'GHK-Cu', benefit: 'Collagen synthesis & skin renewal' },
    { name: 'Epitalon', benefit: 'Anti-aging & telomere support' },
  ],
  'Under-Eye Area': [
    { name: 'GHK-Cu', benefit: 'Skin thickening & repair' },
    { name: 'Epitalon', benefit: 'Cellular regeneration' },
  ],
  'Lip Fullness': [
    { name: 'GHK-Cu', benefit: 'Tissue repair & collagen' },
  ],
  'Cheek Definition': [
    { name: 'GHK-Cu', benefit: 'Collagen support' },
  ],
  'Jaw Definition': [
    { name: 'TB-500', benefit: 'Tissue repair' },
    { name: 'BPC-157', benefit: 'Recovery support' },
  ],
  'Chin Projection': [
    { name: 'TB-500', benefit: 'Tissue support' },
  ],
  'Forehead Height': [
    { name: 'GHK-Cu', benefit: 'Skin quality' },
  ],
  'Facial Harmony': [
    { name: 'Epitalon', benefit: 'Overall anti-aging' },
    { name: 'GHK-Cu', benefit: 'Skin quality' },
  ],
  'Canthal Tilt': [
    { name: 'GHK-Cu', benefit: 'Skin elasticity' },
  ],
  'Eye Spacing': [
    { name: 'Epitalon', benefit: 'Anti-aging' },
  ],
  'Nasolabial Folds': [
    { name: 'GHK-Cu', benefit: 'Collagen production' },
  ],
  'Facial Fat Distribution': [
    { name: 'AOD-9604', benefit: 'Fat metabolism' },
    { name: 'Tesamorelin', benefit: 'Fat reduction' },
  ],
  'Neck Definition': [
    { name: 'AOD-9604', benefit: 'Fat metabolism' },
    { name: 'TB-500', benefit: 'Tissue repair' },
  ],
  'Gonial Angle': [
    { name: 'BPC-157', benefit: 'Tissue repair' },
    { name: 'TB-500', benefit: 'Recovery' },
  ],
  'Lower Third': [
    { name: 'TB-500', benefit: 'Tissue support' },
  ],
  'Midface Ratio': [
    { name: 'GHK-Cu', benefit: 'Collagen support' },
  ],
  'Zygonatic Width': [
    { name: 'GHK-Cu', benefit: 'Skin quality' },
  ],
  'Total Facial Height': [
    { name: 'Epitalon', benefit: 'Anti-aging' },
  ],
};

// ========================================
// IMAGE RESIZE HELPER (CLIENT-SIDE)
// ========================================
function resizeImage(dataUrl: string, maxSize: number = 800): Promise<string> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        
        // Only resize if larger than maxSize
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        // Compress to JPEG at 80% quality
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    } catch {
      resolve(dataUrl);
    }
  });
}

// ========================================
// TYPES
// ========================================
interface MetricResult {
  name: string;
  score: number;
  value: string;
  ideal: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Soft Tissue';
  assessment: string;
}

interface AnalysisResult {
  psl: number;
  pslTier: string;
  pslPercentile: string;
  trueAdam: number;
  trueAdamTier: string;
  trueAdamExplanation: string;
  strengths: { metric: string; score: number; value: string; assessment: string }[];
  failos: { metric: string; score: number; value: string; ideal: string; severity: string; improvability: string }[];
  metrics: MetricResult[];
  softmaxx: { action: string; gain: string }[];
  hardmaxx: { procedure: string; target: string }[];
  geneticCeiling: { maxPsl: number; explanation: string };
  warnings: string[];
  hasSideProfile: boolean;
}

// ========================================
// SCORE COLOR HELPER
// ========================================
function getScoreColor(score: number): string {
  if (score >= 85) return 'text-amber-400';
  if (score >= 70) return 'text-green-400';
  if (score >= 55) return 'text-yellow-400';
  if (score >= 35) return 'text-orange-400';
  return 'text-red-400';
}

function getScoreBgColor(score: number): string {
  if (score >= 85) return 'bg-amber-500';
  if (score >= 70) return 'bg-green-500';
  if (score >= 55) return 'bg-yellow-500';
  if (score >= 35) return 'bg-orange-500';
  return 'bg-red-500';
}

function getTierColor(tier: string): string {
  switch (tier) {
    case 'Tier 1': return 'bg-[#90D5FF]/20 text-[#90D5FF]';
    case 'Tier 2': return 'bg-purple-500/20 text-purple-400';
    case 'Tier 3': return 'bg-green-500/20 text-green-400';
    case 'Soft Tissue': return 'bg-pink-500/20 text-pink-400';
    default: return 'bg-white/10 text-white/50';
  }
}

// ========================================
// BELL CURVE COMPONENT (Normal Distribution, μ=4.0, σ=1.0)
// ========================================
// Normal CDF approximation
function normalCdf(x: number): number {
  const a1 =  0.254829592;
  const a2 = -0.284496736;
  const a3 =  1.421413741;
  const a4 = -1.453152027;
  const a5 =  1.061405429;
  const p  =  0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
}

// Convert PSL to percentile (0-1)
function pslToPercentile(psl: number): number {
  const z = (psl - 4.0) / 1.0;
  return normalCdf(z);
}

// Normal PDF for bell curve shape
function normalPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function BellCurve({ psl }: { psl: number }) {
  const width = 300;
  const height = 90;
  const centerY = height - 15;
  
  // Calculate percentile position (this is where the user's dot goes)
  const percentile = pslToPercentile(psl);
  const xPosition = percentile * width;
  
  // Generate bell curve path using normal PDF
  // Map x position (0-width) to z-score range (-3.5 to +3.5)
  const points: string[] = [];
  const numPoints = 60;
  
  for (let i = 0; i <= numPoints; i++) {
    const xRatio = i / numPoints;
    const z = (xRatio - 0.5) * 7; // z from -3.5 to +3.5
    const pdf = normalPdf(z);
    const x = xRatio * width;
    const y = centerY - (pdf * 80); // Scale PDF to fit
    points.push(`${x} ${y}`);
  }
  
  const pathD = `M 0 ${centerY} L ${points.join(' L ')} L ${width} ${centerY}`;

  // Calculate y position for the marker dot (on the curve)
  const zScore = (psl - 4.0);
  const pdfAtPsl = normalPdf(zScore);
  const dotY = centerY - (pdfAtPsl * 80) - 8;

  return (
    <div className="relative">
      <svg width={width} height={height} className="mx-auto">
        {/* Bell curve fill */}
        <path 
          d={pathD}
          fill="url(#bellGradient)"
          opacity="0.15"
        />
        
        {/* Bell curve line */}
        <path d={pathD} fill="none" stroke="rgba(144,213,255,0.4)" strokeWidth="1.5" />
        
        <defs>
          <linearGradient id="bellGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#90D5FF" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
        
        {/* Vertical grid lines at key percentiles */}
        {/* PSL 1 (z=-3) ≈ 0.13% */}
        <line x1={normalCdf(-3) * width} y1="0" x2={normalCdf(-3) * width} y2={centerY} stroke="rgba(255,255,255,0.05)" strokeDasharray="2,2" />
        {/* PSL 4 (z=0) = 50% */}
        <line x1={width * 0.5} y1="0" x2={width * 0.5} y2={centerY} stroke="rgba(255,255,255,0.1)" strokeDasharray="2,2" />
        {/* PSL 7 (z=3) ≈ 99.87% */}
        <line x1={normalCdf(3) * width} y1="0" x2={normalCdf(3) * width} y2={centerY} stroke="rgba(255,255,255,0.05)" strokeDasharray="2,2" />
        
        {/* User position marker */}
        <line 
          x1={xPosition} 
          y1={dotY + 10} 
          x2={xPosition} 
          y2={centerY} 
          stroke="#90D5FF" 
          strokeWidth="2"
        />
        <circle cx={xPosition} cy={dotY} r="4" fill="#90D5FF" />
      </svg>
      
      {/* Labels - exact looksmax formatting */}
      <div className="flex justify-between text-[8px] tracking-[0.1em] text-white/30 mt-1 px-1">
        <span>PSL 1 — &lt;1%</span>
        <span>PSL 4 — 50%</span>
        <span>PSL 8 — &gt;99.99%</span>
      </div>
    </div>
  );
}

// ========================================
// TIER DESCRIPTIONS (looksmax.org canonical)
// ========================================
function getTrueAdamTierDescription(tier: string): string {
  switch (tier) {
    case 'Sub3': return 'Significantly below average total attractiveness';
    case 'Sub5': return 'Below average — multiple compounding weaknesses';
    case 'LTN': return 'Low Tier Normie — below average but improvable';
    case 'MTN': return 'Mid Tier Normie — average, unremarkable';
    case 'HTN': return 'High Tier Normie — above average, clearly attractive';
    case 'CL': return 'Chadlite — strongly attractive, top ~10%';
    case 'Chad': return 'Chad — highly attractive, top ~2%';
    case 'True Adam': return 'Theoretical perfection — essentially never achieved';
    default: return '';
  }
}

// ========================================
// PEPTIDE RECOMMENDATION CARD
// ========================================
function PeptideRecCard({ 
  peptides, 
  title,
  onNavigateToChat,
  showViewAll = false 
}: { 
  peptides: PeptideRecommendation[]; 
  title: string;
  onNavigateToChat?: () => void;
  showViewAll?: boolean;
}) {
  if (peptides.length === 0) return null;
  
  const uniquePeptides = peptides.filter((p, i, arr) => 
    arr.findIndex(x => x.name === p.name) === i
  ).slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 p-4 bg-white/[0.02] border border-white/5"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-[9px] tracking-[0.2em] text-white/40 uppercase">{title}</p>
        {showViewAll && (
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-[8px] tracking-[0.15em] text-[#90D5FF]/50 hover:text-[#90D5FF] uppercase transition-colors"
          >
            View all →
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {uniquePeptides.map((p, i) => (
          <div key={i} className="px-3 py-1.5 bg-white/[0.03] border border-white/5">
            <span className="text-xs text-white">{p.name}</span>
            <span className="text-[9px] text-white/40 ml-2">{p.benefit}</span>
          </div>
        ))}
      </div>
      {onNavigateToChat && (
        <button
          onClick={onNavigateToChat}
          className="mt-3 w-full py-2.5 text-[9px] tracking-[0.2em] text-[#90D5FF]/70 hover:text-[#90D5FF] uppercase border border-[#90D5FF]/20 hover:border-[#90D5FF]/40 transition-all flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-3 h-3" />
          Get help with AI
        </button>
      )}
    </motion.div>
  );
}

// ========================================
// SNAPCHAT CTA BUTTON
// ========================================
function SnapchatCTA() {
  return (
    <motion.a
      href="https://snapchat.com/add/atlabs0"
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center gap-2 py-3 px-4 bg-[#FFFC00] rounded-full hover:bg-[#FFFC00]/90 transition-colors mt-4"
    >
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
        <path d="M12.166 2C7.668 2 5.183 5.091 5.183 8.567c0 1.648.903 3.69 2.375 4.354.236.108.367.061.424-.163.043-.178.26-1.036.358-1.44.032-.13.016-.243-.09-.368-.357-.421-.644-1.195-.644-1.916 0-1.851 1.425-3.642 3.855-3.642 2.099 0 3.574 1.408 3.574 3.424 0 2.275-1.165 3.852-2.682 3.852-.837 0-1.463-.679-1.262-1.513.241-.997.708-2.072.708-2.79 0-.644-.353-1.181-1.076-1.181-.854 0-1.54.865-1.54 2.023 0 .738.253 1.236.253 1.236s-1.047 4.346-1.24 5.184c-.213.925-.123 2.224-.022 3.043.023.188.262.233.37.076.188-.277.479-.78.638-1.285.112-.346.583-2.222.583-2.222.302.563 1.182 1.04 2.12 1.04 2.788 0 4.743-2.495 4.743-5.832C18.817 4.863 15.977 2 12.166 2z" fill="#000"/>
      </svg>
      <span className="text-sm font-bold text-black">Get more help</span>
      <span className="text-sm text-black/70">@atlabs0</span>
    </motion.a>
  );
}

// ========================================
// SCORE DISPLAY COMPONENT
// ========================================
function ScoreDisplay({ result, onNavigateToChat }: { result: AnalysisResult; onNavigateToChat?: () => void }) {
  return (
    <div className="space-y-4">
      {/* Dual Score Header */}
      <div className="grid grid-cols-2 gap-4">
        {/* PSL Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 bg-white/[0.02] border border-white/5"
        >
          <p className="text-[9px] tracking-[0.25em] text-white/40 uppercase mb-2">PSL SCORE</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-light ${getScoreColor(result.psl * 12.5)}`}>
              {result.psl.toFixed(1)}
            </span>
            <span className="text-xs text-white/30">/ 8.0</span>
          </div>
          <p className="text-sm font-medium text-white mt-2">{result.pslTier}</p>
          <p className="text-[10px] text-white/40 mt-1">{result.pslPercentile} percentile</p>
          <p className="text-[9px] text-[#90D5FF]/50 mt-2 uppercase tracking-[0.15em]">BONE STRUCTURE ONLY</p>
        </motion.div>

        {/* True Adam Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-5 bg-gradient-to-br from-[#90D5FF]/5 to-transparent border border-[#90D5FF]/10"
        >
          <p className="text-[9px] tracking-[0.25em] text-[#90D5FF]/60 uppercase mb-2">TRUE ADAM</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-light ${getScoreColor(result.trueAdam * 10)}`}>
              {result.trueAdam.toFixed(1)}
            </span>
            <span className="text-xs text-white/30">/ 10</span>
          </div>
          <p className="text-sm font-medium text-white mt-2">{result.trueAdamTier}</p>
          <p className="text-[10px] text-white/50 mt-1">{getTrueAdamTierDescription(result.trueAdamTier)}</p>
          <p className="text-[9px] text-[#90D5FF]/50 mt-2 uppercase tracking-[0.15em]">STRUCTURE + SOFT TISSUE</p>
        </motion.div>
      </div>

      {/* Gap Explanation */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-[11px] text-white/50 text-center leading-relaxed px-4"
      >
        {result.trueAdamExplanation}
      </motion.p>

      {/* Bell Curve */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="py-4"
      >
        <BellCurve psl={result.psl} />
      </motion.div>

      {/* Warnings */}
      {result.warnings.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 bg-amber-500/5 border border-amber-500/20"
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            <span className="text-[9px] tracking-[0.2em] text-amber-400 uppercase">Analysis Notes</span>
          </div>
          {result.warnings.map((warning, i) => (
            <p key={i} className="text-[10px] text-amber-100/60">{warning}</p>
          ))}
        </motion.div>
      )}

      {!result.hasSideProfile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 bg-[#90D5FF]/5 border border-[#90D5FF]/10"
        >
          <p className="text-[10px] text-[#90D5FF]/70">
            ⚠️ Side profile not provided. Profile-dependent metrics (Gonial Angle, MPA, Facial Convexity, Nasolabial Angle) marked as N/A.
          </p>
        </motion.div>
      )}

      {/* Peptide Recommendations based on scores */}
      <PeptideRecCard
        peptides={result.failos.flatMap(f => METRIC_PEPTIDE_MAP[f.metric] || [])}
        title="Recommended based on improvement areas"
        onNavigateToChat={onNavigateToChat}
      />
    </div>
  );
}

// ========================================
// STRENGTHS & FAILOS COMPONENT
// ========================================
function StrengthsFailos({ result, onNavigateToChat }: { result: AnalysisResult; onNavigateToChat?: () => void }) {
  // Get peptides for failos
  const failoPeptides = result.failos.flatMap(f => METRIC_PEPTIDE_MAP[f.metric] || []);
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <h3 className="text-[10px] tracking-[0.25em] text-green-400 uppercase">Top 3 Strengths</h3>
          </div>
          <div className="space-y-2">
            {result.strengths.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-3 bg-green-500/5 border border-green-500/10"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-white">{s.metric}</p>
                    <p className="text-[10px] text-white/40 mt-0.5">{s.value}</p>
                  </div>
                  <span className={`text-sm font-medium ${getScoreColor(s.score)}`}>
                    {s.score}
                  </span>
                </div>
                <p className="text-[9px] text-green-400/60 mt-2">{s.assessment}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Failos */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="w-4 h-4 text-red-400" />
            <h3 className="text-[10px] tracking-[0.25em] text-red-400 uppercase">Top 3 Failos</h3>
          </div>
          <div className="space-y-2">
            {result.failos.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-3 bg-red-500/5 border border-red-500/10"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-white">{f.metric}</p>
                    <p className="text-[10px] text-white/40 mt-0.5">Your: {f.value}</p>
                    <p className="text-[9px] text-red-400/50">Ideal: {f.ideal}</p>
                  </div>
                  <span className={`text-sm font-medium ${getScoreColor(f.score)}`}>
                    {f.score}
                  </span>
                </div>
                <div className="flex gap-2 mt-2">
                  <span className={`text-[8px] px-2 py-0.5 ${
                    f.severity === 'Severe' ? 'bg-red-500/20 text-red-400' :
                    f.severity === 'Significant' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {f.severity} Failo
                  </span>
                  <span className="text-[8px] px-2 py-0.5 bg-white/5 text-white/40">
                    {f.improvability}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Peptide recommendations for failos */}
      {failoPeptides.length > 0 && (
        <PeptideRecCard
          peptides={failoPeptides}
          title="Peptides for your improvement areas"
          onNavigateToChat={onNavigateToChat}
        />
      )}
    </div>
  );
}

// ========================================
// METRIC CARD COMPONENT
// ========================================
function MetricCard({ metric, index }: { metric: MetricResult; index: number }) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.02 }}
      className="border border-white/5"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-3 flex items-center justify-between hover:bg-white/[0.01] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-20">
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${metric.score}%` }}
                transition={{ duration: 0.8, delay: index * 0.02 }}
                className={`h-full ${getScoreBgColor(metric.score)}`}
              />
            </div>
          </div>
          <span className="text-[10px] text-white/70 text-left">{metric.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium ${getScoreColor(metric.score)}`}>
            {metric.score}
          </span>
          <span className={`text-[8px] px-1.5 py-0.5 ${getTierColor(metric.tier)}`}>
            {metric.tier}
          </span>
          {expanded ? (
            <ChevronUp className="w-3 h-3 text-white/30" />
          ) : (
            <ChevronDown className="w-3 h-3 text-white/30" />
          )}
        </div>
      </button>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-1 border-t border-white/5">
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <span className="text-white/40">Your value:</span>
                  <span className="text-white ml-1">{metric.value}</span>
                </div>
                <div>
                  <span className="text-white/40">Ideal:</span>
                  <span className="text-[#90D5FF]/70 ml-1">{metric.ideal}</span>
                </div>
              </div>
              <p className="text-[10px] text-white/50 mt-2">{metric.assessment}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ========================================
// IMPROVEMENT SECTION
// ========================================
function ImprovementSection({ result, onNavigateToChat }: { result: AnalysisResult; onNavigateToChat?: () => void }) {
  // Get peptides for low-scoring metrics
  const lowScorePeptides = result.metrics
    .filter(m => m.score < 55)
    .flatMap(m => METRIC_PEPTIDE_MAP[m.name] || []);
    
  return (
    <div className="space-y-6">
      {/* Softmaxx */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-green-400" />
          <h3 className="text-[10px] tracking-[0.25em] text-green-400 uppercase">Softmaxx (Achievable)</h3>
        </div>
        <div className="space-y-2">
          {result.softmaxx.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-3 bg-green-500/5 border border-green-500/10 flex justify-between items-center"
            >
              <p className="text-[11px] text-white/70">{s.action}</p>
              <span className="text-[9px] text-green-400/60">{s.gain}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Hardmaxx */}
      {result.hardmaxx.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-orange-400" />
            <h3 className="text-[10px] tracking-[0.25em] text-orange-400 uppercase">Hardmaxx (If Score &lt;35)</h3>
          </div>
          <div className="space-y-2">
            {result.hardmaxx.map((h, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-3 bg-orange-500/5 border border-orange-500/10"
              >
                <p className="text-[11px] text-white/70">{h.procedure}</p>
                <p className="text-[9px] text-orange-400/50 mt-1">Target: {h.target}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Genetic Ceiling */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-4 h-4 text-purple-400" />
          <h3 className="text-[10px] tracking-[0.25em] text-purple-400 uppercase">Genetic Ceiling</h3>
        </div>
        <div className="p-4 bg-purple-500/5 border border-purple-500/10">
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-[9px] text-white/40 uppercase">Maximum attainable PSL:</span>
            <span className="text-xl font-light text-purple-400">{result.geneticCeiling.maxPsl.toFixed(1)}</span>
          </div>
          <p className="text-[10px] text-white/50">{result.geneticCeiling.explanation}</p>
        </div>
      </div>

      {/* Peptide Recommendations */}
      {lowScorePeptides.length > 0 && (
        <PeptideRecCard
          peptides={lowScorePeptides}
          title="Peptides for low-scoring metrics"
          onNavigateToChat={onNavigateToChat}
        />
      )}

      {/* Get Help CTA Section */}
      <div className="p-5 bg-white/[0.02] border border-white/5 space-y-3">
        <p className="text-[10px] tracking-[0.2em] text-white/40 uppercase">Need more help?</p>
        {onNavigateToChat && (
          <button
            onClick={onNavigateToChat}
            className="w-full py-3 text-[10px] tracking-[0.2em] text-[#90D5FF]/70 hover:text-[#90D5FF] uppercase border border-[#90D5FF]/20 hover:border-[#90D5FF]/40 transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Get personalized help from AI
          </button>
        )}
        <SnapchatCTA />
      </div>
    </div>
  );
}

// ========================================
// RESULTS VIEW
// ========================================
function ResultsView({ result, onReset, onNavigateToChat }: { result: AnalysisResult; onReset: () => void; onNavigateToChat?: () => void }) {
  const [activeSection, setActiveSection] = useState<'scores' | 'metrics' | 'improvements'>('scores');

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#050505]/95 backdrop-blur-sm border-b border-white/5">
        <div className="px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-sm tracking-[0.15em] text-white uppercase">Analysis Complete</h1>
            <p className="text-[9px] tracking-[0.2em] text-white/40 uppercase mt-0.5">
              {result.hasSideProfile ? 'Full Analysis' : 'Partial Analysis (No Side Profile)'}
            </p>
          </div>
          <button
            onClick={onReset}
            className="text-[9px] tracking-[0.2em] text-white/40 hover:text-white/70 uppercase transition-colors flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            New Scan
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex px-4 gap-1">
          {(['scores', 'metrics', 'improvements'] as const).map((section) => (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`flex-1 py-2 text-[10px] tracking-[0.2em] uppercase transition-colors ${
                activeSection === section
                  ? 'text-[#90D5FF] border-b border-[#90D5FF]'
                  : 'text-white/40 border-b border-transparent hover:text-white/60'
              }`}
            >
              {section}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {activeSection === 'scores' && (
            <motion.div
              key="scores"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <ScoreDisplay result={result} onNavigateToChat={onNavigateToChat} />
              <div className="mt-6">
                <StrengthsFailos result={result} onNavigateToChat={onNavigateToChat} />
              </div>
            </motion.div>
          )}

          {activeSection === 'metrics' && (
            <motion.div
              key="metrics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <h3 className="text-[10px] tracking-[0.25em] text-white/40 uppercase mb-3">All 28 Metrics</h3>
              <div className="border border-white/5 divide-y divide-white/5">
                {result.metrics.map((metric, i) => (
                  <MetricCard key={metric.name} metric={metric} index={i} />
                ))}
              </div>
            </motion.div>
          )}

          {activeSection === 'improvements' && (
            <motion.div
              key="improvements"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <ImprovementSection result={result} onNavigateToChat={onNavigateToChat} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ========================================
// ANALYZING VIEW
// ========================================
function AnalyzingView({ progress, status }: { progress: number; status: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-xs text-center">
        <motion.div
          className="w-20 h-20 mx-auto mb-8 rounded-full border border-[#90D5FF]/20 relative"
          style={{
            background: `conic-gradient(from 0deg, rgba(144,213,255,0.4) ${progress * 3.6}deg, transparent 0deg)`,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute inset-2 rounded-full bg-[#050505] flex items-center justify-center">
            <Brain className="w-6 h-6 text-[#90D5FF]/50" />
          </div>
        </motion.div>

        <p className="text-[10px] tracking-[0.25em] text-white/40 uppercase mb-3">
          Analyzing
        </p>
        
        <p className="text-[11px] text-white/60 mb-4">{status}</p>
        
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[#90D5FF]/60"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        
        <p className="mt-3 text-xs text-white/30 font-mono">{Math.round(progress)}%</p>
      </div>
    </div>
  );
}

// ========================================
// PHOTO UPLOAD VIEW
// ========================================
function PhotoUploadView({
  frontImage,
  sideImage,
  onFrontUpload,
  onSideUpload,
  onAnalyze,
  canAnalyze
}: {
  frontImage: string | null;
  sideImage: string | null;
  onFrontUpload: (dataUrl: string) => void;
  onSideUpload: (dataUrl: string) => void;
  onAnalyze: () => void;
  canAnalyze: boolean;
}) {
  const frontInputRef = useRef<HTMLInputElement>(null);
  const sideInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (type: 'front' | 'side') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const dataUrl = ev.target?.result as string;
        // Resize image to reduce payload size
        const resizedUrl = await resizeImage(dataUrl, 800);
        if (type === 'front') {
          onFrontUpload(resizedUrl);
        } else {
          onSideUpload(resizedUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="mb-8">
          <Camera className="w-5 h-5 mx-auto mb-4 text-[#90D5FF]/50" />
          <h1 className="text-lg tracking-[0.15em] text-white uppercase mb-2">
            Facial Analysis
          </h1>
          <p className="text-[10px] tracking-[0.2em] text-white/30 uppercase">
            PSL + True Adam Rating System
          </p>
        </div>

        {/* Hidden inputs */}
        <input
          ref={frontInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange('front')}
          className="hidden"
        />
        <input
          ref={sideInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange('side')}
          className="hidden"
        />

        {/* Photo grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {/* Front photo */}
          <div>
            {!frontImage ? (
              <button
                onClick={() => frontInputRef.current?.click()}
                className="w-full aspect-[3/4] rounded-lg border border-white/10 hover:border-[#90D5FF]/30 bg-white/[0.015] hover:bg-white/[0.025] transition-all duration-500 flex flex-col items-center justify-center gap-3"
              >
                <User className="w-8 h-8 text-white/20" />
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-white/40 uppercase">
                    Front Photo
                  </p>
                  <p className="text-[9px] tracking-[0.15em] text-white/20 mt-1">
                    Required
                  </p>
                </div>
              </button>
            ) : (
              <div className="relative aspect-[3/4] rounded-lg overflow-hidden border border-white/10">
                <img src={frontImage} alt="Front" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
                <button
                  onClick={() => onFrontUpload('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                >
                  <RotateCcw className="w-3 h-3 text-white/50" />
                </button>
                <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-[#90D5FF]" />
                  <span className="text-[9px] tracking-[0.15em] text-white/50 uppercase">Front</span>
                </div>
              </div>
            )}
          </div>

          {/* Side photo */}
          <div>
            {!sideImage ? (
              <button
                onClick={() => sideInputRef.current?.click()}
                className="w-full aspect-[3/4] rounded-lg border border-dashed border-white/10 hover:border-[#90D5FF]/20 bg-white/[0.005] hover:bg-white/[0.015] transition-all duration-500 flex flex-col items-center justify-center gap-3"
              >
                <UserCircle className="w-8 h-8 text-white/15" />
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-white/30 uppercase">
                    Side Profile
                  </p>
                  <p className="text-[9px] tracking-[0.15em] text-white/15 mt-1">
                    Recommended
                  </p>
                </div>
              </button>
            ) : (
              <div className="relative aspect-[3/4] rounded-lg overflow-hidden border border-white/10">
                <img src={sideImage} alt="Side" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
                <button
                  onClick={() => onSideUpload('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                >
                  <RotateCcw className="w-3 h-3 text-white/50" />
                </button>
                <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-[#90D5FF]" />
                  <span className="text-[9px] tracking-[0.15em] text-white/50 uppercase">Side</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Info box */}
        <div className="p-3 bg-[#90D5FF]/5 border border-[#90D5FF]/10 mb-6">
          <p className="text-[9px] text-[#90D5FF]/70 text-left">
            <strong className="text-[#90D5FF]">For best results:</strong> Use even lighting, neutral expression, hair pulled back. Front photo required for PSL. Side profile enables gonial angle, MPA, facial convexity, and nasolabial angle measurements.
          </p>
        </div>

        {/* Status */}
        <div className="mb-4">
          <p className="text-[10px] tracking-[0.2em] text-white/30 uppercase">
            {frontImage && sideImage 
              ? 'Ready for full analysis' 
              : frontImage 
                ? 'Add side profile for complete metrics' 
                : 'Upload front photo to begin'}
          </p>
        </div>

        {/* Analyze button */}
        <button
          onClick={onAnalyze}
          disabled={!canAnalyze}
          className="w-full py-4 text-[10px] tracking-[0.25em] text-[#90D5FF]/70 hover:text-[#90D5FF] uppercase border border-[#90D5FF]/20 hover:border-[#90D5FF]/40 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {frontImage && sideImage ? 'Begin Full Analysis' : 'Begin Analysis'}
        </button>

        <p className="mt-6 text-[9px] tracking-[0.15em] text-white/15">
          Analysis uses AI vision to evaluate 28 facial metrics
        </p>
      </div>
    </div>
  );
}

// ========================================
// MAIN COMPONENT
// ========================================
export function FaceScan({ onComplete, onNavigateToChat }: { onComplete: (result: AnalysisResult) => void; onNavigateToChat?: () => void }) {
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [sideImage, setSideImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canAnalyze = !!frontImage;

  // Client-side retry helper
  const fetchWithRetry = async (url: string, options: RequestInit, maxRetries = 3): Promise<Response> => {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`API request attempt ${attempt}/${maxRetries}`);
        
        const response = await fetch(url, options);
        
        // Check for JSON response
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          console.error('Non-JSON response:', text.substring(0, 200));
          
          // Only retry on 502/504 errors
          if ((response.status === 502 || response.status === 504) && attempt < maxRetries) {
            const delay = 2000 * attempt;
            console.log(`Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
          
          throw new Error('Server returned invalid response. Please try again.');
        }
        
        const data = await response.clone().json();
        
        // If retryable error and we have retries left, try again
        if (data.retryable && attempt < maxRetries && (response.status === 502 || response.status === 504)) {
          const delay = 2000 * attempt;
          console.log(`Retrying in ${delay}ms...`);
          setStatus(`Server busy, retrying (${attempt}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        return response;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error('Request failed');
        
        // Retry on network errors
        if (attempt < maxRetries) {
          const delay = 2000 * attempt;
          console.log(`Network error, retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
    }
    
    throw lastError || new Error('Request failed after all retries');
  };

  const handleAnalyze = async () => {
    if (!frontImage) return;

    setIsAnalyzing(true);
    setProgress(0);
    setError(null);

    const statusMessages = [
      'Detecting facial landmarks...',
      'Measuring canthal tilt angles...',
      'Analyzing facial symmetry...',
      'Calculating FWHR...',
      'Evaluating Hunter Eye metrics...',
      'Processing jaw definition...',
      'Measuring midface ratio...',
      'Analyzing soft tissue quality...',
      'Calculating PSL score...',
      'Determining rating...',
    ];

    let progressInterval: NodeJS.Timeout;
    let statusIndex = 0;

    progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return 95;
        return prev + Math.random() * 8;
      });
      
      if (statusIndex < statusMessages.length) {
        setStatus(statusMessages[statusIndex]);
        statusIndex++;
      }
    }, 800);

    try {
      const response = await fetchWithRetry('/api/face-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frontImage,
          sideImage,
        }),
      }, 3);

      const data = await response.json();

      clearInterval(progressInterval);

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setProgress(100);
      setStatus('Complete!');

      setTimeout(() => {
        setResult(data);
        onComplete(data);
      }, 500);

    } catch (err) {
      clearInterval(progressInterval);
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Analysis failed. Please try again.');
      setIsAnalyzing(false);
      setProgress(0);
    }
  };

  const handleReset = () => {
    setFrontImage(null);
    setSideImage(null);
    setResult(null);
    setIsAnalyzing(false);
    setProgress(0);
    setError(null);
  };

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <AlertTriangle className="w-8 h-8 mx-auto mb-4 text-red-400" />
          <h2 className="text-lg text-white mb-2">Analysis Failed</h2>
          <p className="text-sm text-white/50 mb-6">{error}</p>
          <button
            onClick={handleReset}
            className="px-6 py-3 text-[10px] tracking-[0.25em] text-white/60 hover:text-white uppercase border border-white/10 hover:border-white/20 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Result state
  if (result) {
    return <ResultsView result={result} onReset={handleReset} onNavigateToChat={onNavigateToChat} />;
  }

  // Analyzing state
  if (isAnalyzing) {
    return <AnalyzingView progress={progress} status={status} />;
  }

  // Upload state
  return (
    <PhotoUploadView
      frontImage={frontImage}
      sideImage={sideImage}
      onFrontUpload={(data) => setFrontImage(data || null)}
      onSideUpload={(data) => setSideImage(data || null)}
      onAnalyze={handleAnalyze}
      canAnalyze={canAnalyze}
    />
  );
}
