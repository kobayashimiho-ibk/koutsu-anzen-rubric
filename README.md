# 🚦 こうつうあんぜん るーぶりっく

とくべつしえんがっこう しょうがくぶ1ねんせい むけの こうつうあんぜん ひょうかアプリです。

## こうせい

```
Vercel (Next.js アプリ) ← せんせいがつかう Web アプリ
         ↕ HTTP
Google Apps Script     ← Web App としてデプロイ
         ↕
Google スプレッドシート  ← きろくのほぞん
```

## セットアップ てじゅん

### ステップ 1：GAS のじゅんび

1. Google スプレッドシートをあたらしくつくる
2. 「かくちょうきのう」→「Apps Script」をひらく
3. `gas/Code.gs` のなかみをはりつけてほぞん
4. スプレッドシートをリロード →「じゅんびする（はじめに）」をクリック

### ステップ 2：GAS を Web App としてデプロイ

1. Apps Script エディタで「デプロイ」→「新しいデプロイ」
2. しゅるい：ウェブアプリ／しっこうするひと：じぶん／アクセス：全員
3. デプロイ後の URL（`https://script.google.com/macros/s/.../exec`）をコピー

### ステップ 3：Vercel にデプロイ

1. [vercel.com](https://vercel.com) でこのリポジトリをインポート
2. 「Environment Variables」に以下をついか：
   - Key: `GAS_URL`  Value: ステップ2のURL
3. 「Deploy」をクリック
