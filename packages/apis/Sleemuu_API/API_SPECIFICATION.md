# Sleemuu API 仕様書

## 📋 基本情報

- **API名**: Sleemuu API
- **バージョン**: 1.0.0
- **ベースURL**: 
  - 本番環境: `https://sleemuu_api.ken20051205.workers.dev/v1`
  - 開発環境: `http://127.0.0.1:8787/v1`
- **認証方式**: Bearer JWT (Apple Sign in)
- **データ形式**: JSON
- **文字エンコーディング**: UTF-8

## 🔐 認証

### JWTトークン
- **取得方法**: Apple Sign in 完了後に発行
- **送信方法**: `Authorization: Bearer <token>` ヘッダー
- **有効期限**: 24時間
- **対象エンドポイント**: `/health` 以外の全エンドポイント

### エラーレスポンス
```json
{
  "code": "UNAUTHORIZED",
  "message": "Missing or invalid Bearer token"
}
```

## 📊 共通レスポンス形式

### 成功レスポンス
```json
{
  "success": true,
  "data": { ... }
}
```

### エラーレスポンス
```json
{
  "code": "ERROR_CODE",
  "message": "エラーの詳細説明"
}
```

### HTTPステータスコード
- `200` - 成功
- `201` - 作成成功
- `400` - リクエストエラー
- `401` - 認証エラー
- `403` - 権限エラー
- `404` - リソース未発見
- `500` - サーバーエラー

## 🏥 ヘルスチェック

### GET /health
APIの稼働状況を確認します。

**レスポンス**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "reqId": "req_123456789"
  }
}
```

## 👤 ユーザー管理

### GET /users/me
ログインユーザーのプロフィール情報を取得します。

**認証**: 必須

**レスポンス**
```json
{
  "id": "user_001",
  "name": "田中太郎",
  "role": "member",
  "team_id": "team_001",
  "sleep_goal": {
    "bedtime": "23:00",
    "wakeup_time": "07:00"
  },
  "selected_todo_ids": ["todo_001", "todo_002"]
}
```

**フィールド説明**
- `id`: ユーザーID
- `name`: ユーザー名（null可）
- `role`: ユーザーロール（`member` または `admin`）
- `team_id`: 所属チームID（null可）
- `sleep_goal.bedtime`: 就寝目標時刻（HH:mm形式）
- `sleep_goal.wakeup_time`: 起床目標時刻（HH:mm形式）
- `selected_todo_ids`: 選択されたTODOのID一覧

## 😴 睡眠記録

### POST /sleep-records
「寝ます」ボタンを押した際に睡眠セッションを開始します。

**認証**: 必須

**リクエストボディ**
```json
{
  "start_intent_at": "2025-08-27T23:00:00Z"
}
```

**フィールド説明**
- `start_intent_at`: 睡眠開始意図時刻（ISO 8601形式）

**レスポンス** (201 Created)
```json
{
  "record_id": "sleep_001"
}
```

**フィールド説明**
- `record_id`: 作成された睡眠記録のID

### PUT /sleep-records/{id}
「起きました」ボタンを押した際に睡眠記録を完了させます。

**認証**: 必須

**パラメータ**
- `id`: 睡眠記録のID

**リクエストボディ**
```json
{
  "phone_locked_at": "2025-08-27T23:05:00Z",
  "phone_unlocked_at": "2025-08-28T07:00:00Z",
  "end_intent_at": "2025-08-28T07:00:00Z",
  "healthkit_data": {
    "in_bed_start": "2025-08-27T23:10:00Z",
    "in_bed_end": "2025-08-28T06:50:00Z",
    "deep_sleep_minutes": 240,
    "rem_sleep_minutes": 120
  }
}
```

**フィールド説明**
- `phone_locked_at`: スマートフォンがロックされた時刻（null可）
- `phone_unlocked_at`: スマートフォンがアンロックされた時刻（null可）
- `end_intent_at`: 睡眠終了意図時刻（null可）
- `healthkit_data.in_bed_start`: ベッドに入った時刻（null可）
- `healthkit_data.in_bed_end`: ベッドから出た時刻（null可）
- `healthkit_data.deep_sleep_minutes`: 深い睡眠時間（分、null可）
- `healthkit_data.rem_sleep_minutes`: REM睡眠時間（分、null可）

**レスポンス** (200 OK)
```json
{
  "message": "Sleep record updated successfully."
}
```

## 📊 ダッシュボード

### GET /dashboard
アプリ起動時に必要な情報を一括で取得します。

**認証**: 必須

**レスポンス**
```json
{
  "last_sleep_record": {
    "id": "sleep_001",
    "start_intent_at": "2025-08-27T23:00:00Z",
    "phone_locked_at": "2025-08-27T23:05:00Z",
    "phone_unlocked_at": "2025-08-28T07:00:00Z",
    "end_intent_at": "2025-08-28T07:00:00Z",
    "healthkit_data": {
      "in_bed_start": "2025-08-27T23:10:00Z",
      "in_bed_end": "2025-08-28T06:50:00Z",
      "deep_sleep_minutes": 240,
      "rem_sleep_minutes": 120
    },
    "created_at": "2025-08-27T23:00:00Z",
    "updated_at": "2025-08-28T07:00:00Z"
  },
  "avatar": {
    "condition": "genki",
    "affinity_score": 85
  },
  "team_summary": {
    "id": "team_001",
    "name": "早起きチーム",
    "members": [
      {
        "user_id": "user_001",
        "name": "田中太郎",
        "sleep_duration_minutes": 470,
        "cycle_deviation_percent": 5.2,
        "sleep_status": "awake",
        "affinity_contribution": 15
      }
    ]
  }
}
```

**フィールド説明**
- `last_sleep_record`: 直近の睡眠記録（記録がない場合はnull）
- `avatar.condition`: アバターの状態（`genki` または `nemui`）
- `avatar.affinity_score`: 好感度スコア（0-100）
- `team_summary`: チームサマリー（チームに所属していない場合はnull）

## 👥 チーム管理

### GET /teams
ユーザーが所属・管理するチームの一覧を取得します。

**認証**: 必須

**レスポンス**
```json
[
  {
    "id": "team_001",
    "name": "早起きチーム",
    "description": "毎日早起きを目指すチーム",
    "invitation_code": "ABC123",
    "member_visibility_settings": {
      "show_sleep_duration": true,
      "show_cycle_deviation": true,
      "show_sleep_status": true,
      "show_affinity_contribution": false
    },
    "created_at": "2025-08-20T10:00:00Z",
    "role": "member"
  }
]
```

**フィールド説明**
- `id`: チームID
- `name`: チーム名
- `description`: チームの説明（null可）
- `invitation_code`: 招待コード
- `member_visibility_settings`: メンバー間の可視性設定
- `created_at`: 作成時刻
- `role`: ユーザーのチーム内での役割（`member` または `admin`）

### POST /teams
新しいチームを作成し、作成者を自動的にメンバーに追加します。

**認証**: 必須

**リクエストボディ**
```json
{
  "name": "早起きチーム",
  "description": "毎日早起きを目指すチーム",
  "member_visibility_settings": {
    "show_sleep_duration": true,
    "show_cycle_deviation": true,
    "show_sleep_status": true,
    "show_affinity_contribution": false
  }
}
```

**フィールド説明**
- `name`: チーム名（必須）
- `description`: チームの説明（任意）
- `member_visibility_settings`: メンバー間の可視性設定（任意、デフォルト値あり）

**レスポンス** (201 Created)
```json
{
  "id": "team_001",
  "name": "早起きチーム",
  "description": "毎日早起きを目指すチーム",
  "invitation_code": "ABC123"
}
```

### GET /teams/{id}
指定されたチームの詳細情報とメンバー情報を取得します。

**認証**: 必須

**パラメータ**
- `id`: チームID

**レスポンス**
```json
{
  "id": "team_001",
  "name": "早起きチーム",
  "description": "毎日早起きを目指すチーム",
  "invitation_code": "ABC123",
  "members": [
    {
      "user_id": "user_001",
      "name": "田中太郎",
      "sleep_duration_minutes": 470,
      "cycle_deviation_percent": 5.2,
      "sleep_status": "awake",
      "affinity_contribution": 15
    }
  ]
}
```

### POST /teams/join
招待コードを使ってチームに参加します。

**認証**: 必須

**リクエストボディ**
```json
{
  "invitation_code": "ABC123"
}
```

**フィールド説明**
- `invitation_code`: 招待コード（必須）

**レスポンス** (200 OK)
```json
{
  "team_id": "team_001",
  "message": "Successfully joined the team."
}
```

## ✅ TODO管理

### GET /todos
ユーザーが選択可能なTODOのリストを取得します。

**認証**: 必須

**レスポンス**
```json
[
  {
    "id": "todo_001",
    "title": "歯を磨く",
    "description": "寝る前の歯磨き",
    "estimated_time_minutes": 3,
    "sort_order": 1000,
    "created_at": "2025-08-20T10:00:00Z"
  }
]
```

**フィールド説明**
- `id`: TODO ID
- `title`: TODOのタイトル
- `description`: TODOの詳細説明（null可）
- `estimated_time_minutes`: 推定所要時間（分、null可）
- `sort_order`: 表示順序
- `created_at`: 作成時刻

### POST /todo-completions
TODOが達成されたことをサーバーに記録します。

**認証**: 必須

**リクエストボディ**
```json
{
  "todo_id": "todo_001",
  "completed_at": "2025-08-27T22:30:00Z"
}
```

**フィールド説明**
- `todo_id`: 完了したTODOのID（必須）
- `completed_at`: 完了時刻（必須）

**レスポンス** (201 Created)
```json
{
  "message": "TODO completion recorded."
}
```

## 🔧 管理者機能

### GET /admin/teams/{id}/report
管理者がチーム全体の活動状況を把握するための統計レポートを取得します。

**認証**: 必須（管理者権限）

**パラメータ**
- `id`: チームID

**レスポンス**
```json
{
  "team_id": "team_001",
  "team_name": "早起きチーム",
  "report_period": "過去7日間",
  "statistics": {
    "active_members": 5,
    "average_sleep_duration_minutes": 465,
    "average_goal_achievement_rate": 85.5,
    "sleep_duration_trends": {
      "2025-08-21": 480,
      "2025-08-22": 465,
      "2025-08-23": 450
    }
  }
}
```

**フィールド説明**
- `team_id`: チームID
- `team_name`: チーム名
- `report_period`: レポート期間
- `statistics.active_members`: アクティブメンバー数
- `statistics.average_sleep_duration_minutes`: 平均睡眠時間（分）
- `statistics.average_goal_achievement_rate`: 平均目標達成率（%）
- `statistics.sleep_duration_trends`: 日別睡眠時間のトレンド（日付: 分）

### POST /admin/teams/{id}/join
管理者権限で任意のユーザーをチームに追加します。

**認証**: 必須（管理者権限）

**パラメータ**
- `id`: チームID

**リクエストボディ**
```json
{
  "user_id": "user_002"
}
```

**フィールド説明**
- `user_id`: チームに追加するユーザーID（必須）

**レスポンス** (200 OK)
```json
{
  "team_id": "team_001",
  "user_id": "user_002",
  "message": "User successfully added to team"
}
```

## 📊 データ型

### 日時
- **形式**: ISO 8601形式
- **例**: `2025-08-27T23:00:00Z`
- **タイムゾーン**: UTC

### 睡眠時間
- **単位**: 分
- **例**: `480` (8時間)

### パーセンテージ
- **範囲**: 0.0 - 100.0
- **小数点以下**: 1桁まで
- **例**: `85.5`

### 真偽値
- **値**: `true` または `false`

### 配列
- **形式**: JSON配列
- **例**: `["item1", "item2"]`

## 🚨 エラーハンドリング

### 共通エラーレスポンス
```json
{
  "code": "ERROR_CODE",
  "message": "エラーの詳細説明"
}
```

### エラーコード一覧
- `BAD_REQUEST`: リクエストの形式が正しくない
- `UNAUTHORIZED`: 認証が必要、または認証に失敗
- `FORBIDDEN`: アクセス権限がない
- `NOT_FOUND`: リソースが見つからない
- `INTERNAL`: サーバー内部エラー

### バリデーションエラー
```json
{
  "code": "BAD_REQUEST",
  "message": "Required field is missing",
  "details": {
    "field": "start_intent_at",
    "issue": "This field is required"
  }
}
```

## 🔄 レート制限

現在、レート制限は実装されていません。

## 📱 モバイル対応

### 推奨設定
- **タイムアウト**: 30秒
- **リトライ**: 3回まで
- **キャッシュ**: 適切なキャッシュヘッダーの設定

### オフライン対応
- ネットワーク接続が不安定な場合のリトライロジック
- ローカルでのデータ保存と後で同期

## 🧪 テスト

### テスト環境
- **URL**: `http://127.0.0.1:8787/v1`
- **データ**: テスト用のサンプルデータが含まれています

### テスト用データ
- ユーザー: `user_001`, `user_002`, `user_003`
- チーム: `team_001`
- TODO: `todo_001`, `todo_002`, `todo_003`

## 📚 参考資料

- [OpenAPI 3.0.3 仕様](https://swagger.io/specification/)
- [Sleemuu API 変更点サマリー](./API_CHANGES_SUMMARY.md)
- [Swagger ドキュメント使用方法](./SWAGGER_README.md)

## 📞 サポート

### 開発者向け
- **GitHub Issues**: バグ報告・機能要望
- **API ドキュメント**: この仕様書
- **デバッグツール**: `debug-test-script.js`

### 運用チーム向け
- **ヘルスチェック**: `/health` エンドポイント
- **ログ**: Cloudflare Workers のログ
- **モニタリング**: レスポンス時間・エラー率

---

**Sleemuu API 仕様書 v1.0.0**

この仕様書は実装と完全に一致しており、フロントエンド開発者が実際に使用できる詳細な情報を含んでいます。
