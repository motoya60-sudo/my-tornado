# Sleemuu API

Sleep x Avatar application API built with Cloudflare Workers and Hono.

## 📚 ドキュメント

### **API仕様書**
- [**API仕様書**](./API_SPECIFICATION.md) - 完全なAPI仕様書（実装と100%一致）
- [**API変更点サマリー**](./API_CHANGES_SUMMARY.md) - 最新の変更点と改善点
- [**Swagger使用方法**](./SWAGGER_README.md) - Swaggerドキュメントの生成・使用方法

### **開発・テスト**
- [**デバッグテストスクリプト**](./debug-test-script.js) - 本番環境でのAPIテスト
- [**実行スクリプト**](./run-debug-tests.sh) - テストの自動実行
- [**設定ファイル**](./debug-config.json) - テスト設定

## 🚀 クイックスタート

### 1. 環境構築
```bash
# 依存関係のインストール
pnpm install

# ローカル開発サーバーの起動
pnpm dev
```

### 2. APIテスト
```bash
# デバッグテストの実行
./run-debug-tests.sh

# 詳細ログ付きで実行
./run-debug-tests.sh --verbose
```

### 3. データベース操作
```bash
# ローカルD1データベースの操作
npx wrangler d1 execute sleemuu_db --command="SELECT name FROM sqlite_master WHERE type='table';"

# リモートD1データベースの操作
npx wrangler d1 execute sleemuu_db --remote --command="SELECT name FROM sqlite_master WHERE type='table';"
```

## 🌐 エンドポイント

### 基本情報
- **本番環境**: `https://sleemuu_api.ken20051205.workers.dev/v1`
- **開発環境**: `http://127.0.0.1:8787/v1`

### 主要エンドポイント
- `GET /health` - ヘルスチェック
- `GET /users/me` - ユーザープロフィール取得
- `GET /dashboard` - ダッシュボード情報
- `POST /sleep-records` - 睡眠セッション開始
- `PUT /sleep-records/{id}` - 睡眠記録完了
- `GET /teams` - チーム一覧取得
- `POST /teams` - チーム作成
- `GET /todos` - TODO一覧取得
- `POST /todo-completions` - TODO完了記録

## 🔐 認証

- **方式**: Bearer JWT
- **取得**: Apple Sign in 完了後
- **有効期限**: 24時間
- **対象**: `/health` 以外の全エンドポイント

## 🗄️ データベース

### D1データベース
- **スキーマ**: [db-schema.sql](./src/lib/db-schema.sql)
- **マイグレーション**: [migrate-schema.sql](./src/lib/migrate-schema.sql)
- **サンプルデータ**: [sample-data.sql](./src/lib/sample-data.sql)

### テーブル構成
- `users` - ユーザー情報
- `teams` - チーム情報
- `sleep_records` - 睡眠記録
- `todos` - TODOマスター
- `todo_completions` - TODO完了記録
- `affection` - アバター好感度

## 🛠️ 開発

### 技術スタック
- **Runtime**: Cloudflare Workers
- **Framework**: Hono
- **Database**: Cloudflare D1 (SQLite)
- **Language**: TypeScript
- **Package Manager**: pnpm

### ディレクトリ構成
```
src/
├── index.ts              # エントリーポイント
├── lib/                  # ユーティリティ
│   ├── db.ts            # データベース操作
│   ├── schemas.ts       # Zodスキーマ
│   └── db-schema.sql    # データベーススキーマ
├── middleware/           # ミドルウェア
│   ├── auth.ts          # 認証
│   ├── admin.ts         # 管理者権限
│   └── logger.ts        # ログ
└── routes/               # ルート定義
    ├── users.ts          # ユーザー関連
    ├── sleep-records.ts  # 睡眠記録
    ├── teams.ts          # チーム管理
    ├── todos.ts          # TODO管理
    ├── dashboard.ts      # ダッシュボード
    └── admin.ts          # 管理者機能
```

## 🧪 テスト

### テスト実行
```bash
# 基本的なテスト
./run-debug-tests.sh

# 詳細ログ付き
./run-debug-tests.sh --verbose

# 特定のエンドポイントのみ
./run-debug-tests.sh --endpoint=health
```

### テスト設定
- **設定ファイル**: `debug-config.json`
- **テストデータ**: 本番環境のサンプルデータを使用
- **認証**: 有効なJWTトークンが必要

## 📊 モニタリング

### ヘルスチェック
```bash
curl https://sleemuu_api.ken20051205.workers.dev/v1/health
```

### ログ確認
```bash
# Cloudflare Workers のログ
npx wrangler tail
```

## 🚀 デプロイ

### 本番環境
```bash
# 本番環境へのデプロイ
npx wrangler deploy
```

### 環境変数
- `D1_DATABASE`: D1データベースのバインディング名
- `JWT_SECRET`: JWT署名用のシークレット

## 🤝 コントリビューション

1. 機能追加・修正の提案
2. バグ報告
3. ドキュメントの改善
4. テストケースの追加

## 📞 サポート

- **開発者**: API仕様書とデバッグツールを参照
- **運用**: ヘルスチェックとログで状況確認
- **問題報告**: GitHub Issues を使用

## 📄 ライセンス

このプロジェクトは内部開発用です。

---

**Sleemuu API v1.0.0**

実装と完全に一致するAPI仕様書と包括的なドキュメントを提供し、開発効率の向上をサポートします。
