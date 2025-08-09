# Tornado-01 運用・開発ガイド

---

## 1. プロジェクト概要

Tornado-01は、モノレポ（Monorepo）構成を採用したTypeScriptベースのプロジェクトです。  
主に以下の複数アプリケーション・API群で構成されており、Web/ネイティブアプリやAPIサーバなどを統合的に管理しています。

- packages/apis/Sleemuu_API: Cloudflare Workers上で動作するAPIサービス（Honoフレームワーク利用）
- packages/apps/Sleemuu: （React Nativeアプリ）
- packages/apps/Sleemuu_Admin: (Reactアプリ)

### 主な特徴

- TypeScriptが主要言語
- モノレポ管理（`packages/`以下にアプリ/ライブラリ/APIを配置）
- パッケージマネージャーはpnpm
- Lint/フォーマットはESLint・Prettierを採用
- .vscode設定で保存時の自動整形を推奨
- Cloudflare Workers・HonoによるAPI構築
- Expoやネイティブアプリ開発も想定

---

## 2. パッケージマネージャーと開発ツール

- ルートのpackage.jsonより、**pnpm（モノレポ向きパッケージマネージャー）を利用**
- devDependencies: ESLint, Prettier
- scripts:
  - `pnpm --filter <パッケージ名> <コマンド>` 形式で各パッケージを個別開発
- APIパッケージ（Sleemuu_API）はnpm scriptsでwrangler（Cloudflare公式CLI）を利用

---

## 3. ディレクトリ構成

```
Tornado-01/
├── .gitignore
├── package.json
├── .vscode/
│   └── settings.json
└── packages/
    ├── apis/
    │   └── Sleemuu_API/
    │       ├── package.json
    │       ├── .gitignore
    │       ├── README.md
    │       └── src/
    │           └── index.ts
    └── apps/
        └── Sleemuu/
```

---

## 4. 開発・運用フロー

### ブランチ戦略

- mainブランチは常にデプロイ可能な状態を保つ
- 機能追加・修正はfeature/ブランチで作業、PRでmainへマージ

### コード管理・レビュー

- すべての変更はPull Request（PR）で提出。原則レビュー必須
- ESLint/Prettierによる自動整形・静的解析を推奨

### CI/CD

- GitHub Actionsなどで
  - Lint/型チェック
  - 各パッケージのテスト
  - mainマージ時に自動デプロイ
- Sleemuu_APIはwranglerによるCloudflare Workersデプロイ
  - `pnpm --filter Sleemuu_API run deploy` でAPIをCloudflareへデプロイ

### ドキュメント・環境構築

- READMEやパッケージごとの説明を必ずメンテナンス
- .envファイル等の機密情報はバージョン管理対象外（.gitignoreで除外）

---

## 5. 個別パッケージ開発ガイド

### セットアップ・起動

```sh
cd packages/[特定のディレクトリ]
pnpm install
pnpm run dev
```
または
```sh
//API
pnpm run dev:api
//React Native
pnpm run dev:native:ios
//React
pnpm run dev:web
```

### デプロイ

```sh
pnpm run deploy
```

### 型生成

```sh
pnpm run cf-typegen
```

- HonoでCloudflare Bindings型を利用する場合はREADMEを参照

---

## 6. .gitignoreの主な内容

- node_modules, .expo, dist, web-build など開発/ビルド成果物を除外
- .env*.local などローカル環境変数ファイル除外
- macOSやIDE,ログファイルなども適切に除外

---

## 7. VSCode設定

- 保存時に全コードの整形・インポート順序・メンバー順序を自動化推奨
  - .vscode/settings.json にて明示的に設定

---

## 8. セキュリティ・運用

- SecretsやAPIキーなどは必ずGitHub SecretsやCloudflare環境変数経由で管理
- (Cloudflareアカウントの共有は難しいので、Slack経由で必要なSecretsなどは送信してください)

---

## 参考

- [pnpm公式](https://pnpm.io/)
- [Cloudflare Workersドキュメント](https://developers.cloudflare.com/workers/)
- [Hono公式](https://hono.dev/)
- [GitHub Actionsドキュメント](https://docs.github.com/ja/actions)

---

ご不明点や新規追加事項はチームでIssue/Discussionを活用ください。