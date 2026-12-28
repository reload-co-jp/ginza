import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import {
  GenreLinks,
  StationLinks,
  ThemeLinks,
} from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { SpotList } from "@/components/elements/spot-list"
import { formatJaMonth } from "@/lib/articles"
import { getToday } from "@/lib/date"
import { jsonLdScript, toCollectionPage } from "@/lib/json-ld"
import { siteName } from "@/lib/site"
import {
  getEventsNearStation,
  getSpotsNearStation,
  getStationById,
  getStationPages,
  STATION_WALK_MINUTES,
} from "@/lib/stations"

type Props = { params: Promise<{ station: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getStationPages().map((station) => ({ station: station.id }))

const NEAR_MINUTES = 5
const VENUE_LIMIT = 12
const RESTAURANT_LIMIT = 18

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const station = getStationById((await params).station)
  if (!station) return {}
  const today = getToday()
  const events = getEventsNearStation(station, today)
  const { venues, restaurants } = getSpotsNearStation(station)
  const title = `${station.name}周辺のイベント・お出かけスポット【${formatJaMonth(today.slice(0, 7))}】`
  const description = `${station.name}から徒歩${STATION_WALK_MINUTES}分以内で開催中・開催予定のイベント${events.length}件を近い順に紹介。${venues
    .slice(0, 3)
    .map((s) => s.name)
    .join(
      "、"
    )}など近くの施設と、飲食店${restaurants.length}店もまとめています。`
  const url = `/stations/${station.id}/`
  const short = station.name.replace(/駅$/, "")
  return {
    title,
    description,
    keywords: [
      `${station.name} イベント`,
      `${station.name} 周辺`,
      `${short} イベント 今日`,
      `${station.name} ランチ`,
    ],
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName, locale: "ja_JP" },
  }
}

const Page = async ({ params }: Props) => {
  const station = getStationById((await params).station)
  if (!station) notFound()
  const today = getToday()
  const events = getEventsNearStation(station, today)
  const near = events.filter((a) => a.minutes <= NEAR_MINUTES)
  const far = events.filter((a) => a.minutes > NEAR_MINUTES)
  const { venues, restaurants } = getSpotsNearStation(station)
  const jsonLd = toCollectionPage({
    path: `/stations/${station.id}/`,
    name: `${station.name}周辺のイベント・お出かけスポット`,
    dateModified: today,
    items: events.map((a) => ({
      path: `/articles/${a.slug}/`,
      name: a.title,
    })),
  })
  return (
    <div id="content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: "駅から探す", href: "/stations/" },
          { label: station.name },
        ]}
      />
      <PageHeader
        eyebrow="Station"
        title={`${station.name}周辺のイベント・お出かけスポット`}
        lead={
          <>
            {station.name}（{station.lines}）から徒歩{STATION_WALK_MINUTES}
            分以内で、開催中・開催予定のイベントは
            <strong>{events.length}件</strong>
            です。駅に近い順に並べています。徒歩時間は駅の中心からの直線距離で算出した目安で、出口によって異なります。
          </>
        }
      />
      <Section
        eyebrow="Events"
        title={`${station.name}から徒歩${NEAR_MINUTES}分以内のイベント（${near.length}件）`}
        more={<Link href="/events/">イベント一覧 →</Link>}
      >
        <ArticleGrid
          articles={near}
          today={today}
          eagerCount={3}
          emptyMessage={`徒歩${NEAR_MINUTES}分以内で開催中・開催予定のイベント記事はありません。`}
        />
      </Section>
      {far.length > 0 && (
        <Section
          eyebrow="Events"
          title={`徒歩${NEAR_MINUTES + 1}〜${STATION_WALK_MINUTES}分のイベント（${far.length}件）`}
        >
          <ArticleGrid articles={far} today={today} />
        </Section>
      )}
      {venues.length > 0 && (
        <Section
          eyebrow="Spots"
          title={`${station.name}の近くの施設・会場`}
          more={<Link href="/spots/">スポット一覧 →</Link>}
        >
          <SpotList spots={venues.slice(0, VENUE_LIMIT)} />
        </Section>
      )}
      {restaurants.length > 0 && (
        <Section
          eyebrow="Restaurants"
          title={`${station.name}の近くの飲食店`}
          more={<Link href="/restaurants/">飲食店一覧 →</Link>}
        >
          <SpotList spots={restaurants.slice(0, RESTAURANT_LIMIT)} />
        </Section>
      )}
      <Section eyebrow="Genres" title="飲食店をジャンルから探す">
        <GenreLinks />
      </Section>
      <Section eyebrow="Stations" title="ほかの駅から探す">
        <StationLinks excludeId={station.id} />
      </Section>
      <Section eyebrow="Themes" title="イベントをテーマから探す">
        <ThemeLinks today={today} />
      </Section>
    </div>
  )
}

export default Page
