import type { Metadata } from "next"
import Link from "next/link"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import {
  MonthLinks,
  SpotLinks,
  StationLinks,
  ThemeLinks,
} from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import {
  formatJaMonth,
  getAllAreas,
  getAllEvents,
  getEventStatus,
  getOngoingEvents,
  getUpcomingEvents,
  getWeekendEvents,
} from "@/lib/articles"
import { getToday } from "@/lib/date"
import { jsonLdScript } from "@/lib/json-ld"
import { absoluteUrl, siteName } from "@/lib/site"

// 「銀座 イベント」の検索向け。月名をタイトルに入れて鮮度を伝える（毎日再ビルド）
export const generateMetadata = (): Metadata => {
  const today = getToday()
  const ongoing = getOngoingEvents(today).length
  const upcoming = getUpcomingEvents(today, 365).length
  const title = `銀座のイベント情報【${formatJaMonth(today.slice(0, 7))}】開催中・今週末・これからの一覧`
  const description = `銀座・有楽町・日比谷で開催中のイベント${ongoing}件と、これから始まるイベント${upcoming}件をまとめて紹介。展覧会、イルミネーション、百貨店の催事、ポップアップ、マーケットなど。GINZA SIXや銀座三越などスポット別、月別にも探せます。`
  return {
    title,
    description,
    keywords: [
      "銀座 イベント",
      "銀座 イベント 今日",
      "銀座 イベント 今週末",
      "有楽町 イベント",
      "日比谷 イベント",
    ],
    alternates: { canonical: "/events/" },
    openGraph: { title, description, url: "/events/", siteName },
  }
}

const Page = () => {
  const today = getToday()
  const ongoing = getOngoingEvents(today)
  const upcoming = getUpcomingEvents(today, 365)
  const weekend = getWeekendEvents(today)
  const ended = getAllEvents().filter(
    (a) => getEventStatus(a.event, today) === "ended"
  )
  const pageUrl = absoluteUrl("/events/")
  const listed = [...ongoing, ...upcoming]
  // 一覧ページであることと掲載イベントを検索エンジンに伝える
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": pageUrl,
    url: pageUrl,
    name: "銀座のイベント情報（開催中・開催予定）",
    inLanguage: "ja",
    dateModified: today,
    isPartOf: { "@type": "WebSite", name: siteName, url: absoluteUrl("/") },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: listed.length,
      itemListElement: listed.map((article, i) => ({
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
      <Breadcrumbs items={[{ label: "イベント" }]} />
      <PageHeader
        eyebrow="Events"
        title="銀座のイベント情報"
        lead={
          <>
            {formatJaMonth(today.slice(0, 7))}
            {Number(today.slice(8))}
            日時点、銀座・有楽町・日比谷で開催中のイベントは
            <strong>{ongoing.length}件</strong>、今週末に開催されるイベントは
            <strong>{weekend.length}件</strong>
            です。開催中は終了が近い順、開催予定は開始が近い順に並べています。
            <Link href="/events/today/">今日行けるイベント</Link>・
            <Link href="/events/this-weekend/">今週末のイベント</Link>・
            <Link href="/events/nenmatsu-nenshi/">
              年末年始のおすすめイベント
            </Link>
            もチェック。
          </>
        }
      />
      <Section eyebrow="Now on" title={`開催中（${ongoing.length}件）`}>
        <ArticleGrid
          articles={ongoing}
          today={today}
          eagerCount={3}
          emptyMessage="現在開催中のイベント記事はありません。"
        />
      </Section>
      <Section eyebrow="Coming soon" title={`開催予定（${upcoming.length}件）`}>
        <ArticleGrid
          articles={upcoming}
          today={today}
          emptyMessage="開催予定のイベント記事はありません。"
        />
      </Section>
      <Section
        eyebrow="Themes"
        title="テーマ別に探す"
        more={<Link href="/events/theme/">テーマ一覧 →</Link>}
      >
        <ThemeLinks today={today} />
      </Section>
      <Section
        eyebrow="Stations"
        title="駅から探す"
        more={<Link href="/stations/">駅一覧 →</Link>}
      >
        <StationLinks />
      </Section>
      <Section
        eyebrow="Spots"
        title="スポット別に探す"
        more={<Link href="/spots/">スポット一覧 →</Link>}
      >
        <SpotLinks />
      </Section>
      <Section eyebrow="Monthly" title="月別に探す">
        <MonthLinks today={today} />
      </Section>
      <Section eyebrow="Area" title="エリア別に探す">
        <ul className="tag-cloud">
          {getAllAreas().map((area) => (
            <li key={area.id}>
              <Link href={`/areas/${area.id}/`} className="tag-cloud__link">
                {area.name}のイベント
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      {ended.length > 0 && (
        <Section eyebrow="Archive" title="終了したイベント">
          <ArticleGrid articles={ended} today={today} />
        </Section>
      )}
    </div>
  )
}

export default Page
