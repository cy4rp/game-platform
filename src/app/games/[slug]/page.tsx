import { notFound } from "next/navigation";
import GameShell from "@/components/platform/GameShell";
import { GAMES, getGame } from "@/platform/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!getGame(slug)) notFound();
  return <GameShell slug={slug} />;
}
