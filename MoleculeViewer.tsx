'use client';

import { useMemo } from 'react';

// ========================================
// SIMPLE CSS MOLECULE - NO DEPENDENCIES
// ========================================
export default function MoleculeViewer({ 
  compoundId = 'default', 
  color = '#00ffc8' 
}: { 
  compoundId?: string; 
  formula?: string; 
  color?: string;
}) {
  // Generate unique pattern based on compound
  const numAtoms = useMemo(() => {
    const hash = compoundId.split('').reduce((a, b) => ((a << 5) - a + b.charCodeAt(0)) | 0, 0);
    return 12 + Math.abs(hash) % 8;
  }, [compoundId]);

  return (
    <div 
      className="w-full h-full relative flex items-center justify-center"
      style={{ minHeight: '200px' }}
    >
      {/* Background glow */}
      <div 
        className="absolute rounded-full"
        style={{ 
          width: '180px',
          height: '180px',
          background: `radial-gradient(circle, ${color}50 0%, transparent 70%)`,
        }}
      />
      
      {/* Outer ring */}
      <div 
        className="absolute rounded-full"
        style={{ 
          width: '200px',
          height: '200px',
          border: `2px solid ${color}30`,
          animation: 'spin 20s linear infinite',
        }}
      />
      
      {/* Inner ring */}
      <div 
        className="absolute rounded-full"
        style={{ 
          width: '140px',
          height: '140px',
          border: `1px dashed ${color}40`,
          animation: 'spin 15s linear infinite reverse',
        }}
      />
      
      {/* Atoms */}
      {Array.from({ length: numAtoms }).map((_, i) => {
        const angle = (i / numAtoms) * Math.PI * 2;
        const layer = i % 2;
        const radius = 30 + layer * 20;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const size = 12 + (i % 3) * 4;
        
        const atomColors = [color, '#ffffff', '#3b82f6', '#ef4444'];
        const atomColor = atomColors[i % atomColors.length];
        
        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: size,
              height: size,
              left: `calc(50% + ${x}px - ${size / 2}px)`,
              top: `calc(50% + ${y}px - ${size / 2}px)`,
              background: `radial-gradient(circle at 30% 30%, ${atomColor}, ${atomColor}aa)`,
              boxShadow: `0 0 ${size}px ${atomColor}80`,
            }}
          />
        );
      })}
      
      {/* Central nucleus */}
      <div 
        className="absolute rounded-full"
        style={{
          width: '50px',
          height: '50px',
          background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${color} 50%, ${color}aa 100%)`,
          boxShadow: `0 0 30px ${color}, 0 0 60px ${color}50`,
        }}
      />
    </div>
  );
}
