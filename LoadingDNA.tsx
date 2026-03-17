'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';

function LoadingDNAHelix() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 2;
    }
  });

  // Generate DNA helix points
  const helixPoints = [];
  const colors = ['#00f5ff', '#c026d3'];
  
  for (let i = 0; i < 30; i++) {
    const t = i * 0.25;
    const y = (i - 15) * 0.08;
    
    helixPoints.push({
      pos1: [Math.cos(t) * 0.2, y, Math.sin(t) * 0.2] as [number, number, number],
      pos2: [Math.cos(t + Math.PI) * 0.2, y, Math.sin(t + Math.PI) * 0.2] as [number, number, number],
      color1: colors[i % 2],
      color2: colors[(i + 1) % 2],
    });
  }

  return (
    <group ref={groupRef}>
      {helixPoints.map((point, i) => (
        <group key={i}>
          <Sphere args={[0.03, 8, 8]} position={point.pos1}>
            <meshStandardMaterial
              color={point.color1}
              emissive={point.color1}
              emissiveIntensity={0.8}
            />
          </Sphere>
          <Sphere args={[0.03, 8, 8]} position={point.pos2}>
            <meshStandardMaterial
              color={point.color2}
              emissive={point.color2}
              emissiveIntensity={0.8}
            />
          </Sphere>
        </group>
      ))}
    </group>
  );
}

export function LoadingDNA() {
  return (
    <div className="w-20 h-20">
      <Canvas camera={{ position: [0, 0, 2], fov: 50 }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[5, 5, 5]} intensity={0.8} color="#00f5ff" />
        <pointLight position={[-5, -5, 5]} intensity={0.5} color="#c026d3" />
        <LoadingDNAHelix />
      </Canvas>
    </div>
  );
}
