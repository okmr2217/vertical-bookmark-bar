# Vertical Bookmark Bar - Claude Code 作業ガイド

## プロジェクト概要

Chrome のブックマークバーを画面右端に縦並び・アイコンのみ・常時表示する **Chrome 拡張機能 (Manifest V3)**。

## 技術スタック

- **Chrome 拡張**: Manifest V3 / Side Panel API / Bookmarks API
- **フレームワーク**: React 19 + TypeScript + Vite
- **スタイル**: Tailwind CSS v4 + shadcn/ui (Tooltip, Popover のみ)
- **Vite プラグイン**: `@crxjs/vite-plugin` (Chrome 拡張ビルド)
- **パッケージマネージャ**: **npm**（pnpm / yarn は使わない）

## 仕様書

実装作業は必ず `docs/SPEC.md` を参照すること。UI 設計・ファイル構成・実装詳細・マイルストーンがすべて記載されている。

## ビルド・動作確認

### ビルド（Claude Code が担当）

```bash
npm run build
```

`dist/` が生成されれば成功。TypeScript エラーがあればビルドは失敗する。

### 動作確認（ユーザーが担当）

Chrome 拡張の実際の動作確認 (`chrome://extensions` での読み込み) はユーザー側で行う。Claude Code はビルド成功までを担当範囲とする。

手順:
1. `chrome://extensions` → デベロッパーモード ON
2. 「パッケージ化されていない拡張機能を読み込む」で `dist/` を選択
3. ツールバーアイコンをクリックして Side Panel を開く

## ディレクトリ構成

仕様書 `docs/SPEC.md` セクション 4 に記載の構成に従う:

```
src/
├── manifest.json
├── background.ts
├── sidepanel/
│   ├── index.html
│   ├── main.tsx
│   ├── App.tsx
│   ├── components/
│   │   ├── BookmarkBar.tsx
│   │   ├── BookmarkItem.tsx
│   │   ├── FolderItem.tsx
│   │   └── FolderPopout.tsx
│   ├── hooks/
│   │   └── useBookmarks.ts
│   ├── lib/
│   │   ├── bookmarks.ts
│   │   └── favicon.ts
│   └── styles.css
└── components/ui/   # shadcn/ui
```

## 注意事項

- `chrome.*` API の型は `@types/chrome` で提供される（インストール必須）
- Side Panel API の制約: サイドパネルは Chrome ウィンドウの**右側**にのみ配置可能（左側は Chrome の仕様上不可）
- MV3 では `chrome://favicon` が非推奨。`chrome.runtime.getURL('/_favicon/')` を使う
- shadcn/ui は Tooltip と Popover のみ使用
