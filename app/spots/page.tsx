import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { PageHeader, Section } from "@/components/elements/page-header"
import { getAllAreas, getEventStatus } from "@/lib/articles"
import { getToday } from "@/lib/date"
import {
  getAllSpots,
  getArticlesBySpotId,
  getSpotLabel,
  isRestaurant,
} from "@/lib/spots"

export const metadata: Metadata = {
  title: "スポット別 銀座のイベント情報・アクセス",
  description:
    "GINZA SIX、銀座三越、松屋銀座、和光、東京国際フォーラム、東京ミッドタウン日比谷、有楽町マルイ、築地本願寺など、銀座・有楽町・日比谷の施設・会場ごとに開催中と開催予定のイベントをまとめています。",
  alternates: { canonical: "/spots/" },
}

const Page = () => {
  const today = getToday()
  // 開催中・開催予定の多い順、次に記事数の多い順
  const spots = getAllSpots()
    .map((spot) => {
      const list = getArticlesBySpotId(spot.id)
      return {
        ...spot,
        count: list.length,
        active: list.filter(
          (a) => a.event && getEventStatus(a.event, today) !== "ended"
        ).length,
      }
    })
    .sort((a, b) => b.active - a.active || b.count - a.count)
  return (
    <div id="content">
      <Breadcrumbs
        items={[
          { label: "イベント", href: "/events/" },
          { label: "スポット別" },
        ]}
      />
      <PageHeader
        eyebrow="Spots"
        title="スポット別 銀座のイベント"
        lead={`百貨店・商業施設・美術館・劇場・公園・飲食店など、銀座・有楽町・日比谷・築地・京橋の${spots.length}スポットについて、開催中と開催予定のイベント、アクセスをまとめています。`}
      />
      {[
        ...getAllAreas().map((area) => ({ area, restaurants: false })),
        ...getAllAreas().map((area) => ({ area, restaurants: true })),
      ].map(({ area, restaurants }) => {
        const list = spots.filter(
          (s) => s.areaId === area.id && isRestaurant(s) === restaurants
        )
        if (list.length === 0) return null
        return (
          <Section
            key={`${area.id}-${restaurants}`}
            eyebrow={restaurants ? "Restaurants" : "Area"}
            title={restaurants ? `${area.name}の飲食店` : area.name}
          >
            <ul className="area-list">
              {list.map((spot) => (
                <li key={spot.id}>
                  <Link href={`/spots/${spot.id}/`} className="area-list__link">
                    <span className="area-list__name">
                      {getSpotLabel(spot)}
                    </span>
                    <span className="area-list__count">
                      {spot.category}
                      {(!restaurants || spot.active > 0) &&
                        `・開催中・予定 ${spot.active}件`}
                    </span>
                    <span className="area-list__desc">{spot.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )
      })}
    </div>
  )
}

export default Page
