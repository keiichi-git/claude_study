# 実装タスク指示書一覧（Claude Code 向け）

このフォルダには、オーナーと Antigravity（企画ディレクター役）で決めた実装タスクの指示書を順番に置きます。

## 使い方（オーナー向け）

Claude Code に次のように伝えるだけで実装を進められます：

> `docs/tasks/step01-foundation.md` を実装してください。

## タスク一覧（`[ ]` 未着手 ／ `[-]` 🚧 実装中 ／ `[x]` 完了）

### Phase 1（最小版）
- [ ] **ステップ 1**：[step01-foundation.md](step01-foundation.md) — 土台づくり（プロジェクト初期化・CI 検証・`CCAO-F` ドメイン定義と純粋ロジック）※確定済み・着手可

### 覆面・独立審査（Phase 1 / Phase 2 完了時の品質点検用）
- テンプレート：[blind-review-template.md](blind-review-template.md)

---

## 指示書の書き方（Antigravity・オーナー向け）

1 つの指示書に次を書くと、Claude Code が迷わず実装できます。

1. **目的**：この作業で何ができるようになるか（学習者から見て）
2. **範囲**：やること／やらないこと
3. **仕様**：画面の動き・ルール・文言。`docs/SPEC.md` の該当箇所への参照でもよい
4. **完了条件**：オーナーが確認する手順（例：スマホ幅で○○を押すと△△が出る）
5. **未決事項**：決めきれていない点（Claude Code が実装前に確認する）

## Claude Code 向け共通ルール

- **着手時のステータス共有（必須）**：実装を始める前に、作業ブランチで本ファイル（および `docs/ROADMAP.md`）の該当タスクを `- [ ]` から **`- [-]`（実装中）** に変更してコミット・push し、**Draft PR（またはタイトル先頭 `[WIP]` のオープン PR）** を作成する。
- 着手前に `CLAUDE.md`・`docs/SPEC.md`・`docs/UI_DESIGN.md` を必ず確認する。
- 指示書に「下書き」と書かれているものは着手しない（オーナーに確定したか確認する）。
- 純粋ロジックは `src/core/` に分離し、Vitest の単体テストを追加する。
- 実装完了時は `docs/SPEC.md`（および必要なら `docs/UI_DESIGN.md`）を最新化し、本ファイルと `docs/ROADMAP.md` の該当タスクを **`- [x]`** に更新したうえで、`npm run typecheck` / `npm run test` / `npm run build` 成功 → PR マージ → GitHub Actions の確認まで行う。
