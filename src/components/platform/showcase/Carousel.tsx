"use client";

/* eslint-disable react-hooks/immutability -- carousel state (rotation, videos, shared phase) is animated imperatively via GSAP/useFrame */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import type { GameDefinition } from "@/platform/games";
import type { ShowcaseConfig } from "./config";
import MediaCard from "./MediaCard";

const TWO_PI = Math.PI * 2;

interface CarouselProps {
  games: GameDefinition[];
  nav: { index: number; token: number };
  config: ShowcaseConfig;
  phase: React.RefObject<{ settled: boolean }>;
  onActiveChange: (index: number) => void;
}

export default function Carousel({
  games,
  nav,
  config,
  phase,
  onActiveChange,
}: CarouselProps) {
  const count = games.length;
  const step = (TWO_PI / count) * config.cardSpacing;

  const groupRef = useRef<THREE.Group>(null);
  const rot = useRef({ angle: 0 });
  const tween = useRef<gsap.core.Timeline | null>(null);
  const playTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(nav.index);
  activeRef.current = nav.index;

  const videos = useMemo(
    () =>
      games.map((g) => {
        const v = document.createElement("video");
        v.src = g.video;
        v.muted = true;
        v.playsInline = true;
        v.loop = true;
        v.preload = "auto";
        v.addEventListener(
          "loadeddata",
          () => {
            if (v.paused) v.currentTime = 0.1;
          },
          { once: true },
        );
        return v;
      }),
    [games],
  );

  const textures = useMemo(
    () =>
      videos.map((v) => {
        const t = new THREE.VideoTexture(v);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      }),
    [videos],
  );

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
    };
  }, [textures, videos]);

  const pauseAll = () => {
    videos.forEach((v) => v.pause());
  };

  const settle = () => {
    phase.current.settled = true;
    if (playTimeout.current) clearTimeout(playTimeout.current);
    playTimeout.current = setTimeout(() => {
      const v = videos[activeRef.current];
      if (!v) return;
      v.currentTime = 0;
      void v.play().catch(() => {});
    }, config.autoplayDelay);
  };

  const spinTo = (index: number) => {
    const targetBase = -index * step;
    const target =
      targetBase + Math.round((rot.current.angle - targetBase) / TWO_PI) * TWO_PI;

    if (Math.abs(target - rot.current.angle) < 0.002) {
      if (!phase.current.settled) settle();
      return;
    }

    tween.current?.kill();
    if (playTimeout.current) clearTimeout(playTimeout.current);
    phase.current.settled = false;
    pauseAll();

    const dir = Math.sign(target - rot.current.angle) || 1;
    const overshoot = dir * config.rotationOvershoot;
    const dur =
      config.rotationDuration *
      Math.min(1.6, 0.7 + Math.abs(target - rot.current.angle) / step / 2);

    tween.current = gsap
      .timeline({ onComplete: settle })
      .to(rot.current, {
        angle: target + overshoot,
        duration: dur * 0.82,
        ease: "power3.inOut",
      })
      .to(rot.current, {
        angle: target,
        duration: dur * 0.18,
        ease: `back.out(${config.snapStrength})`,
      });
  };

  const spinToRef = useRef(spinTo);
  spinToRef.current = spinTo;

  useEffect(() => {
    spinToRef.current(nav.index);
  }, [nav]);

  // Drag / swipe on the canvas with inertial snap.
  const { gl } = useThree();
  const dragState = useRef({
    dragging: false,
    lastX: 0,
    velocity: 0,
  });

  useEffect(() => {
    const el = gl.domElement;
    const d = dragState.current;

    const onDown = (e: PointerEvent) => {
      d.dragging = true;
      d.lastX = e.clientX;
      d.velocity = 0;
      tween.current?.kill();
      if (playTimeout.current) clearTimeout(playTimeout.current);
      phase.current.settled = false;
      videos.forEach((v) => v.pause());
    };

    const onMove = (e: PointerEvent) => {
      if (!d.dragging) return;
      const dx = e.clientX - d.lastX;
      d.lastX = e.clientX;
      const delta = dx * 0.005;
      rot.current.angle += delta;
      d.velocity = d.velocity * 0.7 + delta * 0.3;
    };

    const onUp = () => {
      if (!d.dragging) return;
      d.dragging = false;
      const projected = rot.current.angle + d.velocity * 14;
      const target = Math.round(projected / step) * step;
      const index =
        ((Math.round(-target / step) % count) + count) % count;

      tween.current?.kill();
      tween.current = gsap
        .timeline({
          onComplete: () => {
            phase.current.settled = true;
            if (playTimeout.current) clearTimeout(playTimeout.current);
            playTimeout.current = setTimeout(() => {
              const v = videos[index];
              if (!v) return;
              v.currentTime = 0;
              void v.play().catch(() => {});
            }, config.autoplayDelay);
          },
        })
        .to(rot.current, {
          angle: target,
          duration: 0.9,
          ease: `back.out(${config.snapStrength * 0.8})`,
        });

      onActiveChange(index);
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [gl, step, count, config.autoplayDelay, config.snapStrength, videos, phase, onActiveChange]);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y = rot.current.angle;
    }
  });

  return (
    <group ref={groupRef}>
      {games.map((g, i) => (
        <MediaCard
          key={g.slug}
          texture={textures[i]}
          videoAspect={16 / 9}
          title={g.title}
          angle={i * step}
          index={i}
          isActive={i === nav.index}
          phase={phase}
          config={config}
          onSelect={(idx) => {
            if (idx !== activeRef.current) onActiveChange(idx);
          }}
        />
      ))}
    </group>
  );
}
