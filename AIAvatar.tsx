'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, Box, Cylinder } from '@react-three/drei';
import * as THREE from 'three';

interface AvatarProps {
  isThinking?: boolean;
}

function CyborgScientist({ isThinking = false }: AvatarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyeLeftRef = useRef<THREE.Mesh>(null);
  const eyeRightRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Subtle idle animation
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.02;
    }
    
    if (headRef.current) {
      // Slight head movement
      headRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      headRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.05;
    }

    // Eye glow pulse when thinking
    if (eyeLeftRef.current && eyeRightRef.current) {
      const pulseIntensity = isThinking 
        ? 0.5 + Math.sin(state.clock.elapsedTime * 4) * 0.5
        : 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      
      const material = (eyeLeftRef.current.material as THREE.MeshStandardMaterial);
      if (material) {
        material.emissiveIntensity = pulseIntensity;
      }
      const material2 = (eyeRightRef.current.material as THREE.MeshStandardMaterial);
      if (material2) {
        material2.emissiveIntensity = pulseIntensity;
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, 0]} scale={0.8}>
      {/* Body / Lab Coat */}
      <group position={[0, -0.5, 0]}>
        {/* Torso */}
        <Box args={[0.5, 0.6, 0.25]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#f0f0f0" metalness={0.1} roughness={0.8} />
        </Box>
        {/* Shoulders */}
        <Box args={[0.7, 0.15, 0.25]} position={[0, 0.35, 0]}>
          <meshStandardMaterial color="#f0f0f0" metalness={0.1} roughness={0.8} />
        </Box>
      </group>

      {/* Neck */}
      <Cylinder args={[0.08, 0.1, 0.15, 16]} position={[0, 0.15, 0]}>
        <meshStandardMaterial color="#e0d5c7" metalness={0.1} roughness={0.6} />
      </Cylinder>

      {/* Head */}
      <group ref={headRef} position={[0, 0.45, 0]}>
        {/* Main head shape */}
        <Sphere args={[0.25, 32, 32]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#e0d5c7" metalness={0.1} roughness={0.6} />
        </Sphere>
        
        {/* Hair */}
        <Sphere args={[0.26, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} position={[0, 0.05, 0]}>
          <meshStandardMaterial color="#2a2a3a" metalness={0.3} roughness={0.4} />
        </Sphere>
        
        {/* Eyes */}
        <group position={[0, 0, 0.2]}>
          {/* Left eye */}
          <group position={[-0.08, 0.02, 0]}>
            <Sphere ref={eyeLeftRef} args={[0.04, 16, 16]} position={[0, 0, 0.02]}>
              <meshStandardMaterial 
                color="#00f5ff" 
                emissive="#00f5ff" 
                emissiveIntensity={0.5}
                metalness={0.8}
                roughness={0.2}
              />
            </Sphere>
            {/* Eye socket glow */}
            <Sphere args={[0.05, 16, 16]} position={[0, 0, 0]}>
              <meshBasicMaterial color="#00f5ff" transparent opacity={0.2} />
            </Sphere>
          </group>
          
          {/* Right eye */}
          <group position={[0.08, 0.02, 0]}>
            <Sphere ref={eyeRightRef} args={[0.04, 16, 16]} position={[0, 0, 0.02]}>
              <meshStandardMaterial 
                color="#00f5ff" 
                emissive="#00f5ff" 
                emissiveIntensity={0.5}
                metalness={0.8}
                roughness={0.2}
              />
            </Sphere>
            {/* Eye socket glow */}
            <Sphere args={[0.05, 16, 16]} position={[0, 0, 0]}>
              <meshBasicMaterial color="#00f5ff" transparent opacity={0.2} />
            </Sphere>
          </group>
        </group>
        
        {/* Cybernetic implant on temple */}
        <Box args={[0.08, 0.03, 0.02]} position={[0.22, 0.05, 0.05]} rotation={[0, 0.3, 0]}>
          <meshStandardMaterial 
            color="#c026d3" 
            emissive="#c026d3" 
            emissiveIntensity={0.5}
            metalness={0.9}
            roughness={0.1}
          />
        </Box>
      </group>
      
      {/* Lab coat collar */}
      <group position={[0, 0.1, 0]}>
        <Box args={[0.35, 0.1, 0.05]} position={[0.1, 0, 0.05]} rotation={[0, -0.2, -0.2]}>
          <meshStandardMaterial color="#ffffff" metalness={0.05} roughness={0.9} />
        </Box>
        <Box args={[0.35, 0.1, 0.05]} position={[-0.1, 0, 0.05]} rotation={[0, 0.2, 0.2]}>
          <meshStandardMaterial color="#ffffff" metalness={0.05} roughness={0.9} />
        </Box>
      </group>
    </group>
  );
}

export function AIAvatar({ isThinking = false }: AvatarProps) {
  return (
    <div className="w-24 h-24 md:w-32 md:h-32 flex-shrink-0">
      <Canvas camera={{ position: [0, 0.3, 1.5], fov: 40 }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[3, 3, 3]} intensity={0.8} color="#00f5ff" />
        <pointLight position={[-3, -3, 3]} intensity={0.4} color="#c026d3" />
        <CyborgScientist isThinking={isThinking} />
      </Canvas>
    </div>
  );
}
