/**
 * Game registry — the single source of truth for every game on the platform.
 *
 * To add a game:
 *   1. Put a preview video (mp4) under public/assets/... and reference it here.
 *   2. Add a `GameDefinition` entry with a unique `slug`.
 *   3. Point `loader` at a client component that renders the game full-screen
 *      (a Three.js <Canvas> filling its parent). The platform shell provides
 *      the surrounding chrome (header, back button, safe areas).
 */
import type { ComponentType } from "react";

export interface GameDefinition {
  /** URL segment: the game is served at /games/<slug>. */
  slug: string;
  title: string;
  /** Short catch copy shown on the card. */
  description: string;
  /** Preview video shown on the home grid card. */
  video: string;
  tags: string[];
  /** Dynamic import of the game's client component. */
  loader: () => Promise<{ default: ComponentType }>;
}

export const GAMES: GameDefinition[] = [
  {
    slug: "water",
    title: "Anime Water",
    description:
      "セルシェーディングの水面を体験。波紋やGPU波シミュレーションをリアルタイムで操作できます。",
    video: "/assets/demos/demo-water.mp4",
    tags: ["3D", "Simulation"],
    loader: () => import("@/components/playground/PlaygroundCanvas"),
  },
  {
    slug: "grass",
    title: "Stylized Grass",
    description:
      "風に揺れる草原の世界。空や季節を切り替えて、スタイライズドな景色を探索しよう。",
    video: "/assets/demos/demo-grass.mp4",
    tags: ["3D", "Exploration"],
    loader: () => import("@/components/grass/GrassCanvas"),
  },
  {
    slug: "orbit",
    title: "Orbit Tap",
    description:
      "回転するコアをタップしてスコアを稼ぐミニゲーム。テンポよく連打してハイスコアを狙え！",
    video: "/assets/creative-boilerplate-2.mp4",
    tags: ["Casual", "Tap"],
    loader: () => import("@/components/platform/OrbitGame"),
  },
];

export function getGame(slug: string): GameDefinition | undefined {
  return GAMES.find((g) => g.slug === slug);
}
