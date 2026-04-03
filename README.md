# クリニック予約システム

## 機能
- 患者向け予約フォーム（4ステップ）
- 診療科：小児科・内科・婦人科・プラセンタ
- スタッフ管理画面（予約一覧・受診済チェック・PDF出力・枠設定・休診日設定）
- 休診日自動設定（水曜・日曜・第1第3土曜・祝日）
- データはブラウザのlocalStorageに自動保存

---

## Vercelへの公開手順

### ステップ1：GitHubにアップロード

1. [github.com](https://github.com) でアカウント作成（未登録の場合）
2. 右上の「＋」→「New repository」をクリック
3. Repository name: `clinic-reservation`
4. 「Create repository」をクリック
5. 「uploading an existing file」をクリック
6. このZIPを解凍したフォルダの中身を**すべて**ドラッグ&ドロップ
7. 「Commit changes」をクリック

### ステップ2：Vercelにデプロイ

1. [vercel.com](https://vercel.com) でアカウント作成
2. 「Continue with GitHub」でGitHubと連携
3. 「Add New Project」をクリック
4. `clinic-reservation` を選択
5. 設定はそのまま「Deploy」をクリック
6. 数分後に `https://clinic-reservation-xxx.vercel.app` のURLが発行されます

---

## Supabase連携（将来のデータベース接続）

現在はlocalStorageにデータを保存しています。
複数端末・スタッフ間でデータを共有するにはSupabaseが必要です。

### Supabaseのセットアップ

1. [supabase.com](https://supabase.com) で無料アカウント作成
2. 「New Project」を作成
3. Project URLとanon keyをコピー
4. `src/App.jsx` の以下のコメントを外して設定:

```js
import { createClient } from '@supabase/supabase-js'
const SUPABASE_URL = "https://xxxxxxxx.supabase.co"  // ← あなたのURL
const SUPABASE_ANON_KEY = "your-anon-key"             // ← あなたのKey
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
```

### Supabaseのテーブル設計（SQL）

Supabaseの「SQL Editor」で以下を実行してください:

```sql
-- 予約テーブル
create table reservations (
  id text primary key,
  dept text not null,
  date text not null,
  time text not null,
  name text not null,
  phone text not null,
  card_no text,
  memo text,
  status text default 'confirmed',
  visited boolean default false,
  created_at timestamptz default now()
);

-- 予約枠設定テーブル
create table slots (
  dept text not null,
  time text not null,
  capacity integer default 3,
  primary key (dept, time)
);

-- 休診日テーブル
create table holidays (
  date text primary key
);

-- 誰でも読み書きできるように（本番では認証を追加推奨）
alter table reservations enable row level security;
create policy "allow all" on reservations for all using (true);

alter table slots enable row level security;
create policy "allow all" on slots for all using (true);

alter table holidays enable row level security;
create policy "allow all" on holidays for all using (true);
```

---

## ローカルで動かす場合

```bash
# Node.jsが必要です（https://nodejs.org）
npm install
npm run dev
```

ブラウザで http://localhost:5173 を開いてください。
