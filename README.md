# 休暇申請アプリ v1

## 概要

このプロジェクトは、社員の休暇申請と承認を管理するためのWebアプリケーションです。バックエンド API とフロントエンド UI で構成されています。

**開発標準**: [Confluence開発標準ドキュメント](https://atlas-one-yokohamademo-01.atlassian.net/wiki/spaces/P/pages/196837382)

## プロジェクト構成

```
vacation-request-app/
├── backend/              # Node.js/TypeScript バックエンド
│   ├── src/
│   │   ├── index.ts      # エントリーポイント
│   │   ├── app.ts        # Express 初期化
│   │   ├── routes/       # APIルート定義
│   │   ├── services/     # ビジネスロジック
│   │   ├── repositories/ # データアクセス層
│   │   ├── models/       # 型定義・Enum
│   │   ├── middleware/   # ミドルウェア（ログ・エラーハンドラ）
│   │   ├── config/       # 設定
│   │   └── utils/        # ユーティリティ関数
│   ├── tests/            # テスト
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/             # React/TypeScript フロントエンド
│   ├── src/
│   │   ├── index.tsx     # エントリーポイント
│   │   ├── App.tsx       # メインコンポーネント
│   │   ├── components/   # 再利用可能コンポーネント
│   │   ├── pages/        # ページコンポーネント
│   │   ├── api/          # APIクライアント
│   │   ├── hooks/        # カスタムフック
│   │   ├── models/       # 型定義
│   │   ├── utils/        # ユーティリティ
│   │   └── styles/       # CSS
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── db/                   # データベース
│   └── schema.sql        # テーブル定義
│
├── docs/                 # ドキュメント
└── README.md
```

## セットアップ手順

### 前提条件

- Node.js 18.x 以上
- npm または yarn

### バックエンド セットアップ

```bash
cd backend
npm install
```

#### 環境変数の設定

```bash
cp .env.example .env
```

`.env` ファイルで必要に応じて設定を変更してください。

#### 開発サーバーの起動

```bash
npm run dev
```

サーバーは `http://localhost:3000` で起動します。

##### ヘルスチェック

```bash
curl http://localhost:3000/health
```

#### ビルド

```bash
npm run build
```

#### テスト

```bash
npm test
npm run test:coverage  # カバレッジレポート
```

#### Lint / Format

```bash
npm run lint
npm run format
```

### フロントエンド セットアップ

```bash
cd frontend
npm install
```

#### 開発サーバーの起動

```bash
npm run dev
```

アプリケーションは `http://localhost:3001` で起動します。

バックエンド API は `http://localhost:3000` にプロキシされます。

#### ビルド

```bash
npm run build
```

#### プレビュー

```bash
npm run preview
```

#### テスト

```bash
npm test
npm run test:ui  # UI付きテスト
```

#### Lint / Format

```bash
npm run lint
npm run format
```

## API エンドポイント

### ヘルスチェック

```
GET /health
```

### 休暇申請

#### 新規申請作成

```
POST /api/v1/requests
Content-Type: application/json

{
  "employeeId": "emp-001",
  "type": "paid",
  "startDate": "2026-03-01",
  "endDate": "2026-03-03",
  "reason": "家族で旅行"
}
```

**レスポンス**: `201 Created`

#### 申請一覧取得

```
GET /api/v1/requests
GET /api/v1/requests?employeeId=emp-001
```

**レスポンス**: `200 OK`

```json
[
  {
    "id": "req-123",
    "employeeId": "emp-001",
    "type": "paid",
    "startDate": "2026-03-01",
    "endDate": "2026-03-03",
    "reason": "家族で旅行",
    "status": "pending",
    "createdAt": "2026-02-15T10:00:00Z",
    "updatedAt": "2026-02-15T10:00:00Z"
  }
]
```

#### 申請詳細取得

```
GET /api/v1/requests/:id
```

**レスポンス**: `200 OK`

#### 申請を承認

```
PUT /api/v1/requests/:id/approve
Content-Type: application/json

{
  "approverId": "approver-001"
}
```

**レスポンス**: `200 OK`

#### 申請を却下

```
PUT /api/v1/requests/:id/reject
Content-Type: application/json

{
  "approverId": "approver-001",
  "reason": "人数が足りません"
}
```

**レスポンス**: `200 OK`

## 開発標準

このプロジェクトは以下の開発標準に準拠しています：

### 命名規則

- **クラス/型**: `PascalCase` (例: `VacationRequest`)
- **関数/メソッド**: `camelCase` (例: `createRequest`)
- **定数**: `UPPER_SNAKE_CASE` (例: `MAX_VACATION_DAYS`)
- **ファイル名**: `kebab-case` (例: `vacation-request-service.ts`)

### ログ出力

- JSON 形式でログを出力
- リクエストごとに `requestId` を生成・記録
- PII (個人情報) やトークンはログに出力しない

### エラー処理

- **業務例外** (`BUSINESS_xxx`): HTTP 400/409
- **システム例外** (`SYSTEM_xxx`): HTTP 500
- エラーレスポンス形式: `{ errorCode, message, details }`

### バリデーション

- フロントエンド・バックエンド双方で実施
- バリデーションエラーは業務例外として扱う

詳細は [開発標準ドキュメント](https://atlas-one-yokohamademo-01.atlassian.net/wiki/spaces/P/pages/196837382) を参照してください。

## スプリント計画

- **Sprint 1**: 環境構築と基盤開発
- **Sprint 2**: 休暇申請のコア機能開発
- **Sprint 3**: 承認機能と UI 実装
- **Sprint 4**: テスト・品質保証・リリース準備

詳細は [Jira プロジェクト](https://atlas-one-yokohamademo-01.atlassian.net/browse/DEVIN) を参照してください。

## トラブルシューティング

### ポート既に使用中エラー

バックエンド:
```bash
lsof -i :3000
kill -9 <PID>
```

フロントエンド:
```bash
lsof -i :3001
kill -9 <PID>
```

### データベース接続エラー

`db/` ディレクトリが存在することを確認してください。存在しない場合は、サーバー起動時に自動作成されます。

## ライセンス

MIT

## 開発チーム

- Product Manager: [チームメンバー]
- Backend Engineers: [チームメンバー]
- Frontend Engineers: [チームメンバー]

## サポート

問題が発生した場合は、[Jira チケット](https://atlas-one-yokohamademo-01.atlassian.net/browse/DEVIN) を作成してください。
