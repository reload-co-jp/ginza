import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { PageHeader, Section } from "@/components/elements/page-header"
import { getAllAreas, getEventStatus } from "@/lib/articles"
import { getToday } from "@/lib/date"
import { getAllSpots, getArticlesBySpotId, getUsedSpots } from "@/lib/spots"

export const metadata: Metadata = {
  title: "スポット別 銀座のイベント情報",
  description:
    "GINZA SIX、銀座三越、松屋銀座、和光、東京国際フォーラム、東京ミッドタウン日比谷、有楽町マルイ、築地本願寺など、銀座・有楽町・日比谷の施設・会場ごとに開催中と開催予定のイベントをまとめています。",
  alternates: { canonical: "/spots/" },
}

const Page = () => {
  const today = getToday()
  const spots = getUsedSpots().map((spot) => ({
    ...spot,
    active: getArticlesBySpotId(spot.id).filter(
      (a) => a.event && getEventStatus(a.event, today) !== "ended"
    ).length,
  }))
  // まだ記事がないスポット（個別ページは noindex）
  const others = getAllSpots().filter((s) => !spots.some((u) => u.id === s.id))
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
        lead="百貨店・商業施設・ホール・公園など、会場ごとに開催中と開催予定のイベントをまとめています。"
      />
      {getAllAreas().map((area) => {
        const list = spots.filter((s) => s.areaId === area.id)
        if (list.length === 0) return null
        return (
          <Section key={area.id} eyebrow="Area" title={area.name}>
            <ul className="area-list">
              {list.map((spot) => (
                <li key={spot.id}>
                  <Link href={`/spots/${spot.id}/`} className="area-list__link">
                    <span className="area-list__name">
                      {spot.name}のイベント
                    </span>
                    <span className="area-list__count">
                      開催中・予定 {spot.active}件
                    </span>
                    <span className="area-list__desc">{spot.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )
      })}
      {others.length > 0 && (
        <Section eyebrow="More spots" title="そのほかの銀座周辺スポット">
          <p>
            美術館・劇場・ホールなど、イベント記事を掲載したときに一覧へ加わるスポットです。
          </p>
          <ul className="tag-cloud">
            {others.map((spot) => (
              <li key={spot.id}>
                <Link href={`/spots/${spot.id}/`} className="tag-cloud__link">
                  {spot.name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}

export default Page
