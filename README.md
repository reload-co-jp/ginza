# 銀座Now

銀座・有楽町・日比谷で開催中のイベント、展覧会、催事、イルミネーション、ニューオープンなどの最新情報を、ニュース記事として届ける静的Webメディアです。姉妹サイト「アキバLive」（akiba）、浅草（asakusa）と同じ構成（Next.js の静的出力 + JSON 管理）で作っています。

本番URL（予定）: `https://ginza.reload.co.jp`（`NEXT_PUBLIC_SITE_URL` で変更可）

## 技術スタック

- Next.js 16（App Router / `output: "export"`）
- React 19 / TypeScript
- `marked`（記事本文の Markdown 変換）
- Vitest + Testing Library
- GitHub Pages へ自動デプロイ（main への push と毎日 JST 0:05 の再ビルド）

## コマンド

```bash
pnpm install
pnpm dev                 # 開発サーバー
pnpm build               # 静的出力（out/）
pnpm test                # ユニットテスト
pnpm lint
pnpm typecheck
pnpm validate:articles   # data/articles.json の整合性チェック
pnpm geocode:events      # event.address から会場の緯度経度を付与（地図表示用）
pnpm harvest scan        # 新規記事候補の収集（tmp/harvest-queue.json）
pnpm harvest:auto        # 収集 → Claude Code で記事化 → 検証（要 claude CLI）
```

## ページ構成

- `/` トップ（今日の銀座・開催中・これから・今週末・新着・エリア・タグ）
- `/articles/` 新着記事一覧、`/articles/[slug]/` 記事詳細
- `/events/` イベント一覧（開催中・開催予定・終了）
- `/events/today/` 今日行けるイベント
- `/events/this-weekend/` 今週末のイベント
- `/events/upcoming/` これから始まるイベント
- `/events/month/[YYYY-MM]/` 月別のイベント（その月に1日でも開催されるもの）
- `/events/theme/`、`/events/theme/[theme]/` テーマ別のイベント（入場無料、展覧会、アフタヌーンティーなど。定義は `lib/event-themes.ts`）
- `/stations/`、`/stations/[station]/` 駅別（徒歩10分以内のイベント・施設・飲食店。対象は `lib/geo.ts` で `id` を付けた駅）
- `/restaurants/`、`/restaurants/[genre]/` 飲食店のジャンル別（定義は `lib/restaurants.ts`。店名と説明文から自動で分類）
- `/spots/`、`/spots/[spot]/` スポット（会場）別のイベント
- `/areas/`、`/areas/[area]/` エリア別
- `/tags/`、`/tags/[id]/` タグ別
- `/search/` 記事検索（クライアントサイド、`noindex`）
- `/about/`、`/privacy/`
- `/rss.xml`、`/sitemap.xml`、`/news-sitemap.xml`、`/robots.txt`

テーマ別ページは、開催中・開催予定のイベントが3件未満になると `noindex` になり、サイトマップとリンク一覧から外れます。件数が戻れば自動で復帰します。ジャンル別ページは5店舗以上のジャンルだけ作られます。

「今日」「今週末」などの判定はビルド時の日本時間で行います。毎日再ビルドすることで表示を更新します。`GINZA_TODAY=2026-12-24 pnpm build` のように日付を固定して確認できます。

## 回遊導線

記事ページの「あわせて行きたいイベント」や会場の近くの飲食店などは `lib/recommend.ts` で選びます。終了したイベントの記事では、冒頭にこれから行けるイベントを表示します。

サイト内リンクのクリックは、GA4 のイベント `internal_link_click` として送信します。`nav_section` は置き場所（`data-nav` 属性。`Section` では `nav` または `eyebrow`）、`link_path` は遷移先です。GA4 のレポートで置き場所別に見るには、`nav_section` をイベントスコープのカスタムディメンションとして登録してください。

## データ

- `data/articles.json`: 記事（イベント情報を含む）
- `data/tags.json`: タグマスタ
- `data/areas.json`: エリアマスタ（`ginza` / `yurakucho-hibiya` / `higashi-ginza` / `kyobashi`）
- `data/spots.json`: スポット（会場）マスタ。`event.venue`（イベント以外の記事は `title`）に `match` のいずれかを含む記事が、そのスポットのページに載ります。記事が増えた会場は、ここに追加すると「（スポット名） イベント」向けのページが自動で作られます。`category`（種類）は必須、`highlights`（見どころ）・`officialUrl` は任意。緯度経度は `node scripts/geocode-spots.mjs` で住所から付与し、最寄り駅と徒歩の目安・近くのスポット・周辺のイベントの表示に使います（緯度経度がない場合は `access` を手書き）
- `public/images/articles/`: 記事サムネイル

記事の形式・執筆ルールは `.claude/skills/ginza-article-writer/SKILL.md`、情報源の一覧は同ディレクトリの `references/source-list.md` を参照してください。型定義は `lib/articles.ts` にあります。

公開後に本文や開催情報を更新した記事には `updatedAt`（YYYY-MM-DD）を付けます。構造化データの `dateModified`、OGP の `article:modified_time`、`sitemap.xml` の `lastmod` に使われます。

## 新規記事の取得

`.claude/skills/ginza-article-harvester/` が新規記事の収集を担当します。

1. `pnpm harvest scan` で、GINZA OFFICIAL・中央区観光協会・GINZA SIX・東京ミッドタウン日比谷・Ginza Sony Park・東銀座エリアマネジメント・ggg・築地場外市場・PR TIMES（銀座・有楽町・日比谷）・コラボカフェ・銀座経済新聞・松屋銀座・開店閉店.com・ミッドタウン日比谷のお知らせ・GINZA SIX ニュース・レッツエンジョイ東京・ウォーカープラス・Google ニュースを巡回し、既存記事との重複を判定して `tmp/harvest-queue.json` に候補を書き出します。
2. Claude Code で `/ginza-article-harvester` を実行すると、候補の事実確認・記事化・画像保存・検証までを行います。`pnpm harvest:auto` は 1〜2 を続けて実行します（編集できるファイルとコマンドを限定）。
3. 見送った候補は `references/excluded-candidates.jsonl` に記録され、次回以降はスキップされます。

その他のサブコマンド: `pnpm harvest list <情報源|all>`、`detail <url>`、`dedup "<キーワード|URL>"`、`exclude "<url>" "<理由>" "<メモ>"`、`image "<画像URL>" "<slug>"`。詳細は `.claude/skills/ginza-article-harvester/SKILL.md` を参照してください。

## ディレクトリ構成

```text
app/          ルーティング（ページ、RSS、サイトマップ）
components/   共通UI（レイアウト、記事カード、パンくず、検索）
data/         JSONデータ
lib/          データアクセス、日付処理、フィード生成
public/       画像など静的ファイル
scripts/      検証スクリプト
```

## 今後の拡張候補

- 英語・中国語ページ（akiba の `en` / `zh` フィールド方式）
- スポットページへの地図表示
- 記事収集の定期実行（GitHub Actions）
- アクセス解析・広告の導入
