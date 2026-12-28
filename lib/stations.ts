import { type EventArticle, getAllEvents, getEventStatus } from "./articles"
import { distanceMeters, type Station, stations, walkMinutes } from "./geo"
import { getAllSpots, getArticleSpot, isRestaurant } from "./spots"

export type StationPage = Station & { id: string }

/** 駅別ページに載せる範囲（徒歩の目安、分）。 */
export const STATION_WALK_MINUTES = 10

export const getStationPages = (): StationPage[] =>
  stations.filter((s): s is StationPage => Boolean(s.id))

export const getStationById = (id: string) =>
  getStationPages().find((s) => s.id === id)

/** 会場の位置。記事に緯度経度がなければ、会場のスポットの位置を使う。 */
const getEventPoint = (article: EventArticle) => {
  const point =
    article.event.latitude != null ? article.event : getArticleSpot(article)
  return point?.latitude != null && point.longitude != null
    ? { latitude: point.latitude, longitude: point.longitude }
    : undefined
}

/** 駅から徒歩圏内で開催中・開催予定のイベント。近い順、同じ分数なら終了が近い順。 */
export const getEventsNearStation = (
  station: StationPage,
  today: string
): (EventArticle & { minutes: number })[] =>
  getAllEvents()
    .filter((a) => getEventStatus(a.event, today) !== "ended")
    .flatMap((a) => {
      const point = getEventPoint(a)
      if (!point) return []
      const minutes = walkMinutes(distanceMeters(station, point))
      return minutes <= STATION_WALK_MINUTES ? [{ ...a, minutes }] : []
    })
    .sort(
      (a, b) =>
        a.minutes - b.minutes || a.event.endDate.localeCompare(b.event.endDate)
    )

/** 駅から徒歩圏内のスポット（近い順）。飲食店とそれ以外に分ける。 */
export const getSpotsNearStation = (station: StationPage) => {
  const list = getAllSpots()
    .flatMap((s) => {
      if (s.latitude == null || s.longitude == null) return []
      const meters = distanceMeters(station, {
        latitude: s.latitude,
        longitude: s.longitude,
      })
      return [{ ...s, meters, minutes: walkMinutes(meters) }]
    })
    .filter((s) => s.minutes <= STATION_WALK_MINUTES)
    .sort((a, b) => a.meters - b.meters)
  return {
    venues: list.filter((s) => !isRestaurant(s)),
    restaurants: list.filter(isRestaurant),
  }
}
