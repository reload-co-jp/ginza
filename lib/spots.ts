import spotsData from "../data/spots.json"
import {
  type Article,
  type EventArticle,
  getAllArticles,
  getEventStatus,
} from "./articles"
import { distanceMeters, getNearbyStations, walkMinutes } from "./geo"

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
  /** 施設の種類（劇場・ホール、美術館・ギャラリーなど）。 */
  category: string
  /** 見どころ・どんなイベントが開かれるか。 */
  highlights?: string[]
  latitude?: number
  longitude?: number
  /** 緯度経度から最寄り駅を出せない場合のアクセス（手書き）。 */
  access?: string[]
}

/** category に対応する schema.org の型。 */
const schemaTypes: Record<string, string> = {
  百貨店: "DepartmentStore",
  商業施設: "ShoppingCenter",
  "美術館・ギャラリー": "ArtGallery",
  "図書館・博物館": "Museum",
  "劇場・ホール": "PerformingArtsTheater",
  映画館: "MovieTheater",
  "公園・庭園": "Park",
  寺社: "PlaceOfWorship",
  ホテル: "Hotel",
  飲食店: "FoodEstablishment",
  ショップ: "Store",
  アンテナショップ: "Store",
  "市場・商店街": "TouristAttraction",
  屋外空間: "TouristAttraction",
}

export const getSpotSchemaType = (spot: Spot) =>
  schemaTypes[spot.category] ?? "Place"

export const spotCategories = Object.keys(schemaTypes)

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

type Point = { latitude: number; longitude: number }

const hasCoords = (x: Partial<Point>): x is Point =>
  x.latitude != null && x.longitude != null

/** 会場の位置。記事に緯度経度がなければ、会場のスポットの位置を使う。 */
export const getArticlePoint = (article: Article): Point | undefined => {
  const place =
    article.event && hasCoords(article.event)
      ? article.event
      : getArticleSpot(article)
  return place && hasCoords(place)
    ? { latitude: place.latitude, longitude: place.longitude }
    : undefined
}

/** スポットへのアクセス（最寄り駅と徒歩の目安）。 */
export const getSpotAccess = (spot: Spot): string[] => {
  if (spot.access?.length) return spot.access
  if (!hasCoords(spot)) return []
  return getNearbyStations(spot).map(
    (s) => `${s.lines} ${s.name}から徒歩約${s.minutes}分`
  )
}

export const isRestaurant = (spot: Spot) => spot.category === "飲食店"

/** 見出しやリンクに使う名前。飲食店は店名のみ、会場は「〇〇のイベント」。 */
export const getSpotLabel = (spot: Spot) =>
  isRestaurant(spot) ? spot.name : `${spot.name}のイベント`

const nearest = (point: Point, limit: number, include: (s: Spot) => boolean) =>
  spots
    .filter((s): s is Spot & Point => hasCoords(s) && include(s))
    .map((s) => ({ ...s, meters: distanceMeters(point, s) }))
    .sort((a, b) => a.meters - b.meters)
    .slice(0, limit)
    .map((s) => ({ ...s, minutes: walkMinutes(s.meters) }))

/** 近くのスポット（飲食店を除く。距離の近い順）。 */
export const getNearbySpots = (spot: Spot, limit = 6) =>
  hasCoords(spot)
    ? nearest(spot, limit, (s) => s.id !== spot.id && !isRestaurant(s))
    : []

/** 近くの飲食店（距離の近い順）。 */
export const getNearbyRestaurants = (spot: Spot, limit = 6) =>
  hasCoords(spot)
    ? nearest(spot, limit, (s) => s.id !== spot.id && isRestaurant(s))
    : []

/** 地点から近い飲食店（距離の近い順）。 */
export const getRestaurantsNearPoint = (point: Point, limit = 6) =>
  nearest(point, limit, isRestaurant)

/** スポットの周辺（maxMeters 以内）で開催中・開催予定のイベント。スポット自身の記事は除く。 */
export const getEventsNearSpot = (
  spot: Spot,
  today: string,
  limit = 6,
  maxMeters = 500
): EventArticle[] => {
  if (!hasCoords(spot)) return []
  const own = new Set(getArticlesBySpotId(spot.id).map((a) => a.slug))
  return getAllArticles()
    .filter(isEvent)
    .filter(
      (a) =>
        !own.has(a.slug) &&
        hasCoords(a.event) &&
        getEventStatus(a.event, today) !== "ended" &&
        distanceMeters(spot, a.event) <= maxMeters
    )
    .sort(
      (a, b) =>
        distanceMeters(
          spot,
          a.event as { latitude: number; longitude: number }
        ) -
        distanceMeters(spot, b.event as { latitude: number; longitude: number })
    )
    .slice(0, limit)
}
