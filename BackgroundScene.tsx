'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import { Float, Sphere, Stars, useTexture, Environment } from '@react-three/drei';
import * as THREE from 'three';

// Detect mobile
const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;

// Glowing orb particle
function GlowingOrb({ position, color, size = 0.05, speed = 1 }: {
  position: [number, number, number];
  color: string;
  size?: number;
  speed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const initialPos = useRef(position);

  useFrame((state) => {
    if (meshRef.current && glowRef.current) {
      const t = state.clock.elapsedTime * speed;
      meshRef.current.position.x = initialPos.current[0] + Math.sin(t) * 0.1;
      meshRef.current.position.y = initialPos.current[1] + Math.cos(t * 0.7) * 0.15;
      meshRef.current.position.z = initialPos.current[2] + Math.sin(t * 0.5) * 0.1;
      
      const pulse = 1 + Math.sin(t * 2) * 0.2;
      glowRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
      <group>
        <Sphere ref={meshRef} args={[size, 16, 16]} position={position}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={2}
            toneMapped={false}
          />
        </Sphere>
        <Sphere ref={glowRef} args={[size * 3, 16, 16]} position={position}>
          <meshBasicMaterial color={color} transparent opacity={0.15} />
        </Sphere>
      </group>
    </Float>
  );
}

// 3D Logo Image Plane with depth
function Logo3D({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current && groupRef.current) {
      // Gentle rotation
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.05;
      
      // Scale based on scroll
      const scale = 1 - scrollProgress * 0.3;
      groupRef.current.scale.setScalar(scale);
      
      // Position based on scroll (moves up and back)
      groupRef.current.position.z = -scrollProgress * 2;
      groupRef.current.position.y = scrollProgress * 0.5;
    }
  });

  // Create a circular gradient texture
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    // Teal gradient background
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    gradient.addColorStop(0, '#2a5f6a');
    gradient.addColorStop(0.7, '#1a4f5a');
    gradient.addColorStop(1, '#0a3a4a');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(256, 256, 240, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw molecular structure
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.6)';
    ctx.lineWidth = 2;
    
    // Hexagons
    const hexRadius = 60;
    const centers = [[256, 200], [196, 290], [316, 290]];
    
    centers.forEach(([cx, cy]) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6 - Math.PI / 2;
        const x = cx + Math.cos(angle) * hexRadius;
        const y = cy + Math.sin(angle) * hexRadius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    });
    
    // Nodes with glow
    const nodeColors = ['#00f5ff', '#40E0D0', '#90EE90', '#DDA0DD', '#BA55D3', '#00FFFF'];
    let nodeIndex = 0;
    centers.forEach(([cx, cy]) => {
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6 - Math.PI / 2;
        const x = cx + Math.cos(angle) * hexRadius;
        const y = cy + Math.sin(angle) * hexRadius;
        
        // Glow
        const nodeGradient = ctx.createRadialGradient(x, y, 0, x, y, 15);
        nodeGradient.addColorStop(0, nodeColors[nodeIndex % nodeColors.length]);
        nodeGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = nodeGradient;
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        
        nodeIndex++;
      }
    });
    
    // Text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('ATLabs', 256, 420);
    
    // Beaker icon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(180, 440);
    ctx.lineTo(180, 480);
    ctx.lineTo(200, 500);
    ctx.lineTo(220, 480);
    ctx.lineTo(220, 440);
    ctx.stroke();
    
    return new THREE.CanvasTexture(canvas);
  }, []);

  return (
    <group ref={groupRef} position={[0, 0, -1]}>
      {/* Main logo disc */}
      <mesh ref={meshRef}>
        <circleGeometry args={[2.5, 64]} />
        <meshStandardMaterial
          map={texture}
          emissive="#00f5ff"
          emissiveIntensity={0.3}
          metalness={0.2}
          roughness={0.8}
        />
      </mesh>
      
      {/* Outer glow ring */}
      <mesh position={[0, 0, -0.01]}>
        <ringGeometry args={[2.45, 2.6, 64]} />
        <meshBasicMaterial color="#00f5ff" transparent opacity={0.5} />
      </mesh>
      
      {/* Inner glow */}
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[2.3, 64]} />
        <meshBasicMaterial color="#00f5ff" transparent opacity={0.05} />
      </mesh>
    </group>
  );
}

// DNA Helix
function DNAHelix({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  const helixPoints = useMemo(() => {
    const points1: [number, number, number][] = [];
    const points2: [number, number, number][] = [];
    
    for (let i = 0; i < 30; i++) {
      const t = i * 0.35;
      const y = (i - 15) * 0.12;
      points1.push([Math.cos(t) * 0.25, y, Math.sin(t) * 0.25]);
      points2.push([Math.cos(t + Math.PI) * 0.25, y, Math.sin(t + Math.PI) * 0.25]);
    }
    return { points1, points2 };
  }, []);

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {helixPoints.points1.map((pos, i) => (
        <Sphere key={`s1-${i}`} args={[0.03, 8, 8]} position={pos}>
          <meshStandardMaterial color="#00f5ff" emissive="#00f5ff" emissiveIntensity={1} toneMapped={false} />
        </Sphere>
      ))}
      {helixPoints.points2.map((pos, i) => (
        <Sphere key={`s2-${i}`} args={[0.03, 8, 8]} position={pos}>
          <meshStandardMaterial color="#c026d3" emissive="#c026d3" emissiveIntensity={1} toneMapped={false} />
        </Sphere>
      ))}
    </group>
  );
}

// Floating molecules cluster
function MoleculeCluster({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const colors = ['#00f5ff', '#c026d3', '#90EE90', '#ff00ff', '#40E0D0'];

  const nodes = useMemo(() => {
    return Array.from({ length: 6 }, () => ({
      pos: [
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.4,
      ] as [number, number, number],
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 0.02 + Math.random() * 0.03,
    }));
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.1} floatIntensity={0.3}>
      <group ref={groupRef} position={position} scale={scale}>
        {nodes.map((node, i) => (
          <Sphere key={i} args={[node.size, 12, 12]} position={node.pos}>
            <meshStandardMaterial color={node.color} emissive={node.color} emissiveIntensity={1.5} toneMapped={false} />
          </Sphere>
        ))}
      </group>
    </Float>
  );
}

// Main Scene
function Scene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, pointer.x * 0.1, 0.02);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, pointer.y * 0.05, 0.02);
    }
  });

  // Generate floating elements
  const orbs = useMemo(() => {
    const count = isMobile ? 20 : 40;
    const colors = ['#00f5ff', '#c026d3', '#90EE90', '#ff00ff', '#40E0D0', '#BA55D3'];
    return Array.from({ length: count }, () => ({
      position: [
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8 - 3,
      ] as [number, number, number],
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 0.02 + Math.random() * 0.04,
      speed: 0.5 + Math.random() * 1,
    }));
  }, []);

  const molecules = useMemo(() => {
    const count = isMobile ? 3 : 6;
    return Array.from({ length: count }, () => ({
      position: [
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 6 - 4,
      ] as [number, number, number],
      scale: 0.8 + Math.random() * 1.2,
    }));
  }, []);

  return (
    <>
      <color attach="background" args={['#050508']} />
      <fog attach="fog" args={['#050508', 5, 25]} />
      
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#00f5ff" />
      <pointLight position={[-10, -10, 5]} intensity={0.5} color="#c026d3" />
      <pointLight position={[0, 0, 5]} intensity={0.8} color="#ffffff" />
      
      <Stars radius={30} depth={30} count={isMobile ? 500 : 1500} factor={3} saturation={0} fade speed={0.5} />
      
      <group ref={groupRef}>
        {/* Main Logo */}
        <Logo3D scrollProgress={scrollProgress} />
        
        {/* Floating orbs */}
        {orbs.map((orb, i) => (
          <GlowingOrb key={i} {...orb} />
        ))}
        
        {/* DNA Helices */}
        <DNAHelix position={[-4, 0, -5]} scale={1.2} />
        <DNAHelix position={[4, 1, -6]} scale={0.8} />
        
        {/* Molecule clusters */}
        {molecules.map((mol, i) => (
          <MoleculeCluster key={i} {...mol} />
        ))}
      </group>
    </>
  );
}

// Export component
export function BackgroundScene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  // Initialize DPR on first render
  const [dpr] = useState(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(window.devicePixelRatio, isMobile ? 1 : 1.5);
  });

  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 55 }}
        dpr={dpr}
        gl={{ 
          antialias: !isMobile, 
          alpha: false,
          powerPreference: 'high-performance',
        }}
      >
        <Scene scrollProgress={scrollProgress} />
      </Canvas>
      
      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/40 pointer-events-none" />
    </div>
  );
}
