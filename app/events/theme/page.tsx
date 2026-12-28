import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { StationLinks } from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { getToday } from "@/lib/date"
import { getIndexableThemes } from "@/lib/event-themes"

const title = "テーマ別 銀座のイベント"
const description =
  "入場無料、展覧会、イルミネーション、アフタヌーンティー、ポップアップ、子ども連れなど、銀座・有楽町・日比谷のイベントをテーマ別に探せます。"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/events/theme/" },
  openGraph: { title, description, url: "/events/theme/" },
}

const Page = () => (
  <div id="content">
    <Breadcrumbs
      items={[{ label: "イベント", href: "/events/" }, { label: "テーマ別" }]}
    />
    <PageHeader eyebrow="Themes" title={title} lead={description} />
    <ul className="area-list">
      {getIndexableThemes(getToday()).map((theme) => (
        <li key={theme.id}>
          <Link href={`/events/theme/${theme.id}/`} className="area-list__link">
            <span className="area-list__name">{theme.title}</span>
            <span className="area-list__count">{theme.count}件</span>
            <span className="area-list__desc">{theme.lead}</span>
          </Link>
        </li>
      ))}
    </ul>
    <Section eyebrow="Stations" title="駅から探す">
      <StationLinks />
    </Section>
  </div>
)

export default Page
