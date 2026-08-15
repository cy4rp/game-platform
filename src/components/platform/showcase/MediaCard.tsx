"use client";

/* eslint-disable react-hooks/immutability -- shader uniforms and mesh transforms are mutated per-frame in useFrame */

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { cardVertexShader, cardFragmentShader } from "./shaders";
import type { ShowcaseConfig } from "./config";

export const CARD_WIDTH = 4.6;
export const CARD_HEIGHT = 2.6;
const CARD_ASPECT = CARD_WIDTH / CARD_HEIGHT;

interface MediaCardProps {
  texture: THREE.VideoTexture;
  videoAspect: number;
  title: string;
  angle: number;
  index: number;
  isActive: boolean;
  phase: React.RefObject<{ settled: boolean }>;
  config: ShowcaseConfig;
  onSelect: (index: number) => void;
}

export default function MediaCard({
  texture,
  videoAspect,
  title,
  angle,
  index,
  isActive,
  phase,
  config,
  onSelect,
}: MediaCardProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const textRef = useRef<THREE.Mesh>(null);
  const worldPos = useRef(new THREE.Vector3());

  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uBrightness: { value: 0.6 },
      uOpacity: { value: 0.0 },
      uBlur: { value: 0.0 },
      uAspect: { value: CARD_ASPECT },
      uVideoAspect: { value: videoAspect },
      uCurve: { value: 0.06 },
      uEdgeGlow: { value: 0.3 },
    }),
    [texture, videoAspect],
  );

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    mesh.getWorldPosition(worldPos.current);
    const depth = THREE.MathUtils.clamp(
      (worldPos.current.z / config.radius + 1) / 2,
      0,
      1,
    );

    const settled = phase.current.settled;
    const front = isActive && settled;

    const targetBrightness = front
      ? config.videoBrightness
      : THREE.MathUtils.lerp(0.25, 0.62, depth);
    const targetOpacity = front
      ? 1
      : THREE.MathUtils.lerp(config.inactiveOpacity * 0.55, config.inactiveOpacity, depth);
    const targetBlur = front ? 0 : config.inactiveBlur;
    const targetScale = front ? 1 : 0.96;
    const targetGlow = front ? 0.55 : 0.15;

    const k = 1 - Math.exp(-delta * (front ? 5.5 : 3.5));
    uniforms.uBrightness.value += (targetBrightness - uniforms.uBrightness.value) * k;
    uniforms.uOpacity.value += (targetOpacity - uniforms.uOpacity.value) * k;
    uniforms.uBlur.value += (targetBlur - uniforms.uBlur.value) * k;
    uniforms.uEdgeGlow.value += (targetGlow - uniforms.uEdgeGlow.value) * k;
    uniforms.uCurve.value = config.curvature;

    const s = mesh.scale.x + (targetScale - mesh.scale.x) * k;
    mesh.scale.setScalar(s);

    const textMat = textRef.current?.material as THREE.Material | undefined;
    if (textMat) {
      textMat.opacity += ((front ? 1 : 0) - textMat.opacity) * k;
    }
  });

  const dragDistance = useRef(0);

  return (
    <group
      position={[
        Math.sin(angle) * config.radius,
        0,
        Math.cos(angle) * config.radius,
      ]}
      rotation={[0, angle, 0]}
    >
      <mesh
        ref={meshRef}
        onPointerDown={(e) => {
          dragDistance.current = 0;
          void e;
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0) dragDistance.current += 1;
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (dragDistance.current < 4) onSelect(index);
        }}
      >
        <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT, 48, 1]} />
        <shaderMaterial
          vertexShader={cardVertexShader}
          fragmentShader={cardFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Text
        ref={textRef}
        position={[-CARD_WIDTH / 2 + 0.28, -CARD_HEIGHT / 2 + 0.34, 0.12]}
        fontSize={0.52}
        anchorX="left"
        anchorY="bottom"
        letterSpacing={0.02}
        color="#ffffff"
        material-transparent
        material-opacity={0}
        material-depthWrite={false}
      >
        {title.toUpperCase()}
      </Text>
    </group>
  );
}
