# LINE Harness - 管理画面

LINE公式アカウントを管理するためのWebアプリケーションです。

## 機能

- **ダッシュボード**: 友だち数・メッセージ統計・推移グラフ
- **メッセージ配信**: 一斉配信（ブロードキャスト）・送信履歴
- **ユーザー管理**: 友だち一覧・タグ付け・個別メッセージ送信
- **リッチメニュー管理**: 作成・デフォルト設定・削除

## 技術スタック

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- SQLite + Prisma ORM
- LINE Messaging API (@line/bot-sdk)
- NextAuth.js (管理者認証)
- Recharts (グラフ)

## セットアップ

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. 環境変数の設定

```bash
cp .env.example .env
```

`.env` を編集して以下を設定:

- `LINE_CHANNEL_ACCESS_TOKEN`: LINE Developersコンソールから取得
- `LINE_CHANNEL_SECRET`: LINE Developersコンソールから取得
- `NEXTAUTH_SECRET`: ランダムな文字列（`openssl rand -base64 32` で生成）
- `ADMIN_EMAIL`: 管理者のメールアドレス
- `ADMIN_PASSWORD`: 管理者のパスワード

### 3. データベースの初期化

```bash
npx prisma db push
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 にアクセスし、設定したメール・パスワードでログイン。

### 5. LINE Webhookの設定

LINE Developersコンソールで、Webhook URLを以下に設定:

```
https://your-domain.com/api/webhook
```

> 開発時は ngrok 等でトンネリングしてください。

## LINE Developers コンソールでの準備

1. LINE Developers にログイン
2. Messaging API チャネルを作成
3. チャネルアクセストークン（長期）を発行
4. チャネルシークレットを確認
5. Webhook URLを設定し、Webhookの利用をオンに

## ライセンス

MIT
