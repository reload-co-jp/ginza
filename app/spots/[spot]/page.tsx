import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { SpotLinks } from "@/components/elements/event-nav"
import { PageHeader, Section } from "@/components/elements/page-header"
import { formatJaMonth, getAreaById, getArticleTags } from "@/lib/articles"
import { getToday } from "@/lib/date"
import { jsonLdScript, toPostalAddress } from "@/lib/json-ld"
import { absoluteUrl, siteName } from "@/lib/site"
import {
  getAllSpots,
  getUsedSpots,
  getArticlesBySpotId,
  getSpotArticlesByStatus,
  getSpotById,
} from "@/lib/spots"

type Props = { params: Promise<{ spot: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getAllSpots().map((spot) => ({ spot: spot.id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const spot = getSpotById((await params).spot)
  if (!spot) return {}
  const today = getToday()
  const { ongoing, upcoming } = getSpotArticlesByStatus(spot.id, today)
  const title = `${spot.name}のイベント情報【${formatJaMonth(today.slice(0, 7))}】開催中・開催予定`
  const description = `${spot.name}で開催中のイベント${ongoing.length}件、これから始まるイベント${upcoming.length}件を、期間・料金・予約の有無とあわせて紹介。${spot.description}`
  const url = `/spots/${spot.id}/`
  return {
    title,
    description,
    keywords: [spot.name, ...(spot.aliases ?? [])].flatMap((name) => [
      `${name} イベント`,
      `${name} 催事`,
    ]),
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName, locale: "ja_JP" },
    // 記事が1件もないスポットは薄いページになるため検索結果に出さない
    ...(getArticlesBySpotId(spot.id).length === 0 && {
      robots: { index: false, follow: true },
    }),
  }
}

const Page = async ({ params }: Props) => {
  const spot = getSpotById((await params).spot)
  if (!spot) notFound()
  const today = getToday()
  const area = getAreaById(spot.areaId)
  const { ongoing, upcoming, ended, news } = getSpotArticlesByStatus(
    spot.id,
    today
  )
  const pageUrl = absoluteUrl(`/spots/${spot.id}/`)
  // スポットの記事に付いたタグ（多い順）
  const tagCounts = new Map<
    number,
    { id: number; name: string; count: number }
  >()
  for (const article of getArticlesBySpotId(spot.id))
    for (const tag of getArticleTags(article)) {
      const entry = tagCounts.get(tag.id) ?? { ...tag, count: 0 }
      entry.count++
      tagCounts.set(tag.id, entry)
    }
  const spotTags = [...tagCounts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)
  const hasNearby = getUsedSpots().some(
    (s) => s.id !== spot.id && s.areaId === spot.areaId
  )
  const listed = [...ongoing, ...upcoming]
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": pageUrl,
    url: pageUrl,
    name: `${spot.name}のイベント情報`,
    inLanguage: "ja",
    dateModified: today,
    isPartOf: { "@type": "WebSite", name: siteName, url: absoluteUrl("/") },
    about: {
      "@type": "Place",
      name: spot.name,
      ...(spot.aliases?.length && { alternateName: spot.aliases }),
      ...(spot.address && { address: toPostalAddress(spot.address) }),
      ...(spot.officialUrl && { url: spot.officialUrl }),
    },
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
      <Breadcrumbs
        items={[
          { label: "イベント", href: "/events/" },
          { label: "スポット別", href: "/spots/" },
          { label: spot.name },
        ]}
      />
      <PageHeader
        eyebrow="Spot"
        title={`${spot.name}のイベント`}
        lead={
          <>
            {spot.name}で開催中のイベントは<strong>{ongoing.length}件</strong>
            、これから始まるイベントは<strong>{upcoming.length}件</strong>
            です（{formatJaMonth(today.slice(0, 7))}
            {Number(today.slice(8))}日時点）。{spot.description}
          </>
        }
      />

      <Section eyebrow="Now on" title={`${spot.name}で開催中のイベント`}>
        <ArticleGrid
          articles={ongoing}
          today={today}
          eagerCount={3}
          emptyMessage={`現在${spot.name}で開催中のイベント記事はありません。`}
        />
      </Section>
      <Section
        eyebrow="Coming soon"
        title={`${spot.name}でこれから始まるイベント`}
      >
        <ArticleGrid
          articles={upcoming}
          today={today}
          emptyMessage={`${spot.name}で開催予定のイベント記事はありません。`}
        />
      </Section>
      {news.length > 0 && (
        <Section eyebrow="News" title={`${spot.name}のニュース`}>
          <ArticleGrid articles={news} today={today} />
        </Section>
      )}

      <aside className="event-box" aria-label={`${spot.name}の基本情報`}>
        <h2 className="event-box__title">{spot.name}の基本情報</h2>
        <dl className="event-box__list">
          {spot.aliases && spot.aliases.length > 0 && (
            <>
              <dt>別名</dt>
              <dd>{spot.aliases.join("、")}</dd>
            </>
          )}
          {area && (
            <>
              <dt>エリア</dt>
              <dd>
                <Link href={`/areas/${area.id}/`}>{area.name}</Link>
              </dd>
            </>
          )}
          {spot.address && (
            <>
              <dt>住所</dt>
              <dd>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {spot.address}
                </a>
              </dd>
            </>
          )}
          {spot.officialUrl && (
            <>
              <dt>公式サイト</dt>
              <dd>
                <a
                  href={spot.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {spot.officialUrl}
                </a>
              </dd>
            </>
          )}
        </dl>
      </aside>

      {ended.length > 0 && (
        <Section eyebrow="Archive" title={`${spot.name}で終了したイベント`}>
          <ArticleGrid articles={ended} today={today} />
        </Section>
      )}

      <Section
        eyebrow="Nearby"
        title={
          area && hasNearby ? `${area.name}のほかのスポット` : "ほかのスポット"
        }
        more={<Link href="/spots/">スポット一覧 →</Link>}
      >
        {hasNearby ? (
          <SpotLinks excludeId={spot.id} areaId={spot.areaId} />
        ) : (
          <SpotLinks excludeId={spot.id} limit={12} />
        )}
        <p>
          <Link href="/events/">銀座のイベント一覧</Link>・
          <Link href="/events/this-weekend/">今週末のイベント</Link>
          もあわせてチェック。
        </p>
      </Section>
      {spotTags.length > 0 && (
        <Section eyebrow="Tags" title={`${spot.name}のイベントに関連するタグ`}>
          <ul className="tag-cloud">
            {spotTags.map((tag) => (
              <li key={tag.id}>
                <Link href={`/tags/${tag.id}/`} className="tag-cloud__link">
                  #{tag.name}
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
