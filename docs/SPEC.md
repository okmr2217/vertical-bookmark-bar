# Vertical Bookmark Bar - 仕様書

## 1. 概要

Chrome のブックマークバーを画面左端に縦並び・アイコンのみ・常時表示する Chrome 拡張機能。

### 背景

- Chrome 標準のブックマークバーは横並びのみ
- 既存拡張（Bookmark Sidebar 等）のサイドパネルモードは、アイコンのみ細幅で常時表示する要件を満たせない
- 目標は「タブ上部の横スペースを使わず、ブックマークに常時アクセスできる状態」

### 主要要件

1. 画面左端に縦並びで常時表示
2. アイコンのみ表示（幅 48px 固定）
3. ユーザーのブックマークバー直下のブックマーク・フォルダをすべて表示
4. フォルダはクリックで横にポップアウト展開

### 非要件（スコープ外）

- ブックマークの編集・追加・削除（Chrome 標準UIに委ねる）
- 検索機能（v1では不要）
- 複数プロファイル対応
- Chrome Web Store 公開（自分用＋OSS 公開のみ）
- モバイル対応

---

## 2. 技術スタック

- **Manifest V3** Chrome 拡張
- **Side Panel API** (`chrome.sidePanel`) で常駐化
- **Bookmarks API** (`chrome.bookmarks`) でツリー取得
- **TypeScript** + **React 19** + **Vite**
- **Tailwind CSS v4** + **shadcn/ui**（Tooltip, Popover のみ使用）
- **pnpm**

### なぜ Side Panel API か

Chrome 114+ でネイティブサポートされた常駐サイドパネル機能。`chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` でツールバーアイコンからワンクリック常駐可能。ユーザーが閉じない限り全タブで表示され続ける。

### なぜサイドパネルなのか（content_script ではなく）

- content_script で `position: fixed` の DIV を全ページに注入する方法もあるが、iframe サイト、Chrome 内部ページ（chrome://, chrome-extension://）、拡張のポップアップ等で表示が破綻する
- Side Panel API は Chrome のネイティブUIとして全タブで一貫して動く

### 制約事項（既知）

- Side Panel の幅はユーザーがドラッグでリサイズ可能（Chrome の仕様上、拡張から固定不可）
  - 対策: CSS で最小幅を指定し、コンテンツは常に 48px 前提で描画
  - ユーザーが意図的に広げてもコンテンツは中央寄せのまま破綻しない
- Side Panel は Chrome ウィンドウ右側にのみ配置可能（Chrome 標準）
  - 「左側に配置」は Chrome の制約上不可能
  - Daichi さんの当初要望「左側」は満たせないが、「縦並び・アイコンのみ・常時表示」の本質要件は満たせる
  - この制約は README に明記する

---

## 3. UI 設計

### 3.1 メインバー

```
┌────┐
│ 📌 │  ← ピン留めしたブックマーク（ブックマークバー直下）
├────┤
│ 🅖 │  ← Google (favicon)
│ 🅜 │  ← Gmail
│ 📅 │  ← Calendar
│ 📷 │  ← Photos
│ ... │
├────┤
│ F  │  ← Finance フォルダ（最初の一文字）
│ P  │  ← Projects フォルダ
│ D  │  ← Dev フォルダ
└────┘
```

- 幅: 48px
- 各アイテム: 40x40px（8px 余白含めて 48px 幅に収まる）
- favicon サイズ: 24x24px
- アイテム間: 4px 縦マージン
- 背景: Chrome のダークモード/ライトモード追従（`prefers-color-scheme`）

### 3.2 ブックマーク（リーフノード）

- 表示: `chrome://favicon/size/32@2x/<URL>` または `https://www.google.com/s2/favicons?domain=<host>&sz=64`
  - MV3 では `chrome://favicon` が非推奨のため、`chrome.runtime.getURL(\`_favicon/?pageUrl=...\`)` を使う（MV3 favicon API）
  - フォールバック: Google の s2/favicons
- クリック: 現在のタブでページを開く
- 中クリック / Ctrl+クリック: 新しいタブで開く
- ホバー: ツールチップでブックマークのタイトルを表示（shadcn/ui Tooltip）

### 3.3 フォルダ

- 表示: ブックマーク名の最初の1文字（全角・半角問わず最初の1 grapheme）
  - 例: "Finance" → "F", "仕事" → "仕", "📁 Work" → "📁"
- フォント: system-ui, サイズ 18px, 中央揃え
- 背景: 角丸四角（rounded-md）、薄いグレー背景で「フォルダ感」を出す
- ホバー: ツールチップでフォルダ名をフルで表示
- クリック: 横にポップアウトで子要素を展開（詳細は 3.4）

### 3.4 フォルダポップアウト

- shadcn/ui の Popover を使用
- 配置: フォルダアイコンの右側（`side="right"`）
- 内容: フォルダ内の子要素を**縦並び**で、ここは **favicon + タイトル**（通常のブックマーク表示）
  - ポップアウトは一時的に見るためのビューなので、幅を取ってOK
  - 幅: 240px 固定
- ネストしたフォルダ: 同じく横にさらにポップアウト（再帰）
- 閉じる条件: 
  - 再度フォルダアイコンをクリック
  - ポップアウト外をクリック
  - Esc キー

### 3.5 セパレータ

- Chrome ブックマークバー直下の直接の子ブックマーク（画像で言うと Google〜Bitwarden あたり）と、フォルダ（Finance / Projects / Dev）の間に、薄い横線（1px, opacity 30%）を入れる
- 階層の視覚的区切りとして

---

## 4. ファイル構成

```
vertical-bookmark-bar/
├── public/
│   └── icons/
│       ├── icon16.png
│       ├── icon48.png
│       └── icon128.png
├── src/
│   ├── manifest.json
│   ├── background.ts          # Service Worker
│   ├── sidepanel/
│   │   ├── index.html
│   │   ├── main.tsx
│   │   ├── App.tsx             # エントリ
│   │   ├── components/
│   │   │   ├── BookmarkBar.tsx # メインの縦バー
│   │   │   ├── BookmarkItem.tsx # リーフ（favicon + ツールチップ）
│   │   │   ├── FolderItem.tsx  # フォルダ（最初1文字 + ポップアウト）
│   │   │   └── FolderPopout.tsx # ポップアウト内のリスト
│   │   ├── hooks/
│   │   │   └── useBookmarks.ts # chrome.bookmarks の React フック
│   │   ├── lib/
│   │   │   ├── bookmarks.ts    # bookmarksツリー取得・整形
│   │   │   └── favicon.ts      # favicon URL 解決
│   │   └── styles.css           # Tailwind エントリ
│   └── components/ui/           # shadcn/ui (Tooltip, Popover)
├── vite.config.ts
├── tsconfig.json
├── package.json
├── tailwind.config.ts
├── .gitignore
└── README.md
```

---

## 5. 実装詳細

### 5.1 manifest.json

```json
{
  "manifest_version": 3,
  "name": "Vertical Bookmark Bar",
  "version": "0.1.0",
  "description": "画面右端に縦並び・アイコンのみで常時表示するブックマークバー",
  "permissions": ["bookmarks", "sidePanel", "favicon"],
  "side_panel": {
    "default_path": "sidepanel/index.html"
  },
  "action": {
    "default_title": "Toggle Vertical Bookmark Bar"
  },
  "background": {
    "service_worker": "background.js",
    "type": "module"
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

### 5.2 background.ts

```typescript
// ツールバーアイコン（action）をクリックしたら sidepanel を開く
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));
```

これだけ。Side Panel API の設定はこの1行で完結。

### 5.3 useBookmarks フック

```typescript
// src/sidepanel/hooks/useBookmarks.ts
import { useEffect, useState } from 'react';

export function useBookmarks() {
  const [tree, setTree] = useState<chrome.bookmarks.BookmarkTreeNode[]>([]);

  useEffect(() => {
    const load = async () => {
      const nodes = await chrome.bookmarks.getTree();
      // ブックマークバー（ID "1"）の子要素を取得
      const bookmarksBar = nodes[0]?.children?.find((n) => n.id === '1');
      setTree(bookmarksBar?.children ?? []);
    };
    load();

    // ブックマークの変更を監視して自動更新
    const handlers = ['onCreated', 'onRemoved', 'onChanged', 'onMoved'] as const;
    handlers.forEach((h) => chrome.bookmarks[h].addListener(load));
    return () => {
      handlers.forEach((h) => chrome.bookmarks[h].removeListener(load));
    };
  }, []);

  return tree;
}
```

### 5.4 BookmarkBar.tsx

```tsx
import { useBookmarks } from '../hooks/useBookmarks';
import { BookmarkItem } from './BookmarkItem';
import { FolderItem } from './FolderItem';

export function BookmarkBar() {
  const tree = useBookmarks();

  const bookmarks = tree.filter((n) => n.url); // リーフ
  const folders = tree.filter((n) => !n.url); // フォルダ

  return (
    <div className="flex flex-col items-center gap-1 py-2 w-12 min-w-12">
      {bookmarks.map((b) => (
        <BookmarkItem key={b.id} node={b} />
      ))}
      {bookmarks.length > 0 && folders.length > 0 && (
        <hr className="w-8 border-border opacity-30 my-1" />
      )}
      {folders.map((f) => (
        <FolderItem key={f.id} node={f} />
      ))}
    </div>
  );
}
```

### 5.5 BookmarkItem.tsx

```tsx
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getFaviconUrl } from '../lib/favicon';

export function BookmarkItem({ node }: { node: chrome.bookmarks.BookmarkTreeNode }) {
  const handleClick = (e: React.MouseEvent) => {
    if (!node.url) return;
    if (e.ctrlKey || e.metaKey || e.button === 1) {
      chrome.tabs.create({ url: node.url });
    } else {
      chrome.tabs.update({ url: node.url });
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={handleClick}
          onAuxClick={handleClick}
          className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-accent transition-colors"
        >
          <img src={getFaviconUrl(node.url!)} alt="" className="w-6 h-6" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{node.title || node.url}</TooltipContent>
    </Tooltip>
  );
}
```

### 5.6 FolderItem.tsx

```tsx
import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { FolderPopout } from './FolderPopout';

export function FolderItem({ node }: { node: chrome.bookmarks.BookmarkTreeNode }) {
  const [open, setOpen] = useState(false);
  const firstChar = [...(node.title || '?')][0]; // grapheme 単位で先頭1文字

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button className="w-10 h-10 flex items-center justify-center rounded-md bg-muted hover:bg-accent text-base font-medium transition-colors">
              {firstChar}
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        {!open && <TooltipContent side="right">{node.title}</TooltipContent>}
      </Tooltip>
      <PopoverContent side="right" align="start" className="w-60 p-1">
        <FolderPopout node={node} />
      </PopoverContent>
    </Popover>
  );
}
```

### 5.7 favicon.ts

```typescript
// MV3 の favicon API を使用
// chrome.runtime.getURL('_favicon/') に ?pageUrl= と ?size= をつける
export function getFaviconUrl(pageUrl: string): string {
  const url = new URL(chrome.runtime.getURL('/_favicon/'));
  url.searchParams.set('pageUrl', pageUrl);
  url.searchParams.set('size', '32');
  return url.toString();
}
```

---

## 6. 開発セットアップ

### 6.1 初期化

```bash
pnpm create vite vertical-bookmark-bar --template react-ts
cd vertical-bookmark-bar
pnpm add -D @crxjs/vite-plugin @types/chrome tailwindcss@next @tailwindcss/vite
pnpm add @radix-ui/react-tooltip @radix-ui/react-popover
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add tooltip popover
```

### 6.2 vite.config.ts

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import manifest from './src/manifest.json' assert { type: 'json' };

export default defineConfig({
  plugins: [react(), tailwindcss(), crx({ manifest })],
});
```

### 6.3 動作確認

1. `pnpm build` で `dist/` を生成
2. Chrome の `chrome://extensions` → デベロッパーモードON → 「パッケージ化されていない拡張機能を読み込む」で `dist/` を選択
3. ツールバーのパズルアイコンから「Vertical Bookmark Bar」をピン留め
4. アイコンをクリック → Side Panel が右側に開く

---

## 7. マイルストーン

### M1: MVP（動くもの最優先）

- Side Panel の表示
- ブックマーク・フォルダの取得と縦並び描画
- クリックでページ遷移
- フォルダクリックで子要素を Popover 表示（1階層のみ）

**完了条件: 自分が毎日使い始められる状態**

### M2: 仕上げ

- ツールチップ対応
- Ctrl+クリックで新規タブ
- ネストフォルダ対応（Popover の中からさらに Popover）
- ブックマーク変更時の自動更新（`chrome.bookmarks.onXxx`）
- ダークモード対応

### M3: OSS 公開準備

- README（スクリーンショット、インストール手順、制約事項を明記）
- GitHub Actions で `dist/` を自動ビルドしてリリース ZIP を作成
- LICENSE（MIT）
- dev blog 記事: 「Chrome 拡張で縦型ブックマークバーを作った話」

---

## 8. 既知の論点（実装中に判断するもの）

1. **Popover の開閉アニメーション速度**: shadcn デフォルト（150ms）で行けるはず。違和感あれば調整。
2. **ピン留めブックマークが多すぎてスクロールが必要になったとき**: overflow-y: auto でスクロール対応。スクロールバーは `scrollbar-thin` などで細く。
3. **フォルダの最初1文字が絵文字の場合のフォントサイズ**: 絵文字は視認性が高いので 18px のままでOK。テストで問題出たら調整。
4. **アイコンの `action.default_icon` を用意**: 16/48/128 px の PNG。これだけ Claude Code に頼めない人力タスクなので、Daichi さんのデザインシステム（Soft Stamp）で自作するか、一旦プレーンなアイコンで済ませる。

---

## 9. README に書く制約事項（重要）

- **Chrome の Side Panel API の制約により、サイドパネルは画面の右側にのみ表示されます。左側配置は Chrome 側が対応していないため実装不可能です。**
- Side Panel の幅はユーザーがドラッグでリサイズ可能ですが、本拡張は 48px 幅前提で設計されています。広げた場合はコンテンツが中央寄せになります。
- 本拡張はブックマークの「表示」に特化しており、編集・追加・削除は Chrome 標準UI（ブックマークマネージャ、アドレスバーの☆）から行ってください。
