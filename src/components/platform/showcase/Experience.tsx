"use client";

/* eslint-disable react-hooks/immutability -- R3F drives Three.js objects by mutation in useFrame */

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import type { GameDefinition } from "@/platform/games";
import type { ShowcaseConfig } from "./config";
import Carousel from "./Carousel";
import {
  glowVertexShader,
  glowFragmentShader,
  ringsVertexShader,
  ringsFragmentShader,
} from "./shaders";

interface ExperienceProps {
  games: GameDefinition[];
  nav: { index: number; token: number };
  config: ShowcaseConfig;
  phase: React.RefObject<{ settled: boolean }>;
  onActiveChange: (index: number) => void;
  isMobile: boolean;
}

function CameraRig({
  config,
  phase,
  isMobile,
}: {
  config: ShowcaseConfig;
  phase: React.RefObject<{ settled: boolean }>;
  isMobile: boolean;
}) {
  const { camera } = useThree();
  useFrame((state, delta) => {
    const k = 1 - Math.exp(-delta * 3);
    const px = state.pointer.x * config.cameraFollow;
    const py = 0.5 + state.pointer.y * config.cameraFollow * 0.5;
    const pz =
      config.cameraDistance +
      (isMobile ? 8.5 : 0) +
      (phase.current.settled ? -0.35 : 0.45);
    camera.position.x += (px - camera.position.x) * k;
    camera.position.y += (py - camera.position.y) * k;
    camera.position.z += (pz - camera.position.z) * k * 1.4;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function GlowBackdrop({ intensity }: { intensity: number }) {
  const uniforms = useMemo(() => ({ uIntensity: { value: intensity } }), [intensity]);
  return (
    <mesh position={[0, 0, -9]}>
      <planeGeometry args={[38, 24]} />
      <shaderMaterial
        vertexShader={glowVertexShader}
        fragmentShader={glowFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function FloorRings() {
  return (
    <mesh position={[0, -1.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[16, 16]} />
      <shaderMaterial
        vertexShader={ringsVertexShader}
        fragmentShader={ringsFragmentShader}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

export default function Experience({
  games,
  nav,
  config,
  phase,
  onActiveChange,
  isMobile,
}: ExperienceProps) {
  return (
    <>
      <fogExp2 attach="fog" args={["#07222b", config.fogDensity]} />
      <ambientLight intensity={0.8} />
      <CameraRig config={config} phase={phase} isMobile={isMobile} />
      <GlowBackdrop intensity={config.glowIntensity} />
      <FloorRings />
      <Carousel
        games={games}
        nav={nav}
        config={config}
        phase={phase}
        onActiveChange={onActiveChange}
      />
      <EffectComposer multisampling={isMobile ? 0 : 4}>
        <Bloom
          intensity={isMobile ? config.bloomIntensity * 0.6 : config.bloomIntensity}
          luminanceThreshold={0.65}
          luminanceSmoothing={0.35}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.22} darkness={0.72} />
      </EffectComposer>
    </>
  );
}
