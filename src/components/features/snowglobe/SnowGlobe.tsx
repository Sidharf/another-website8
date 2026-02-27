"use client";

import React, { useRef, useMemo, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const SNOW_COUNT = 600;
const GLOBE_RADIUS = 2.2;
const FALL_SPEED = 0.008;
const DRIFT_AMOUNT = 0.003;
const MELT_ZONE_Y = -1.4;
const FIGURE_RADIUS = 0.6;

function Snow() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < SNOW_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.random() * (GLOBE_RADIUS - 0.3);
      arr.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: Math.random() * GLOBE_RADIUS * 0.8 + 0.2,
        z: r * Math.sin(phi) * Math.sin(theta),
        speed: 0.5 + Math.random() * 1.0,
        drift: (Math.random() - 0.5) * 2,
        opacity: 1,
        scale: 0.02 + Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  const isNearFigure = useCallback((x: number, z: number) => {
    const positions = [
      { x: 0, z: 0 },
      { x: -0.45, z: 0.15 },
      { x: 0.45, z: 0.15 },
    ];
    for (const pos of positions) {
      const dx = x - pos.x;
      const dz = z - pos.z;
      if (Math.sqrt(dx * dx + dz * dz) < FIGURE_RADIUS) return true;
    }
    return false;
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const time = performance.now() * 0.001;

    for (let i = 0; i < SNOW_COUNT; i++) {
      const p = particles[i];

      p.y -= p.speed * FALL_SPEED * (delta * 60);
      p.x += Math.sin(time + p.phase) * DRIFT_AMOUNT * p.drift;
      p.z += Math.cos(time + p.phase * 1.3) * DRIFT_AMOUNT * p.drift;

      const distFromCenter = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
      if (distFromCenter > GLOBE_RADIUS - 0.2) {
        const norm = (GLOBE_RADIUS - 0.3) / distFromCenter;
        p.x *= norm;
        p.z *= norm;
      }

      if (p.y < MELT_ZONE_Y && isNearFigure(p.x, p.z)) {
        p.opacity -= delta * 0.25;
        if (p.opacity <= 0) {
          p.y = GLOBE_RADIUS * 0.5 + Math.random() * GLOBE_RADIUS * 0.4;
          p.x = (Math.random() - 0.5) * GLOBE_RADIUS * 1.2;
          p.z = (Math.random() - 0.5) * GLOBE_RADIUS * 1.2;
          p.opacity = 1;
        }
      } else if (p.y < -GLOBE_RADIUS + 0.3) {
        p.y = GLOBE_RADIUS * 0.5 + Math.random() * GLOBE_RADIUS * 0.4;
        p.x = (Math.random() - 0.5) * GLOBE_RADIUS * 1.2;
        p.z = (Math.random() - 0.5) * GLOBE_RADIUS * 1.2;
        p.opacity = 1;
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.scale * p.opacity);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, SNOW_COUNT]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.9} />
    </instancedMesh>
  );
}

function Person({
  position,
  height,
  color,
  headColor,
}: {
  position: [number, number, number];
  height: number;
  color: string;
  headColor: string;
}) {
  const bodyHeight = height * 0.6;
  const headRadius = height * 0.18;
  const bodyRadius = height * 0.15;
  const baseY = position[1];

  return (
    <group position={position}>
      {/* Body */}
      <mesh position={[0, baseY + bodyHeight / 2, 0]}>
        <capsuleGeometry args={[bodyRadius, bodyHeight * 0.5, 8, 16]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Head */}
      <mesh position={[0, baseY + bodyHeight + headRadius * 0.8, 0]}>
        <sphereGeometry args={[headRadius, 16, 16]} />
        <meshStandardMaterial color={headColor} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Family() {
  return (
    <group position={[0, -GLOBE_RADIUS + 0.5, 0]}>
      {/* Parent 1 */}
      <Person
        position={[-0.45, 0, 0.15]}
        height={1.5}
        color="#c0392b"
        headColor="#f5cba7"
      />
      {/* Parent 2 */}
      <Person
        position={[0.45, 0, 0.15]}
        height={1.4}
        color="#27ae60"
        headColor="#f5cba7"
      />
      {/* Child */}
      <Person
        position={[0, 0, 0.35]}
        height={0.95}
        color="#2980b9"
        headColor="#f5cba7"
      />
    </group>
  );
}

function GlassSphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      <meshPhysicalMaterial
        transmission={0.95}
        thickness={0.5}
        roughness={0.05}
        ior={1.5}
        envMapIntensity={1}
        transparent
        opacity={0.3}
        color="#e8f4f8"
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function SnowGround() {
  return (
    <mesh
      position={[0, -GLOBE_RADIUS + 0.15, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <circleGeometry args={[GLOBE_RADIUS * 0.85, 48]} />
      <meshStandardMaterial color="#f0f0f0" roughness={0.9} />
    </mesh>
  );
}

function Base() {
  return (
    <group position={[0, -GLOBE_RADIUS - 0.35, 0]}>
      {/* Main wooden base */}
      <mesh>
        <cylinderGeometry args={[GLOBE_RADIUS * 0.9, GLOBE_RADIUS * 1.0, 0.7, 48]} />
        <meshStandardMaterial color="#5D3A1A" roughness={0.8} metalness={0.1} />
      </mesh>
      {/* Gold rim */}
      <mesh position={[0, 0.35, 0]}>
        <torusGeometry args={[GLOBE_RADIUS * 0.88, 0.04, 16, 48]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Bottom rim */}
      <mesh position={[0, -0.35, 0]}>
        <torusGeometry args={[GLOBE_RADIUS * 0.98, 0.03, 16, 48]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
    }
  });

  return (
    <group ref={groupRef}>
      <Snow />
      <Family />
      <SnowGround />
      <GlassSphere />
      <Base />
    </group>
  );
}

const SnowGlobe: React.FC = () => {
  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Canvas
        camera={{ position: [0, 1, 7], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]} intensity={1.0} color="#fff5e6" />
        <pointLight position={[-3, 3, -3]} intensity={0.5} color="#ffd4a3" />
        <pointLight position={[0, -3, 4]} intensity={0.3} color="#c9e8ff" />
        <spotLight
          position={[0, 8, 0]}
          angle={0.5}
          penumbra={1}
          intensity={0.6}
          color="#fff"
        />
        <Scene />
        <Environment preset="city" />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};

export default SnowGlobe;
