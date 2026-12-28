import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { GenreLinks, StationLinks } from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { SpotList } from "@/components/elements/spot-list"
import { getAreaById } from "@/lib/articles"
import { jsonLdScript, toCollectionPage } from "@/lib/json-ld"
import {
  getGenreById,
  getGenreRestaurants,
  getUsedGenres,
  groupByArea,
} from "@/lib/restaurants"
import { siteName } from "@/lib/site"

type Props = { params: Promise<{ genre: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getUsedGenres().map((genre) => ({ genre: genre.id }))

/** 店のあるエリアだけを見出しに入れる（例: 銀座・日比谷・築地の寿司）。 */
const areaShortNames: Record<string, string> = {
  ginza: "銀座",
  "yurakucho-hibiya": "日比谷",
  kyobashi: "京橋",
  "higashi-ginza": "築地",
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const genre = getGenreById((await params).genre)
  if (!genre) return {}
  const groups = groupByArea(getGenreRestaurants(genre))
  const areas = groups.map((g) => areaShortNames[g.areaId])
  const title = `${areas.join("・")}の${genre.name} ${genre.count}店｜エリア別一覧`
  const description = `${areas.join("・")}の${genre.name}の店${genre.count}店をエリア別に紹介。${genre.lead}`
  const url = `/restaurants/${genre.id}/`
  return {
    title,
    description,
    keywords: genre.name
      .split("・")
      .flatMap((name) => areas.map((area) => `${area} ${name}`)),
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName, locale: "ja_JP" },
  }
}

const Page = async ({ params }: Props) => {
  const genre = getGenreById((await params).genre)
  if (!genre) notFound()
  const groups = groupByArea(getGenreRestaurants(genre))
  const heading = `${groups.map((g) => areaShortNames[g.areaId]).join("・")}の${genre.name}`
  const jsonLd = toCollectionPage({
    path: `/restaurants/${genre.id}/`,
    name: heading,
    description: genre.lead,
    items: groups
      .flatMap((g) => g.spots)
      .map((s) => ({ path: `/spots/${s.id}/`, name: s.name })),
  })
  return (
    <div id="content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: "飲食店", href: "/restaurants/" },
          { label: genre.name },
        ]}
      />
      <PageHeader
        eyebrow="Restaurants"
        title={heading}
        lead={
          <>
            {genre.lead}
            掲載は<strong>{genre.count}店</strong>
            。各店のページで住所と地図、最寄り駅、周辺のイベントを確認できます。営業時間や定休日は公式サイトをご確認ください。
          </>
        }
      />
      {groups.map(({ areaId, spots }) => {
        const area = getAreaById(areaId)
        if (!area) return null
        return (
          <Section
            key={areaId}
            eyebrow="Area"
            title={`${area.name}の${genre.name}（${spots.length}店）`}
            more={
              <Link href={`/areas/${areaId}/`}>{area.name}のイベント →</Link>
            }
          >
            <SpotList spots={spots} />
          </Section>
        )
      })}
      <Section eyebrow="Genres" title="ほかのジャンルから探す">
        <GenreLinks excludeId={genre.id} />
      </Section>
      <Section eyebrow="Stations" title="駅の近くで探す">
        <StationLinks />
      </Section>
    </div>
  )
}

export default Page
