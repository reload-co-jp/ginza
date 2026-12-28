import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { PageHeader } from "@/components/elements/page-header"
import { getToday } from "@/lib/date"
import {
  getEventsNearStation,
  getSpotsNearStation,
  getStationPages,
  STATION_WALK_MINUTES,
} from "@/lib/stations"

const title = "駅から探す 銀座周辺のイベント・スポット"
const description =
  "銀座駅、有楽町駅、日比谷駅、東銀座駅、銀座一丁目駅、京橋駅、新橋駅、築地駅から歩いて行けるイベントと施設、飲食店を駅別にまとめています。"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/stations/" },
  openGraph: { title, description, url: "/stations/" },
}

const Page = () => {
  const today = getToday()
  return (
    <div id="content">
      <Breadcrumbs items={[{ label: "駅から探す" }]} />
      <PageHeader eyebrow="Stations" title={title} lead={description} />
      <ul className="area-list">
        {getStationPages().map((station) => {
          const { venues, restaurants } = getSpotsNearStation(station)
          return (
            <li key={station.id}>
              <Link
                href={`/stations/${station.id}/`}
                className="area-list__link"
              >
                <span className="area-list__name">{station.name}</span>
                <span className="area-list__count">
                  イベント {getEventsNearStation(station, today).length}件
                </span>
                <span className="area-list__desc">{station.lines}</span>
                <span className="area-list__desc">
                  徒歩{STATION_WALK_MINUTES}分以内に施設{venues.length}
                  か所、飲食店{restaurants.length}店
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default Page
