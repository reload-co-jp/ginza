import Link from "next/link"
import type { Spot } from "@/lib/spots"

/** スポットのカード一覧。minutes があれば徒歩の目安を出す。 */
export const SpotList = ({
  spots,
}: {
  spots: (Spot & { minutes?: number })[]
}) => (
  <ul className="area-list">
    {spots.map((spot) => (
      <li key={spot.id}>
        <Link href={`/spots/${spot.id}/`} className="area-list__link">
          <span className="area-list__name">{spot.name}</span>
          {spot.minutes != null && (
            <span className="area-list__count">徒歩約{spot.minutes}分</span>
          )}
          <span className="area-list__desc">{spot.description}</span>
          {spot.address && (
            <span className="area-list__desc">{spot.address}</span>
          )}
        </Link>
      </li>
    ))}
  </ul>
)
