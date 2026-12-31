import {
  type Article,
  type EventArticle,
  getAllEvents,
  getEventStatus,
  getOngoingEvents,
  getRelatedArticles,
} from "./articles"
import { getIndexableThemes } from "./event-themes"
import { distanceMeters, getNearbyStations, walkMinutes } from "./geo"
import {
  getArticlePoint,
  getRestaurantsNearPoint,
  getSameSpotArticles,
} from "./spots"

export type NextRead = {
  article: EventArticle
  /** 薦める理由。リンクに添えて表示する。 */
  reason: string
}

const NEARBY_METERS = 500

const isActiveEvent =
  (today: string) =>
  (a: Article): a is EventArticle =>
    a.event != null && getEventStatus(a.event, today) !== "ended"

/** 会場の近く（500m 以内）で開催中・開催予定のイベント。開催中を先に、近い順。 */
const getEventsNearArticle = (article: Article, today: string) => {
  const from = getArticlePoint(article)
  if (!from) return []
  const rank = (a: EventArticle) =>
    getEventStatus(a.event, today) === "ongoing" ? 0 : 1
  return getAllEvents()
    .filter((a) => a.slug !== article.slug && isActiveEvent(today)(a))
    .flatMap((a) => {
      const to = getArticlePoint(a)
      const meters = to && distanceMeters(from, to)
      return meters != null && meters <= NEARBY_METERS
        ? [{ article: a, meters }]
        : []
    })
    .sort((a, b) => rank(a.article) - rank(b.article) || a.meters - b.meters)
}

/**
 * 記事を読み終えた人（終了イベントなら着地した人）に次に薦めるイベント。
 * 同じ会場 → 会場の近く → 似たイベント → 開催中のイベントの順に埋める。
 * 終了したイベントは出さない。
 */
export const getNextReads = (
  article: Article,
  today: string,
  limit = 3
): NextRead[] => {
  const active = isActiveEvent(today)
  const candidates: NextRead[] = [
    // 1つの会場だけで埋まらないようにする
    ...getSameSpotArticles(article, today)
      .filter(active)
      .slice(0, 1)
      .map((a) => ({ article: a, reason: "同じ会場" })),
    ...getEventsNearArticle(article, today)
      .slice(0, limit)
      .map(({ article: a, meters }) => ({
        article: a,
        reason: `会場から徒歩約${walkMinutes(meters)}分`,
      })),
    ...getRelatedArticles(article, limit, today)
      .filter(active)
      .map((a) => ({ article: a, reason: "似たイベント" })),
    ...getOngoingEvents(today).map((a) => ({
      article: a,
      reason: "開催中",
    })),
  ]
  return candidates
    .filter(
      (c, i, all) =>
        c.article.slug !== article.slug &&
        all.findIndex((d) => d.article.slug === c.article.slug) === i
    )
    .slice(0, limit)
}

/** 会場から近い飲食店。会場の位置が分からなければ空。 */
export const getRestaurantsNearArticle = (article: Article, limit = 6) => {
  const point = getArticlePoint(article)
  return point ? getRestaurantsNearPoint(point, limit) : []
}

/** 記事の内容に合う一覧ページ（テーマ別・最寄り駅別）へのリンク。 */
export const getArticleHubLinks = (article: Article, today: string) => {
  const { event } = article
  const themes = event
    ? getIndexableThemes(today).filter((t) => t.match({ ...article, event }))
    : []
  const point = getArticlePoint(article)
  const station = point && getNearbyStations(point).find((s) => s.id)
  return [
    ...themes.map((t) => ({
      href: `/events/theme/${t.id}/`,
      label: `${t.name}のイベント`,
    })),
    ...(station
      ? [{ href: `/stations/${station.id}/`, label: `${station.name}周辺` }]
      : []),
  ]
}
