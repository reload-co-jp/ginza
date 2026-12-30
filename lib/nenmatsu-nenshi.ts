import {
  type EventArticle,
  getArticleBySlug,
  getEventsInRange,
} from "./articles"

/** 年末年始特集の対象期間（この期間に1日でも開催されるイベントを一覧に出す）。 */
export const NENMATSU_NENSHI_RANGE = {
  from: "2026-12-26",
  to: "2027-01-11",
} as const

export type FeatureSection = {
  id: string
  eyebrow: string
  title: string
  lead: string
  slugs: string[]
}

/** 編集部のおすすめ。テーマごとに記事 slug を並べる（表示順のまま）。 */
export const nenmatsuNenshiSections: FeatureSection[] = [
  {
    id: "shogatsu",
    eyebrow: "New Year",
    title: "大晦日・お正月の行事",
    lead: "和光の時計塔が鳴らす「新年の鐘」に始まり、すずらん通りの獅子舞、GINZA SIXの新春能など、銀座ならではの年明けの行事。新潟のお餅や茨城のほしいもなど、お正月らしい味のイベントもそろいます。",
    slugs: [
      "wako-new-year-80th-anniversary-2027",
      "ginza-suzuran-happy-new-year-2027",
      "ginza-six-sale-shinshun-noh-2027",
      "niigata-mochimochi-park-ginza-2027",
      "hoshiimo-zenin-shugo-matsuri-yurakucho-2027",
      "cozy-corner-galette-des-rois-ginza-2027",
    ],
  },
  {
    id: "hatsuuri",
    eyebrow: "Hatsuuri",
    title: "初売り・福袋・新春ポップアップ",
    lead: "百貨店と商業施設の初売りに合わせて、福袋や新春限定のポップアップが集まります。初売りの日程は施設ごとに異なるので、各記事で確認してから出かけましょう。",
    slugs: [
      "matsuya-ginza-fukubukuro-hatsuuri-2027",
      "ginza-six-sale-shinshun-noh-2027",
      "marronnier-the-sale-hatsuuri-2027",
      "tokyo-midtown-hibiya-sale-2027",
      "ahres-lucky-mee-year-popup-ginza-mitsukoshi-2027",
      "tabekko-doubutsu-land-popup-ginza-mitsukoshi-2027",
      "jingisukan-jinkun-popup-hakuhinkan-ginza-2027",
      "engineko-meet-me-in-ginza-tsutaya-2027",
      "kitte-coin-ginza-festa-kotsukaikan-2027",
    ],
  },
  {
    id: "exhibition",
    eyebrow: "Exhibitions",
    title: "年末年始に見に行きたい展覧会",
    lead: "1年のニュースを振り返る報道写真展や、絵本「こどものとも」の70周年展など、休みの日にゆっくり見たい展示。入場無料の展示も多くあります。会場によって年末年始の休館日が異なるので、各記事の開催情報で確認してください。",
    slugs: [
      "hodo-shashin-ten-ginza-mitsukoshi-2026",
      "kodomo-no-tomo-70th-matsuya-ginza-2026",
      "art-aquarium-ginza-kingyo-hyakka-2026",
      "maison-hermes-ann-veronica-janssens-2026",
      "nara-ittobori-hibiya-library-2026",
      "uoto-10th-exhibition-uo10-yurakucho-2026",
      "surroundings-brutus-ginza-sony-park-2026",
      "kabireicho-minamoto-kitchoan-ginza-2026",
    ],
  },
  {
    id: "illumination",
    eyebrow: "Winter lights",
    title: "イルミネーションと冬の遊び",
    lead: "クリスマスが過ぎても、銀座・有楽町・日比谷の冬のイルミネーションは2月ごろまで続きます。GINZA SIXの屋上スケートリンクも年明けまで楽しめます。",
    slugs: [
      "ginza-six-rooftop-skating-rink-2026",
      "hibiya-magic-time-illumination-2026",
      "yurakucho-winter-illumination-2026",
      "higashiginza-wa-to-hikari-winter-festa-2026",
      "tokyo-square-garden-winter-illumination-2026",
    ],
  },
  {
    id: "gourmet",
    eyebrow: "Gourmet",
    title: "冬のグルメ・アフタヌーンティー",
    lead: "年越しそばのつゆも選べる「銀座おだし横丁」や、いちごのアフタヌーンティーなど、冬の銀座の味めぐり。",
    slugs: [
      "ginza-loft-odashi-yokocho-2027",
      "hyatt-centric-ginza-milky-strawberry-afternoon-tea-2026",
      "mitsui-garden-ginza-premier-winter-afternoon-tea-2026",
      "toshi-yoroizuka-new-year-dessert-live-kyobashi-2027",
      "tsugaru-tsunagaru-marche-matsuya-ginza-2027",
    ],
  },
]

const isEventArticle = (a: unknown): a is EventArticle =>
  Boolean(a && typeof a === "object" && "event" in a && a.event)

/** セクションの記事を返す。存在しない slug と、today 時点で終了したイベントは除く。 */
export const getSectionArticles = (
  section: FeatureSection,
  today: string
): EventArticle[] =>
  section.slugs
    .map((slug) => getArticleBySlug(slug))
    .filter(isEventArticle)
    .filter((a) => a.event.endDate >= today)

/** 対象期間に開催されるイベントのうち、today 時点で終了していないもの。 */
export const getNenmatsuNenshiEvents = (today: string): EventArticle[] =>
  getEventsInRange(NENMATSU_NENSHI_RANGE.from, NENMATSU_NENSHI_RANGE.to).filter(
    (a) => a.event.endDate >= today
  )
