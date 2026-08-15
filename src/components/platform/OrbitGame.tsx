"use client";

import { useRef, useState, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GAME_SECONDS = 20;

interface CoreProps {
  running: boolean;
  onTap: () => void;
}

function Core({ running, onTap }: CoreProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const scale = useRef(1);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += delta * 0.6;
    mesh.current.rotation.y += delta * 0.9;
    scale.current = THREE.MathUtils.lerp(scale.current, 1, delta * 8);
    mesh.current.scale.setScalar(scale.current);
  });

  const handleTap = useCallback(() => {
    if (!running) return;
    scale.current = 1.3;
    onTap();
  }, [running, onTap]);

  return (
    <mesh ref={mesh} onPointerDown={handleTap}>
      <icosahedronGeometry args={[1.2, 0]} />
      <meshStandardMaterial
        color="#7dd3fc"
        emissive="#0ea5e9"
        emissiveIntensity={0.6}
        flatShading
      />
    </mesh>
  );
}

function Rings() {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.z += delta * 0.4;
    group.current.rotation.x += delta * 0.2;
  });
  return (
    <group ref={group}>
      {[1.9, 2.4, 2.9].map((r, i) => (
        <mesh key={r} rotation={[Math.PI / 2 + i * 0.5, i * 0.7, 0]}>
          <torusGeometry args={[r, 0.02, 8, 64]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

export default function OrbitGame() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    setScore(0);
    setTimeLeft(GAME_SECONDS);
    setPhase("playing");
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setPhase("over");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  const onTap = useCallback(() => setScore((s) => s + 1), []);

  return (
    <div className="relative h-full w-full bg-[#050b14]">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4, 5]} intensity={1.4} />
        <Core running={phase === "playing"} onTap={onTap} />
        <Rings />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 font-mono text-sm text-sky-200">
        <span>SCORE {score}</span>
        <span>TIME {timeLeft}s</span>
      </div>

      {phase !== "playing" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/60 px-6 text-center">
          <h2 className="font-mono text-2xl tracking-widest text-sky-100">
            {phase === "ready" ? "ORBIT TAP" : `SCORE: ${score}`}
          </h2>
          <p className="max-w-xs text-sm text-sky-200/80">
            {phase === "ready"
              ? `${GAME_SECONDS}秒間、回転するコアをタップしてスコアを稼ごう！`
              : "もう一度挑戦してハイスコアを更新しよう！"}
          </p>
          <button
            onClick={start}
            className="rounded-full border border-sky-400 px-8 py-3 font-mono text-sm tracking-widest text-sky-100 transition hover:bg-sky-400/20"
          >
            {phase === "ready" ? "START" : "RETRY"}
          </button>
        </div>
      )}
    </div>
  );
}
