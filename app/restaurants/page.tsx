import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { StationLinks } from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { getUsedGenres } from "@/lib/restaurants"
import { getAllSpots, isRestaurant } from "@/lib/spots"

const title = "銀座・築地・日比谷の飲食店をジャンルから探す"
const count = getAllSpots().filter(isRestaurant).length
const description = `銀座、有楽町・日比谷、京橋、築地の飲食店${count}店を、寿司、海鮮、和食、洋食、カフェ、バーなどのジャンル別にまとめています。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/restaurants/" },
  openGraph: { title, description, url: "/restaurants/" },
}

const Page = () => (
  <div id="content">
    <Breadcrumbs items={[{ label: "飲食店" }]} />
    <PageHeader eyebrow="Restaurants" title={title} lead={description} />
    <ul className="area-list">
      {getUsedGenres().map((genre) => (
        <li key={genre.id}>
          <Link href={`/restaurants/${genre.id}/`} className="area-list__link">
            <span className="area-list__name">{genre.name}</span>
            <span className="area-list__count">{genre.count}店</span>
            <span className="area-list__desc">{genre.lead}</span>
          </Link>
        </li>
      ))}
    </ul>
    <Section eyebrow="Stations" title="駅の近くで探す">
      <StationLinks />
    </Section>
  </div>
)

export default Page
