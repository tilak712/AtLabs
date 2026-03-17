'use client';

import { useRef, useEffect, useState } from 'react';
import Image from 'next/image';

// Interactive 3D Wireframe Face with fast cursor tracking
export function HeroFaceModel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0, y: 0 });
  const animationRef = useRef<number>();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      // Direct mapping for real-time response
      const x = (e.clientY - centerY) / rect.height * -20; // tilt up/down
      const y = (e.clientX - centerX) / rect.width * 25; // rotate left/right
      
      targetRotation.current = { x, y };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!containerRef.current || !e.touches[0]) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const x = (e.touches[0].clientY - centerY) / rect.height * -20;
      const y = (e.touches[0].clientX - centerX) / rect.width * 25;
      
      targetRotation.current = { x, y };
    };

    const handleMouseLeave = () => {
      targetRotation.current = { x: 0, y: 0 };
    };

    // Fast animation loop for real-time tracking
    const animate = () => {
      setRotation(prev => ({
        x: prev.x + (targetRotation.current.x - prev.x) * 0.4, // Faster response
        y: prev.y + (targetRotation.current.y - prev.y) * 0.4
      }));
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden">
      {/* Ambient glow */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at ${50 + rotation.y * 0.5}% ${50 - rotation.x * 0.5}%, rgba(0, 255, 200, 0.2) 0%, transparent 50%)`
        }}
      />
      
      {/* Main face container with 3D perspective */}
      <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: '1200px' }}>
        <div
          ref={faceRef}
          className="relative w-[90%] max-w-[450px] aspect-[3/4] transition-transform duration-50 ease-out"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) translateZ(30px)`,
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Face image - wireframe head */}
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src="/wireframe-head.jpg"
              alt="ATLabs 3D Wireframe"
              fill
              className="object-contain"
              priority
              sizes="(max-width: 768px) 90vw, 450px"
            />
            
            {/* Cyan edge glow */}
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                boxShadow: `
                  inset 0 0 80px rgba(0, 255, 200, 0.08),
                  0 0 60px rgba(0, 255, 200, 0.04)
                `
              }}
            />
          </div>

          {/* Scan lines effect */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-15"
            style={{
              background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 200, 0.02) 2px, rgba(0, 255, 200, 0.02) 4px)'
            }}
          />
        </div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/40 rounded-full animate-pulse"
            style={{
              left: `${15 + i * 12}%`,
              top: `${25 + (i % 4) * 18}%`,
              animationDelay: `${i * 0.2}s`,
              animationDuration: '2.5s'
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default HeroFaceModel;
