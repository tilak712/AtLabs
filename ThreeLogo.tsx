'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Node colors matching the logo gradient
const NODE_COLORS = [
  '#00FFFF', // Cyan
  '#40E0D0', // Turquoise
  '#90EE90', // Pale lime
  '#DDA0DD', // Plum
  '#BA55D3', // Orchid
  '#00F5FF', // Neon cyan
];

interface NodeProps {
  position: [number, number, number];
  color: string;
  size?: number;
}

function Node({ position, color, size = 0.08 }: NodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current && glowRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.1;
      glowRef.current.scale.setScalar(scale);
    }
  });

  return (
    <Float speed={2} rotationIntensity={0} floatIntensity={0.5}>
      <group position={position}>
        {/* Main node */}
        <mesh ref={meshRef}>
          <sphereGeometry args={[size, 16, 16]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.8}
            metalness={0.3}
            roughness={0.2}
          />
        </mesh>
        {/* Glow effect */}
        <mesh ref={glowRef}>
          <sphereGeometry args={[size * 1.5, 16, 16]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.3}
          />
        </mesh>
      </group>
    </Float>
  );
}

interface BondProps {
  start: [number, number, number];
  end: [number, number, number];
  colorStart: string;
  colorEnd: string;
}

function Bond({ start, end, colorStart, colorEnd }: BondProps) {
  const points = useMemo(() => [
    new THREE.Vector3(...start),
    new THREE.Vector3(...end),
  ], [start, end]);

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, 1, 0.015, 8, false);
  }, [points]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={colorStart}
        emissive={colorStart}
        emissiveIntensity={0.3}
        transparent
        opacity={0.7}
        metalness={0.5}
        roughness={0.3}
      />
    </mesh>
  );
}

// Hexagon structure matching the logo
function HexagonStructure() {
  // Define the 3 interconnected hexagons
  const hexRadius = 0.35;
  const nodes: [number, number, number][] = [];
  const bonds: { start: [number, number, number]; end: [number, number, number]; colorStart: string; colorEnd: string }[] = [];

  // Create first hexagon (center)
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6 - Math.PI / 2;
    nodes.push([
      Math.cos(angle) * hexRadius,
      Math.sin(angle) * hexRadius,
      0
    ]);
  }

  // Create second hexagon (top-left offset)
  const offset2 = [-0.5, 0.35, 0];
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6 - Math.PI / 2;
    nodes.push([
      Math.cos(angle) * hexRadius + offset2[0],
      Math.sin(angle) * hexRadius + offset2[1],
      0.05
    ]);
  }

  // Create third hexagon (top-right offset)
  const offset3 = [0.5, 0.35, 0];
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6 - Math.PI / 2;
    nodes.push([
      Math.cos(angle) * hexRadius + offset3[0],
      Math.sin(angle) * hexRadius + offset3[1],
      0.1
    ]);
  }

  // Create bonds for each hexagon
  for (let h = 0; h < 3; h++) {
    const startIdx = h * 6;
    for (let i = 0; i < 6; i++) {
      const nextI = (i + 1) % 6;
      bonds.push({
        start: nodes[startIdx + i],
        end: nodes[startIdx + nextI],
        colorStart: NODE_COLORS[(startIdx + i) % NODE_COLORS.length],
        colorEnd: NODE_COLORS[(startIdx + nextI) % NODE_COLORS.length],
      });
    }
  }

  return (
    <group>
      {nodes.map((pos, i) => (
        <Node key={i} position={pos} color={NODE_COLORS[i % NODE_COLORS.length]} />
      ))}
      {bonds.map((bond, i) => (
        <Bond key={i} {...bond} />
      ))}
    </group>
  );
}

// Beaker icon as 3D mesh
function BeakerIcon({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} scale={0.15}>
      {/* Flask body */}
      <mesh position={[0, 0, 0]}>
        <coneGeometry args={[0.6, 1.2, 32]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.3}
          transparent
          opacity={0.9}
          metalness={0.1}
          roughness={0.1}
        />
      </mesh>
      {/* Flask neck */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 0.5, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.3}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Liquid inside */}
      <mesh position={[0, -0.2, 0]}>
        <coneGeometry args={[0.4, 0.5, 32]} />
        <meshStandardMaterial
          color="#00f5ff"
          emissive="#00f5ff"
          emissiveIntensity={0.8}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  );
}

interface ThreeLogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
}

export function ThreeLogo({ size = 1, showText = true }: ThreeLogoProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Slower rotation on mobile to save battery
      const rotationSpeed = window.innerWidth < 768 ? 0.1 : 0.15;
      groupRef.current.rotation.y += delta * rotationSpeed;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group ref={groupRef} scale={size}>
      {/* Background circle */}
      <mesh position={[0, 0, -0.1]}>
        <circleGeometry args={[1.2, 64]} />
        <meshStandardMaterial
          color="#1a4f5a"
          emissive="#2a5f6a"
          emissiveIntensity={0.2}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>
      
      {/* Outer ring glow */}
      <mesh position={[0, 0, -0.12]}>
        <ringGeometry args={[1.15, 1.25, 64]} />
        <meshBasicMaterial
          color="#00f5ff"
          transparent
          opacity={0.4}
        />
      </mesh>

      {/* Hexagon molecular structure */}
      <HexagonStructure />

      {/* Beaker icon */}
      <BeakerIcon position={[-0.55, -0.7, 0.1]} />

      {/* ATlabs text */}
      {showText && (
        <group position={[0, -0.75, 0.1]}>
          <Text
            fontSize={0.22}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            font="/fonts/Inter-Bold.woff"
          >
            ATlabs
          </Text>
          {/* Text glow */}
          <Text
            fontSize={0.22}
            color="#00f5ff"
            anchorX="center"
            anchorY="middle"
            font="/fonts/Inter-Bold.woff"
            position={[0, 0, -0.01]}
          >
            <meshBasicMaterial
              color="#00f5ff"
              transparent
              opacity={0.3}
            />
            ATlabs
          </Text>
        </group>
      )}
    </group>
  );
}

// Simple inline logo for chat header
export function InlineLogo({ size = 0.5 }: { size?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group ref={groupRef} scale={size}>
      {/* Simplified molecule */}
      {NODE_COLORS.slice(0, 5).map((color, i) => {
        const angle = (i * Math.PI * 2) / 5;
        return (
          <Node
            key={i}
            position={[Math.cos(angle) * 0.3, Math.sin(angle) * 0.3, 0]}
            color={color}
            size={0.05}
          />
        );
      })}
      {/* Center node */}
      <Node position={[0, 0, 0]} color="#00f5ff" size={0.07} />
    </group>
  );
}
