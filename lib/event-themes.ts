import { type EventArticle, getAllEvents, getEventStatus } from "./articles"

/** テーマ別イベントページ（/events/theme/[id]/）の定義。 */
export type EventTheme = {
  id: string
  /** リンクに使う短い名前。 */
  name: string
  /** ページの見出し。検索語に合わせる。 */
  title: string
  lead: string
  keywords: string[]
  /** 対応するタグ。タグページからこのページへリンクする。 */
  tagId?: number
  match: (article: EventArticle) => boolean
}

/** 開催中・開催予定がこの件数に満たないテーマは noindex にし、リンクも出さない。 */
export const MIN_THEME_EVENTS = 3

const hasTag = (id: number) => (a: EventArticle) => a.tagIds.includes(id)

export const eventThemes: EventTheme[] = [
  {
    id: "free",
    name: "入場無料",
    title: "銀座の無料イベント",
    lead: "入場無料・観覧無料で楽しめる展覧会やギャラリー、イルミネーション、ポップアップなど。会場内の飲食や買い物は有料の場合があります。",
    keywords: ["銀座 無料 イベント", "銀座 無料 展示", "銀座 ギャラリー 無料"],
    tagId: 11,
    match: (a) =>
      hasTag(11)(a) || /^(入場|観覧)?無料$|観覧自由/.test(a.event.price),
  },
  {
    id: "exhibition",
    name: "展覧会",
    title: "銀座の展覧会・美術展",
    lead: "百貨店の催事場、ギャラリー、美術館、有楽町マルイなどで開かれる展覧会。アートや写真のほか、アニメや漫画の原画展も載せています。",
    keywords: ["銀座 展覧会", "銀座 美術展", "有楽町 展覧会", "日比谷 展覧会"],
    tagId: 5,
    match: hasTag(5),
  },
  {
    id: "illumination",
    name: "イルミネーション",
    title: "銀座・有楽町・日比谷のイルミネーション",
    lead: "銀座通り、有楽町駅前、東京ミッドタウン日比谷、京橋など、街歩きしながら楽しめるイルミネーション。点灯時間は会場ごとに異なるので、各記事で確認してください。",
    keywords: [
      "銀座 イルミネーション",
      "有楽町 イルミネーション",
      "日比谷 イルミネーション",
    ],
    tagId: 2,
    match: hasTag(2),
  },
  {
    id: "afternoon-tea",
    name: "アフタヌーンティー",
    title: "銀座のアフタヌーンティー",
    lead: "銀座周辺のホテルやカフェで提供される、期間限定のアフタヌーンティー。料金や提供時間は各記事に載せています。",
    keywords: ["銀座 アフタヌーンティー", "銀座 ホテル アフタヌーンティー"],
    match: (a) => /アフタヌーンティー/.test(a.title),
  },
  {
    id: "gourmet",
    name: "グルメ・限定メニュー",
    title: "銀座のグルメイベント・期間限定メニュー",
    lead: "百貨店の食の催事、屋外のフードイベント、ホテルやカフェの期間限定メニューなど、いま銀座で味わえるもの。",
    keywords: ["銀座 グルメ イベント", "銀座 期間限定 メニュー"],
    tagId: 7,
    match: hasTag(7),
  },
  {
    id: "popup",
    name: "ポップアップ",
    title: "銀座・有楽町のポップアップストア",
    lead: "銀座三越や有楽町マルイ、銀座 蔦屋書店などに登場する期間限定のショップ。入場方法や限定グッズは各記事と公式サイトで確認してください。",
    keywords: [
      "銀座 ポップアップ",
      "有楽町 ポップアップ",
      "有楽町マルイ ポップアップ",
    ],
    match: (a) => /ポップアップ|POP[ -]?UP|期間限定店/i.test(a.title),
  },
  {
    id: "anime",
    name: "アニメ・漫画",
    title: "銀座・有楽町のアニメ・漫画イベント",
    lead: "有楽町マルイや松屋銀座、ギンザミライミュージアムなどで開かれる、アニメ・漫画の原画展、コラボカフェ、ポップアップ。",
    keywords: [
      "銀座 アニメ イベント",
      "有楽町 アニメ イベント",
      "有楽町マルイ イベント",
    ],
    tagId: 6,
    match: hasTag(6),
  },
  {
    id: "kids",
    name: "子ども連れ",
    title: "子どもと楽しむ銀座のイベント",
    lead: "絵本の展覧会やキャラクターの催し、スケートリンクなど、家族で出かけやすいイベント。対象年齢や子ども料金は各記事と公式サイトで確認してください。",
    keywords: ["銀座 子供 イベント", "銀座 子連れ", "有楽町 子供 イベント"],
    tagId: 22,
    match: hasTag(22),
  },
  {
    id: "department-store",
    name: "百貨店の催事",
    title: "銀座の百貨店（デパート）催事情報",
    lead: "銀座三越と松屋銀座の催事場を中心に、百貨店で開かれる展覧会、物産展、期間限定ショップ。最終日は閉場が早まることが多いので、各記事と公式サイトで確認してください。",
    keywords: ["銀座 百貨店 催事", "銀座三越 催事", "松屋銀座 催事"],
    tagId: 12,
    match: hasTag(12),
  },
  {
    id: "live-stage",
    name: "ライブ・舞台",
    title: "銀座・有楽町・日比谷のライブ・コンサート・舞台",
    lead: "東京国際フォーラムや有楽町よみうりホール、博品館劇場などで開かれるコンサート、ミュージカル、お笑いライブ。",
    keywords: ["銀座 ライブ", "有楽町 コンサート", "日比谷 舞台"],
    tagId: 20,
    match: (a) =>
      hasTag(20)(a) ||
      (/ミュージカル/.test(a.title) && /劇場|ホール/.test(a.event.venue)),
  },
]

export const getThemeById = (id: string) => eventThemes.find((t) => t.id === id)

export const getThemeEvents = (theme: EventTheme): EventArticle[] =>
  getAllEvents().filter(theme.match)

/** テーマのイベントを開催状況で分ける。開催中は終了が近い順、開催予定は開始が近い順。 */
export const getThemeEventsByStatus = (theme: EventTheme, today: string) => {
  const events = getThemeEvents(theme)
  const byStatus = (status: string) =>
    events.filter((a) => getEventStatus(a.event, today) === status)
  return {
    ongoing: byStatus("ongoing").sort((a, b) =>
      a.event.endDate.localeCompare(b.event.endDate)
    ),
    upcoming: byStatus("upcoming").sort((a, b) =>
      a.event.startDate.localeCompare(b.event.startDate)
    ),
    ended: byStatus("ended").sort((a, b) =>
      b.event.endDate.localeCompare(a.event.endDate)
    ),
  }
}

/** 検索結果に出す（開催中・開催予定が十分ある）テーマ。 */
export const getIndexableThemes = (today: string) =>
  eventThemes
    .map((theme) => {
      const { ongoing, upcoming } = getThemeEventsByStatus(theme, today)
      return { ...theme, count: ongoing.length + upcoming.length }
    })
    .filter((theme) => theme.count >= MIN_THEME_EVENTS)
