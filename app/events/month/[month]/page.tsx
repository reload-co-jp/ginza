import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { MonthLinks, SpotLinks } from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { formatJaMonth, getEventMonths, getEventsInMonth } from "@/lib/articles"
import { getToday } from "@/lib/date"
import { jsonLdScript } from "@/lib/json-ld"
import { absoluteUrl, siteName } from "@/lib/site"

type Props = { params: Promise<{ month: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getEventMonths(getToday()).map((month) => ({ month }))

const monthLabel = (month: string) => Number(month.slice(5))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { month } = await params
  const events = getEventsInMonth(month)
  const label = formatJaMonth(month)
  const title = `銀座のイベント ${label}｜${monthLabel(month)}月に開催中・開催予定の一覧`
  return {
    title,
    description: `${label}に銀座・有楽町・日比谷で開催されるイベント${events.length}件を開始日順にまとめました。展覧会、催事、イルミネーション、ポップアップなど。`,
    keywords: [
      `銀座 イベント ${monthLabel(month)}月`,
      `銀座 イベント ${label}`,
      `有楽町 イベント ${monthLabel(month)}月`,
      `日比谷 イベント ${monthLabel(month)}月`,
    ],
    alternates: { canonical: `/events/month/${month}/` },
    openGraph: { title, url: `/events/month/${month}/`, siteName },
  }
}

const Page = async ({ params }: Props) => {
  const { month } = await params
  const today = getToday()
  if (!getEventMonths(today).includes(month)) notFound()
  const events = getEventsInMonth(month)
  const label = formatJaMonth(month)
  const pageUrl = absoluteUrl(`/events/month/${month}/`)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": pageUrl,
    url: pageUrl,
    name: `銀座のイベント ${label}`,
    inLanguage: "ja",
    isPartOf: { "@type": "WebSite", name: siteName, url: absoluteUrl("/") },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: events.length,
      itemListElement: events.map((article, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(`/articles/${article.slug}/`),
        name: article.title,
      })),
    },
  }
  return (
    <div id="content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <Breadcrumbs
        items={[{ label: "イベント", href: "/events/" }, { label: label }]}
      />
      <PageHeader
        eyebrow="Monthly"
        title={`${label}の銀座のイベント`}
        lead={
          <>
            {label}に1日でも開催されるイベントは
            <strong>{events.length}件</strong>
            。開始日が早い順に並べています。
            <Link href="/events/">開催中のイベント一覧</Link>
            もチェック。
          </>
        }
      />
      <ArticleGrid
        articles={events}
        today={today}
        headingLevel="h2"
        eagerCount={3}
      />
      <Section eyebrow="Monthly" title="月別に探す">
        <MonthLinks today={today} current={month} />
      </Section>
      <Section
        eyebrow="Spots"
        title="スポット別に探す"
        more={<Link href="/spots/">スポット一覧 →</Link>}
      >
        <SpotLinks limit={12} />
      </Section>
    </div>
  )
}

export default Page
