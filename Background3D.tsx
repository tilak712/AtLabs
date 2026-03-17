'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

// Floating orb
function FloatingOrb({ 
  position, 
  color, 
  size = 0.1,
  speed = 1 
}: { 
  position: [number, number, number]; 
  color: string; 
  size?: number;
  speed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const initialY = position[1];

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = initialY + Math.sin(state.clock.elapsedTime * speed) * 0.3;
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[size, 16, 16]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color}
        emissiveIntensity={0.5}
        transparent
        opacity={0.6}
      />
    </mesh>
  );
}

// DNA helix
function DNAHelix({ offset = 0 }: { offset?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const { spheres1, spheres2, bonds } = useMemo(() => {
    const s1: [number, number, number][] = [];
    const s2: [number, number, number][] = [];
    const b: { start: [number, number, number]; end: [number, number, number] }[] = [];
    
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + offset;
      const y = (i - 6) * 0.25;
      const radius = 0.15;
      
      s1.push([
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      ]);
      
      s2.push([
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius
      ]);
      
      if (i % 2 === 0) {
        b.push({
          start: s1[i],
          end: s2[i]
        });
      }
    }
    
    return { spheres1: s1, spheres2: s2, bonds: b };
  }, [offset]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      {spheres1.map((pos, i) => (
        <mesh key={`s1-${i}`} position={pos}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#00ffc8" emissive="#00ffc8" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {spheres2.map((pos, i) => (
        <mesh key={`s2-${i}`} position={pos}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {bonds.map((bond, i) => (
        <mesh key={`bond-${i}`} position={[
          (bond.start[0] + bond.end[0]) / 2,
          (bond.start[1] + bond.end[1]) / 2,
          (bond.start[2] + bond.end[2]) / 2
        ]}>
          <cylinderGeometry args={[0.008, 0.008, 0.3, 6]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.3} />
        </mesh>
      ))}
    </group>
  );
}

// Molecular ring
function MolecularRing({ position, color, size = 1 }: { position: [number, number, number]; color: string; size?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const atoms = useMemo(() => {
    const a: [number, number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      a.push([
        Math.cos(angle) * 0.15 * size,
        0,
        Math.sin(angle) * 0.15 * size
      ]);
    }
    return a;
  }, [size]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {atoms.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.02 * size, 8, 8]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* Bonds */}
      {atoms.map((pos, i) => {
        const nextPos = atoms[(i + 1) % atoms.length];
        const midPos: [number, number, number] = [
          (pos[0] + nextPos[0]) / 2,
          (pos[1] + nextPos[1]) / 2,
          (pos[2] + nextPos[2]) / 2
        ];
        return (
          <mesh key={`bond-${i}`} position={midPos}>
            <cylinderGeometry args={[0.005 * size, 0.005 * size, 0.15 * size, 6]} />
            <meshStandardMaterial color={color} transparent opacity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}

// Scene
function Scene() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 0]} intensity={0.3} color="#ffffff" />
      
      {/* DNA Helixes */}
      <DNAHelix offset={0} />
      <group position={[2, 0, -1]}>
        <DNAHelix offset={Math.PI / 3} />
      </group>
      <group position={[-2, 0, -1]}>
        <DNAHelix offset={Math.PI / 6} />
      </group>
      
      {/* Floating orbs */}
      <FloatingOrb position={[1.5, 1, -0.5]} color="#00ffc8" size={0.08} speed={0.8} />
      <FloatingOrb position={[-1.5, -0.5, -0.5]} color="#8b5cf6" size={0.1} speed={0.6} />
      <FloatingOrb position={[0.8, -1.2, -0.3]} color="#f59e0b" size={0.06} speed={1.2} />
      <FloatingOrb position={[-0.8, 1.5, -0.4]} color="#ef4444" size={0.07} speed={0.9} />
      <FloatingOrb position={[2, -1, -1]} color="#3b82f6" size={0.05} speed={1.1} />
      <FloatingOrb position={[-2, 0.8, -1.2]} color="#10b981" size={0.06} speed={0.7} />
      
      {/* Molecular rings */}
      <MolecularRing position={[1, 1.5, -2]} color="#00ffc8" size={1.5} />
      <MolecularRing position={[-1.5, -1.5, -2]} color="#8b5cf6" size={1.2} />
    </>
  );
}

// Main component
export function Background3D() {
  const [dpr] = useMemo(() => {
    if (typeof window === 'undefined') return [1];
    return [Math.min(window.devicePixelRatio, 1)];
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
      <Canvas
        camera={{ position: [0, 0, 4], fov: 60 }}
        dpr={dpr}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

export default Background3D;
