"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { Leva, useControls } from "leva";
import { GAMES } from "@/platform/games";
import { DEFAULT_CONFIG, type ShowcaseConfig } from "./config";
import Experience from "./Experience";
import styles from "./Showcase.module.css";

function useShowcaseConfig(): ShowcaseConfig {
  const d = DEFAULT_CONFIG;
  return useControls("showcase", {
    radius: { value: d.radius, min: 2.5, max: 8, step: 0.1 },
    cardSpacing: { value: d.cardSpacing, min: 0.6, max: 1.2, step: 0.01 },
    curvature: { value: d.curvature, min: 0, max: 0.2, step: 0.005 },
    rotationDuration: { value: d.rotationDuration, min: 0.4, max: 3, step: 0.05 },
    rotationOvershoot: { value: d.rotationOvershoot, min: 0, max: 0.3, step: 0.005 },
    snapStrength: { value: d.snapStrength, min: 0.5, max: 5, step: 0.1 },
    cameraDistance: { value: d.cameraDistance, min: 5, max: 14, step: 0.1 },
    cameraFollow: { value: d.cameraFollow, min: 0, max: 1, step: 0.01 },
    bloomIntensity: { value: d.bloomIntensity, min: 0, max: 2, step: 0.05 },
    fogDensity: { value: d.fogDensity, min: 0, max: 0.12, step: 0.002 },
    inactiveOpacity: { value: d.inactiveOpacity, min: 0.1, max: 1, step: 0.05 },
    inactiveBlur: { value: d.inactiveBlur, min: 0, max: 4, step: 0.1 },
    autoplayDelay: { value: d.autoplayDelay, min: 0, max: 1200, step: 50 },
    videoBrightness: { value: d.videoBrightness, min: 0.4, max: 1.8, step: 0.05 },
    glowIntensity: { value: d.glowIntensity, min: 0, max: 2, step: 0.05 },
  });
}

export default function ShowcaseApp() {
  const config = useShowcaseConfig();
  const [nav, setNav] = useState({ index: 0, token: 0 });
  const phase = useRef({ settled: false });

  const isMobile = useMemo(
    () => typeof window !== "undefined" && window.innerWidth < 768,
    [],
  );

  const goTo = useCallback((index: number) => {
    setNav((n) => ({ index, token: n.token + 1 }));
  }, []);

  const go = useCallback(
    (dir: 1 | -1) => {
      setNav((n) => ({
        index: (n.index + dir + GAMES.length) % GAMES.length,
        token: n.token + 1,
      }));
    },
    [],
  );

  const game = GAMES[nav.index];

  return (
    <div className={styles.stage}>
      <Leva collapsed hidden={isMobile} titleBar={{ title: "SHOWCASE" }} />

      <Canvas
        className={styles.canvas}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.5, DEFAULT_CONFIG.cameraDistance], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Experience
          games={GAMES}
          nav={nav}
          config={config}
          phase={phase}
          onActiveChange={goTo}
          isMobile={isMobile}
        />
      </Canvas>

      <header className={styles.header}>
        <h1 className={styles.logo}>STYLIZED COMPONENTS</h1>
      </header>

      <p className={styles.description}>{game.description}</p>

      <div className={styles.actions}>
        <Link href={`/games/${game.slug}`} className={styles.primaryButton}>
          VIEW DEMO
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
        <a
          href="https://github.com/cortiz2894/stylized-components#readme"
          target="_blank"
          rel="noreferrer"
          className={styles.ghostButton}
        >
          TUTORIAL
        </a>
        <a
          href="https://github.com/cortiz2894/stylized-components"
          target="_blank"
          rel="noreferrer"
          className={styles.ghostButton}
        >
          GITHUB
        </a>
      </div>

      <div className={styles.arrows}>
        <button className={styles.arrow} onClick={() => go(-1)} aria-label="前の作品">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <button className={styles.arrow} onClick={() => go(1)} aria-label="次の作品">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      <div className={styles.thumbs}>
        {GAMES.map((g, i) => (
          <button
            key={g.slug}
            className={`${styles.thumb} ${i === nav.index ? styles.thumbActive : ""}`}
            onClick={() => goTo(i)}
            aria-label={g.title}
          >
            <video
              className={styles.thumbVideo}
              src={g.video}
              muted
              playsInline
              loop
              autoPlay
              preload="metadata"
              aria-hidden
            />
            <span className={styles.thumbLabel}>{g.title}</span>
          </button>
        ))}
      </div>

      <footer className={styles.footer}>
        <span>PLAYGRID — WEB GAME PLATFORM</span>
        <a
          href="https://github.com/cortiz2894/stylized-components"
          target="_blank"
          rel="noreferrer"
        >
          3D COMPONENTS BY CORTIZ — MIT
        </a>
      </footer>
    </div>
  );
}
