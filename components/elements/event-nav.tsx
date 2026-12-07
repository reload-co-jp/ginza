import Link from "next/link"
import { formatJaMonth, getEventMonths } from "@/lib/articles"
import { getAllSpots, getArticlesBySpotId, getUsedSpots } from "@/lib/spots"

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
  /** 記事のないスポットも含める（記事数の多い順のあとに並ぶ） */
  includeEmpty?: boolean
}) => {
  const used = getUsedSpots()
  const all = includeEmpty
    ? [
        ...used,
        ...getAllSpots()
          .filter((s) => !used.some((u) => u.id === s.id))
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
            {spot.name}のイベント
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
