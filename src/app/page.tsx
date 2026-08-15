import Link from "next/link";
import { GAMES } from "@/platform/games";

export default function Home() {
  return (
    <div className="min-h-dvh bg-[#0a0a0a] text-neutral-100">
      <header className="sticky top-0 z-50 border-b border-neutral-800 bg-[#0a0a0a]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link
            href="/"
            className="font-mono text-sm font-semibold tracking-[0.3em]"
          >
            PLAYGRID
          </Link>
          <span className="font-mono text-[10px] tracking-[0.25em] text-neutral-500">
            WEB GAME PLATFORM
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24">
        <section className="py-10 sm:py-14">
          <p className="mb-3 flex items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-neutral-500">
            <span className="inline-block h-px w-10 bg-neutral-700" />
            BROWSER GAMES / NO DOWNLOAD
          </p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            すぐ遊べる、
            <br className="sm:hidden" />
            ブラウザゲーム。
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
            インストール不要。スマホでもPCでも、タップひとつでゲームが始まります。
          </p>
        </section>

        <section aria-label="ゲーム一覧">
          <h2 className="mb-4 font-mono text-xs tracking-[0.25em] text-neutral-500">
            GAMES — {GAMES.length}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GAMES.map((game, i) => (
              <article
                key={game.slug}
                className="group overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 transition hover:border-neutral-600"
              >
                <Link href={`/games/${game.slug}`} className="block">
                  <div className="relative aspect-video overflow-hidden">
                    <video
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      src={game.video}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-hidden
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-1 font-mono text-[10px] tracking-widest text-neutral-300">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                </Link>

                <div className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold">{game.title}</h3>
                    <div className="flex shrink-0 gap-1.5 pt-1">
                      {game.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-neutral-700 px-2 py-0.5 font-mono text-[9px] tracking-widest text-neutral-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-400">
                    {game.description}
                  </p>
                  <Link
                    href={`/games/${game.slug}`}
                    className="mt-1 inline-flex h-11 items-center justify-center rounded-full bg-neutral-100 font-mono text-xs font-semibold tracking-[0.2em] text-black transition hover:bg-white"
                  >
                    PLAY
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-800 py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-1 px-4 text-center font-mono text-[10px] tracking-[0.2em] text-neutral-500">
          <span>PLAYGRID — WEB GAME PLATFORM</span>
          <span>
            3D components by{" "}
            <a
              href="https://github.com/cortiz2894/stylized-components"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-neutral-300"
            >
              Christian Ortiz (Cortiz)
            </a>{" "}
            — MIT License
          </span>
        </div>
      </footer>
    </div>
  );
}
