# ゲーム追加ガイド（プラットフォーム統合スコープ）

three.js ベースで開発中のゲームコンテンツをこのプラットフォームに追加する際に必要なものをまとめます。

## 必要な成果物（ゲーム側で用意するもの）

### 1. ゲーム本体：React クライアントコンポーネント 1 つ

- `"use client"` のコンポーネントで、**親要素いっぱい（width/height 100%）に描画される**こと。
  React Three Fiber なら `<Canvas>` をルートに置くだけで OK（Canvas は親のサイズにフィットします）。
- 素の three.js の場合も、canvas を親要素サイズにリサイズする実装であれば同様に組み込めます。
- ヘッダー（戻るボタン等）はプラットフォーム側（`GameShell`）が提供するため、ゲーム側では不要。
- SSR 無効（`ssr: false`）で動的 import されるので、`window` / `document` を自由に使えます。

```tsx
// 例: src/components/games/mygame/index.tsx
"use client";
export default function MyGame() {
  return <Canvas>{/* ゲームシーン */}</Canvas>;
}
```

### 2. プレビュー動画（mp4）

- ホームのカード背景として自動再生されます（muted / loop / playsInline）。
- 推奨: 16:9、5〜15 秒、H.264、数 MB 以内（モバイル回線考慮）。
- 配置先: `public/assets/games/<slug>.mp4`

### 3. メタデータ

- `slug`（URL になる一意な英小文字 ID）
- `title`（表示タイトル）
- `description`（カードに出る短い紹介文）
- `tags`（ジャンルタグ 1〜3 個）

## 追加手順（プラットフォーム側の作業は 1 ファイルのみ）

`src/platform/games.ts` の `GAMES` 配列にエントリを 1 件追加するだけです。

```ts
{
  slug: "mygame",
  title: "My Game",
  description: "ゲームの紹介文",
  video: "/assets/games/mygame.mp4",
  tags: ["Action"],
  loader: () => import("@/components/games/mygame"),
},
```

これで自動的に:

- ホーム（`/`）のゲーム一覧にカードが追加され、
- `/games/mygame` でプレイページ（戻るボタン付きシェル）が生成されます（`generateStaticParams` 対応済み）。

## 技術前提

| 項目 | 内容 |
|---|---|
| フレームワーク | Next.js 16 (App Router) / React 19 |
| 3D | three.js 0.182 / @react-three/fiber 9 / drei 10 |
| スタイル | Tailwind CSS 4 |
| ホスティング | Vercel（静的 + クライアントレンダリング） |

three.js のバージョンが大きく異なる場合は依存関係の調整が必要になるため、事前に共有してください。
また、サーバー側 API（スコア保存・ランキング等）が必要な場合は別途スコープを切り出します（現状プラットフォームは完全フロントエンドのみ）。
