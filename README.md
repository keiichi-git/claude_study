# claude_study

Claude 認定資格の取得を目指すための、**ブラウザだけで動く学習 Web アプリ**です。

- **インストールもサーバーも不要**：スマホや PC のブラウザで開くだけで学べます
- **データは自分の端末の中だけ**：学習進捗・解答履歴・ブックマーク・メモはブラウザ内に保存され、外部サーバーには送られません
- **ガイド＋クイズ／演習＋進捗管理**：体系的な解説を読んで理解し、シナリオ問題・クイズで定着させ、ドメイン別の弱点と進捗を可視化します

> ⚠️ 本アプリは個人学習用の非公式ツールです。実際の試験問題の転載は行わず、公開されている試験ガイド・公式ドキュメントの概念に基づいたオリジナル教材・演習問題で構成します。

## 開発体制

`kondate-web` で実績のある共同開発体制を採用しています。

- 企画・方針：オーナー ＋ Antigravity（企画ディレクター役）
- 実装・検証：Claude Code（ルールは [CLAUDE.md](CLAUDE.md)）
- 作業の指示書：[docs/tasks/](docs/tasks/README.md)
- 仕様：[docs/SPEC.md](docs/SPEC.md)
- 計画：[docs/ROADMAP.md](docs/ROADMAP.md)
- UI ガイド：[docs/UI_DESIGN.md](docs/UI_DESIGN.md)
- バックログ：[docs/BACKLOG.md](docs/BACKLOG.md)

## 開発用コマンド

```bash
npm install
npm run dev         # 開発サーバー
npm run typecheck   # 型チェック
npm run test        # 単体テスト
npm run build       # ビルド（dist/ に出力）
npm run preview     # ビルド結果をブラウザで確認
```

## 技術スタック

- Vite + React + TypeScript
- Vitest（`src/core/` の純粋ロジック単体テスト）
- ブラウザ内永続化（IndexedDB / localStorage、スキーマバージョン管理つき）
- GitHub Actions による自動チェック（`typecheck` / `test` / `build`）