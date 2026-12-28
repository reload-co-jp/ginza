import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import {
  MonthLinks,
  StationLinks,
  ThemeLinks,
} from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { formatJaMonth } from "@/lib/articles"
import { getToday } from "@/lib/date"
import {
  eventThemes,
  getThemeById,
  getThemeEventsByStatus,
  MIN_THEME_EVENTS,
} from "@/lib/event-themes"
import { jsonLdScript, toCollectionPage } from "@/lib/json-ld"
import { siteName } from "@/lib/site"

type Props = { params: Promise<{ theme: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  eventThemes.map((theme) => ({ theme: theme.id }))

const ENDED_LIMIT = 6

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const theme = getThemeById((await params).theme)
  if (!theme) return {}
  const today = getToday()
  const { ongoing, upcoming } = getThemeEventsByStatus(theme, today)
  const title = `${theme.title}【${formatJaMonth(today.slice(0, 7))}】開催中・開催予定`
  const description = `${theme.title}を、開催中${ongoing.length}件・開催予定${upcoming.length}件まとめて紹介。${theme.lead}`
  const url = `/events/theme/${theme.id}/`
  return {
    title,
    description,
    keywords: theme.keywords,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName, locale: "ja_JP" },
    // 季節外れなどで掲載が少ない間は検索結果に出さない
    ...(ongoing.length + upcoming.length < MIN_THEME_EVENTS && {
      robots: { index: false, follow: true },
    }),
  }
}

const Page = async ({ params }: Props) => {
  const theme = getThemeById((await params).theme)
  if (!theme) notFound()
  const today = getToday()
  const { ongoing, upcoming, ended } = getThemeEventsByStatus(theme, today)
  const jsonLd = toCollectionPage({
    path: `/events/theme/${theme.id}/`,
    name: theme.title,
    description: theme.lead,
    dateModified: today,
    items: [...ongoing, ...upcoming].map((a) => ({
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
          { label: "イベント", href: "/events/" },
          { label: "テーマ別", href: "/events/theme/" },
          { label: theme.name },
        ]}
      />
      <PageHeader
        eyebrow="Theme"
        title={theme.title}
        lead={
          <>
            {theme.lead}
            {formatJaMonth(today.slice(0, 7))}
            {Number(today.slice(8))}日時点で開催中は
            <strong>{ongoing.length}件</strong>、開催予定は
            <strong>{upcoming.length}件</strong>です。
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
      {ended.length > 0 && (
        <Section
          eyebrow="Archive"
          title="最近終了したイベント"
          more={
            theme.tagId && (
              <Link href={`/tags/${theme.tagId}/`}>過去の記事も見る →</Link>
            )
          }
        >
          <ArticleGrid articles={ended.slice(0, ENDED_LIMIT)} today={today} />
        </Section>
      )}
      <Section eyebrow="Themes" title="ほかのテーマから探す">
        <ThemeLinks today={today} excludeId={theme.id} />
      </Section>
      <Section eyebrow="Stations" title="駅から探す">
        <StationLinks />
      </Section>
      <Section eyebrow="Monthly" title="月別に探す">
        <MonthLinks today={today} />
      </Section>
    </div>
  )
}

export default Page
