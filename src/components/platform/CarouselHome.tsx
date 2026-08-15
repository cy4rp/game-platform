"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { GAMES } from "@/platform/games";
import styles from "./CarouselHome.module.css";

const AUTO_ADVANCE_MS = 8000;

export default function CarouselHome() {
  const [active, setActive] = useState(0);
  const count = GAMES.length;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => setActive((a) => (a + dir + count) % count),
    [count],
  );

  // Auto-advance, reset whenever the user navigates.
  useEffect(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setActive((a) => (a + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [active, count]);

  // Swipe navigation on touch devices.
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  const game = GAMES[active];

  return (
    <div
      className={styles.stage}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Ambient backdrop: the active video, blurred and dimmed. */}
      {GAMES.map((g, i) => (
        <video
          key={g.slug}
          className={`${styles.backdrop} ${i === active ? styles.backdropActive : ""}`}
          src={g.video}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        />
      ))}
      <div className={styles.vignette} />

      <header className={styles.header}>
        <span className={styles.logo}>PLAYGRID</span>
        <span className={styles.headerRule} />
      </header>

      {/* Card carousel */}
      <div className={styles.carousel}>
        {GAMES.map((g, i) => {
          // Signed shortest offset from the active card: -1, 0, +1 …
          let offset = i - active;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;
          const pos =
            offset === 0 ? styles.center : offset < 0 ? styles.left : styles.right;
          return (
            <article key={g.slug} className={`${styles.card} ${pos}`}>
              <video
                className={styles.cardVideo}
                src={g.video}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden
              />
              <span className={styles.cardShade} />
              <h2 className={styles.cardTitle}>{g.title}</h2>
            </article>
          );
        })}

        <button
          className={`${styles.arrow} ${styles.arrowLeft}`}
          onClick={() => go(-1)}
          aria-label="前のゲーム"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M11 3L5 9l6 6" />
          </svg>
        </button>
        <button
          className={`${styles.arrow} ${styles.arrowRight}`}
          onClick={() => go(1)}
          aria-label="次のゲーム"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M7 3l6 6-6 6" />
          </svg>
        </button>
      </div>

      {/* Description — bottom left */}
      <p className={styles.description}>{game.description}</p>

      {/* Actions — bottom center */}
      <div className={styles.actions}>
        <Link href={`/games/${game.slug}`} className={styles.playButton}>
          PLAY
          <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M0 5h16M12 1l4 4-4 4" />
          </svg>
        </Link>
        <span className={styles.tagList}>
          {game.tags.map((t) => (
            <span key={t} className={styles.tag}>
              {t}
            </span>
          ))}
        </span>
      </div>

      {/* Thumbnails — bottom right */}
      <div className={styles.thumbs}>
        {GAMES.map((g, i) => (
          <button
            key={g.slug}
            className={`${styles.thumb} ${i === active ? styles.thumbActive : ""}`}
            onClick={() => setActive(i)}
            aria-label={g.title}
          >
            <video
              className={styles.thumbVideo}
              src={g.video}
              muted
              loop
              autoPlay
              playsInline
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
          rel="noopener noreferrer"
        >
          3D COMPONENTS BY CORTIZ — MIT
        </a>
      </footer>
    </div>
  );
}
