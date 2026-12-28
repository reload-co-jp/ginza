import Link from "next/link"
import { formatJaMonth, getEventMonths } from "@/lib/articles"
import { getIndexableThemes } from "@/lib/event-themes"
import { getUsedGenres } from "@/lib/restaurants"
import { getStationPages } from "@/lib/stations"
import {
  getAllSpots,
  getArticlesBySpotId,
  getSpotLabel,
  getUsedSpots,
  isRestaurant,
} from "@/lib/spots"

/** スポット別イベントページへのリンク一覧。 */
export const SpotLinks = ({
  limit,
  excludeId,
  areaId,
  includeEmpty = false,
}: {
  limit?: number
  excludeId?: string
  areaId?: string
  /** 記事のないスポットも含める（記事数の多い順のあとに並ぶ。数の多い飲食店は除く） */
  includeEmpty?: boolean
}) => {
  const used = getUsedSpots()
  const all = includeEmpty
    ? [
        ...used,
        ...getAllSpots()
          .filter((s) => !isRestaurant(s) && !used.some((u) => u.id === s.id))
          .map((s) => ({ ...s, count: getArticlesBySpotId(s.id).length })),
      ]
    : used
  const spots = all
    .filter((s) => s.id !== excludeId && (!areaId || s.areaId === areaId))
    .slice(0, limit)
  if (spots.length === 0) return null
  return (
    <ul className="tag-cloud">
      {spots.map((spot) => (
        <li key={spot.id}>
          <Link href={`/spots/${spot.id}/`} className="tag-cloud__link">
            {getSpotLabel(spot)}
            <span className="tag-cloud__count">{spot.count}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** 月別イベントページへのリンク一覧。 */
export const MonthLinks = ({
  today,
  current,
}: {
  today: string
  current?: string
}) => (
  <ul className="tag-cloud">
    {getEventMonths(today).map((month) => (
      <li key={month}>
        {month === current ? (
          <span className="tag-cloud__link" aria-current="page">
            {formatJaMonth(month)}
          </span>
        ) : (
          <Link href={`/events/month/${month}/`} className="tag-cloud__link">
            {formatJaMonth(month)}のイベント
          </Link>
        )}
      </li>
    ))}
  </ul>
)

/** テーマ別イベントページへのリンク一覧（開催中・開催予定が少ないテーマは出さない）。 */
export const ThemeLinks = ({
  today,
  excludeId,
}: {
  today: string
  excludeId?: string
}) => (
  <ul className="tag-cloud">
    {getIndexableThemes(today)
      .filter((theme) => theme.id !== excludeId)
      .map((theme) => (
        <li key={theme.id}>
          <Link href={`/events/theme/${theme.id}/`} className="tag-cloud__link">
            {theme.name}
            <span className="tag-cloud__count">{theme.count}</span>
          </Link>
        </li>
      ))}
  </ul>
)

/** 駅別ページへのリンク一覧。 */
export const StationLinks = ({ excludeId }: { excludeId?: string }) => (
  <ul className="tag-cloud">
    {getStationPages()
      .filter((station) => station.id !== excludeId)
      .map((station) => (
        <li key={station.id}>
          <Link href={`/stations/${station.id}/`} className="tag-cloud__link">
            {station.name}周辺
          </Link>
        </li>
      ))}
  </ul>
)

/** 飲食店のジャンル別ページへのリンク一覧。 */
export const GenreLinks = ({ excludeId }: { excludeId?: string }) => (
  <ul className="tag-cloud">
    {getUsedGenres()
      .filter((genre) => genre.id !== excludeId)
      .map((genre) => (
        <li key={genre.id}>
          <Link href={`/restaurants/${genre.id}/`} className="tag-cloud__link">
            {genre.name}
            <span className="tag-cloud__count">{genre.count}</span>
          </Link>
        </li>
      ))}
  </ul>
)
