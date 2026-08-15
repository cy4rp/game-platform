"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { GAMES, getGame } from "@/platform/games";

function GameLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-black font-mono text-sm tracking-widest text-neutral-400">
      LOADING…
    </div>
  );
}

// Client-only components, created once at module scope (a game is a Three.js
// canvas — it can't render on the server).
const GAME_COMPONENTS: Record<string, ComponentType> = Object.fromEntries(
  GAMES.map((g) => [
    g.slug,
    dynamic(g.loader, { ssr: false, loading: GameLoading }),
  ]),
);

/**
 * The platform chrome around a running game: a slim top bar with a back
 * button, and a full-viewport stage the game component fills.
 */
export default function GameShell({ slug }: { slug: string }) {
  const game = getGame(slug);
  const GameComponent = GAME_COMPONENTS[slug];

  if (!game || !GameComponent) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-black text-neutral-300">
        <p className="font-mono text-sm">GAME NOT FOUND</p>
        <Link href="/" className="text-sky-400 underline">
          ホームに戻る
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-black">
      <header className="z-[60] flex h-12 shrink-0 items-center justify-between border-b border-neutral-800 px-3">
        <Link
          href="/"
          className="flex items-center gap-2 font-mono text-xs tracking-widest text-neutral-300 transition hover:text-white"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M10 3L5 8l5 5" />
          </svg>
          BACK
        </Link>
        <span className="font-mono text-xs tracking-widest text-neutral-400">
          {game.title.toUpperCase()}
        </span>
        <span className="w-14" />
      </header>

      <main className="relative min-h-0 flex-1">
        <GameComponent />
      </main>
    </div>
  );
}
