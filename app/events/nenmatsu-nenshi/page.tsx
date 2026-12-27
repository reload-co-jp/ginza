import type { Metadata } from "next"
import Link from "next/link"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { PageHeader, Section } from "@/components/elements/page-header"
import { formatJaDate, getToday } from "@/lib/date"
import {
  getNenmatsuNenshiEvents,
  getSectionArticles,
  NENMATSU_NENSHI_RANGE,
  nenmatsuNenshiSections,
} from "@/lib/nenmatsu-nenshi"

const title = "年末年始の銀座 おすすめイベント2026-2027"
const description =
  "2026年末から2027年の年明けに銀座・有楽町・日比谷で楽しめるおすすめイベントを編集部がまとめました。和光の新年の鐘や新春能などお正月の行事、百貨店の初売り・福袋、年末年始に開いている展覧会、冬のイルミネーションやグルメまで。"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/events/nenmatsu-nenshi/" },
  openGraph: { title, description, url: "/events/nenmatsu-nenshi/" },
}

const Page = () => {
  const today = getToday()
  const { from, to } = NENMATSU_NENSHI_RANGE
  const sections = nenmatsuNenshiSections
    .map((section) => ({
      ...section,
      articles: getSectionArticles(section, today),
    }))
    .filter((section) => section.articles.length > 0)
  const all = getNenmatsuNenshiEvents(today)
  return (
    <div id="content">
      <Breadcrumbs
        items={[
          { label: "イベント", href: "/events/" },
          { label: "年末年始のおすすめイベント" },
        ]}
      />
      <PageHeader
        eyebrow="Year-end & New Year"
        title={title}
        lead={
          <>
            {formatJaDate(from)}から{formatJaDate(to)}
            までに銀座・有楽町・日比谷で楽しめるイベントを、テーマ別に紹介します。年末年始は休館日や短縮営業の会場が多いため、出かける前に各記事の開催情報と公式サイトを確認してください。
          </>
        }
      />
      <nav className="page-toc" aria-label="特集の目次">
        <ul>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
          <li>
            <a href="#all">期間中のすべてのイベント</a>
          </li>
        </ul>
      </nav>
      {sections.map((s, i) => (
        <div id={s.id} key={s.id}>
          <Section eyebrow={s.eyebrow} title={s.title}>
            <p className="section__lead">{s.lead}</p>
            <ArticleGrid
              articles={s.articles}
              today={today}
              headingLevel="h3"
              eagerCount={i === 0 ? 3 : 0}
            />
          </Section>
        </div>
      ))}
      <div id="all">
        <Section
          eyebrow="All events"
          title={`期間中のすべてのイベント（${all.length}件）`}
          more={<Link href="/events/">イベント一覧 →</Link>}
        >
          <ArticleGrid
            articles={all}
            today={today}
            headingLevel="h3"
            emptyMessage="対象期間のイベント記事はありません。"
          />
        </Section>
      </div>
    </div>
  )
}

export default Page
