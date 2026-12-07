import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { SpotLinks } from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { getAllAreas, getAreaById, getArticlesByAreaId } from "@/lib/articles"
import { getToday } from "@/lib/date"
import { getAllSpots } from "@/lib/spots"

type Props = { params: Promise<{ area: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getAllAreas().map((area) => ({ area: area.id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const area = getAreaById((await params).area)
  if (!area) return {}
  return {
    title: `${area.name}のイベント・最新情報`,
    description: area.description,
    alternates: { canonical: `/areas/${area.id}/` },
  }
}

const Page = async ({ params }: Props) => {
  const area = getAreaById((await params).area)
  if (!area) notFound()
  const hasSpots = getAllSpots().some((s) => s.areaId === area.id)
  return (
    <div id="content">
      <Breadcrumbs
        items={[{ label: "エリア", href: "/areas/" }, { label: area.name }]}
      />
      <PageHeader
        eyebrow="Area"
        title={`${area.name}のイベント・最新情報`}
        lead={area.description}
      />
      <ArticleGrid
        articles={getArticlesByAreaId(area.id)}
        today={getToday()}
        headingLevel="h2"
        eagerCount={3}
      />
      {hasSpots && (
        <Section
          eyebrow="Spots"
          title={`${area.name}のスポット別イベント`}
          more={<Link href="/spots/">スポット一覧 →</Link>}
        >
          <SpotLinks areaId={area.id} includeEmpty />
        </Section>
      )}
      <Section eyebrow="Areas" title="ほかのエリア">
        <ul className="tag-cloud">
          {getAllAreas()
            .filter((a) => a.id !== area.id)
            .map((a) => (
              <li key={a.id}>
                <Link href={`/areas/${a.id}/`} className="tag-cloud__link">
                  {a.name}のイベント
                </Link>
              </li>
            ))}
        </ul>
        <p>
          <Link href="/events/">銀座のイベント一覧</Link>・
          <Link href="/events/today/">今日行けるイベント</Link>・
          <Link href="/events/this-weekend/">今週末のイベント</Link>
          もあわせてチェック。
        </p>
      </Section>
    </div>
  )
}

export default Page
