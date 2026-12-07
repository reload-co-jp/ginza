import spotsData from "../data/spots.json"
import {
  type Article,
  type EventArticle,
  getAllArticles,
  getEventStatus,
} from "./articles"

/**
 * 会場（スポット）マスタ。記事は event.venue（イベント以外は title）に
 * `match` のいずれかを含むとき、そのスポットの記事として扱う。
 */
export type Spot = {
  id: string
  name: string
  /** 検索で使われる別名。keywords とページ本文に使う。 */
  aliases?: string[]
  match: string[]
  areaId: string
  address?: string
  officialUrl?: string
  description: string
}

const spots = spotsData as Spot[]

export const getAllSpots = (): Spot[] => spots

export const getSpotById = (id: string): Spot | undefined =>
  spots.find((s) => s.id === id)

const matchesSpot = (spot: Spot, article: Article) => {
  const text = article.event?.venue ?? article.title
  return spot.match.some((m) => text.includes(m))
}

/** 記事が属するスポット（最初に一致したもの）。 */
export const getArticleSpot = (article: Article): Spot | undefined =>
  spots.find((spot) => matchesSpot(spot, article))

export const getArticlesBySpotId = (id: string): Article[] => {
  const spot = getSpotById(id)
  return spot ? getAllArticles().filter((a) => matchesSpot(spot, a)) : []
}

const isEvent = (a: Article): a is EventArticle => Boolean(a.event)

/** スポットの記事を開催状況で分ける。イベント以外の記事は news に入る。 */
export const getSpotArticlesByStatus = (id: string, today: string) => {
  const list = getArticlesBySpotId(id)
  const events = list.filter(isEvent)
  const byEnd = (a: EventArticle, b: EventArticle) =>
    a.event.endDate.localeCompare(b.event.endDate) || a.id - b.id
  const byStart = (a: EventArticle, b: EventArticle) =>
    a.event.startDate.localeCompare(b.event.startDate) || a.id - b.id
  return {
    ongoing: events
      .filter((a) => getEventStatus(a.event, today) === "ongoing")
      .sort(byEnd),
    upcoming: events
      .filter((a) => getEventStatus(a.event, today) === "upcoming")
      .sort(byStart),
    ended: events.filter((a) => getEventStatus(a.event, today) === "ended"),
    news: list.filter((a) => !a.event),
  }
}

/** 記事が1件以上あるスポット。記事数の多い順。 */
export const getUsedSpots = (): (Spot & { count: number })[] =>
  spots
    .map((spot) => ({ ...spot, count: getArticlesBySpotId(spot.id).length }))
    .filter((spot) => spot.count > 0)
    .sort((a, b) => b.count - a.count)

/** 同じスポットのほかの記事。開催中・開催予定を先に、新しい順。 */
export const getSameSpotArticles = (
  article: Article,
  today: string,
  limit = 6
): Article[] => {
  const spot = getArticleSpot(article)
  if (!spot) return []
  const rank = (a: Article) =>
    a.event && getEventStatus(a.event, today) === "ended" ? 1 : 0
  return getArticlesBySpotId(spot.id)
    .filter((a) => a.slug !== article.slug)
    .sort(
      (a, b) => rank(a) - rank(b) || b.publishedAt.localeCompare(a.publishedAt)
    )
    .slice(0, limit)
}
