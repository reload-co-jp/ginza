import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Fragment } from "react"
import { ArticleGrid } from "@/components/elements/article-card"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { PlaceMap, googleMapsUrl } from "@/components/elements/place-map"
import { PageHeader, Section } from "@/components/elements/page-header"
import { formatJaMonth, getAreaById, getArticleTags } from "@/lib/articles"
import { getToday } from "@/lib/date"
import { jsonLdScript, toPostalAddress } from "@/lib/json-ld"
import { absoluteUrl, siteName } from "@/lib/site"
import { getRestaurantGenres } from "@/lib/restaurants"
import {
  getAllSpots,
  getArticlesBySpotId,
  getEventsNearSpot,
  getNearbyRestaurants,
  getNearbySpots,
  getSpotAccess,
  getSpotArticlesByStatus,
  getSpotById,
  getSpotLabel,
  getSpotSchemaType,
  isRestaurant,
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
  const month = formatJaMonth(today.slice(0, 7))
  const title =
    ongoing.length + upcoming.length > 0
      ? `${spot.name}のイベント情報【${month}】開催中・開催予定・アクセス`
      : isRestaurant(spot)
        ? `${spot.name}の場所・アクセス・周辺のイベント【${month}】`
        : `${spot.name}のイベント情報・アクセス【${month}】`
  const [nearest] = getSpotAccess(spot)
  const description = [
    ongoing.length + upcoming.length > 0
      ? `${spot.name}（${spot.category}）で開催中のイベント${ongoing.length}件、これから始まるイベント${upcoming.length}件と、周辺のイベント・アクセスを紹介。`
      : `${spot.name}（${spot.category}）のイベント情報と、周辺で開催中のイベント・アクセスを紹介。`,
    spot.description,
    nearest && `アクセス：${nearest}。`,
  ]
    .filter(Boolean)
    .join("")
  const url = `/spots/${spot.id}/`
  return {
    title,
    description,
    keywords: [spot.name, ...(spot.aliases ?? [])].flatMap((name) => [
      `${name} イベント`,
      `${name} アクセス`,
    ]),
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName, locale: "ja_JP" },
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
  const access = getSpotAccess(spot)
  const genres = getRestaurantGenres(spot)
  const nearbyEvents = getEventsNearSpot(spot, today)
  const nearbySpots = getNearbySpots(spot)
  const nearbyRestaurants = getNearbyRestaurants(spot)
  const coords =
    spot.latitude != null && spot.longitude != null
      ? { latitude: spot.latitude, longitude: spot.longitude }
      : undefined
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
  const listed = [...ongoing, ...upcoming]
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": pageUrl,
    url: pageUrl,
    name: `${spot.name}のイベント情報`,
    description: spot.description,
    inLanguage: "ja",
    dateModified: today,
    isPartOf: { "@type": "WebSite", name: siteName, url: absoluteUrl("/") },
    about: {
      "@type": getSpotSchemaType(spot),
      name: spot.name,
      description: spot.description,
      ...(spot.aliases?.length && { alternateName: spot.aliases }),
      ...(spot.address && { address: toPostalAddress(spot.address) }),
      ...(coords && {
        geo: { "@type": "GeoCoordinates", ...coords },
        hasMap: googleMapsUrl(coords.latitude, coords.longitude),
      }),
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
          ...(area ? [{ label: area.name, href: `/areas/${area.id}/` }] : []),
          { label: spot.name },
        ]}
      />
      <PageHeader
        eyebrow={`Spot · ${spot.category}`}
        title={getSpotLabel(spot)}
        lead={
          <>
            {spot.name}で開催中のイベントは<strong>{ongoing.length}件</strong>
            、これから始まるイベントは<strong>{upcoming.length}件</strong>
            です（{formatJaMonth(today.slice(0, 7))}
            {Number(today.slice(8))}日時点）。{spot.description}
          </>
        }
      />

      {listed.length > 0 && (
        <>
          <Section eyebrow="Now on" title={`${spot.name}で開催中のイベント`}>
            <ArticleGrid
              articles={ongoing}
              today={today}
              eagerCount={3}
              emptyMessage={`現在${spot.name}で開催中のイベント記事はありません。周辺のイベントは下の「${spot.name}周辺のイベント」をご覧ください。`}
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
        </>
      )}
      {news.length > 0 && (
        <Section eyebrow="News" title={`${spot.name}のニュース`}>
          <ArticleGrid articles={news} today={today} />
        </Section>
      )}

      <aside className="event-box" aria-label={`${spot.name}の基本情報`}>
        <h2 className="event-box__title">{spot.name}の基本情報・アクセス</h2>
        <dl className="event-box__list">
          <dt>種類</dt>
          <dd>{spot.category}</dd>
          {genres.length > 0 && (
            <>
              <dt>ジャンル</dt>
              <dd>
                {genres.map((g, i) => (
                  <Fragment key={g.id}>
                    {i > 0 && "、"}
                    <Link href={`/restaurants/${g.id}/`}>{g.name}</Link>
                  </Fragment>
                ))}
              </dd>
            </>
          )}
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
          {access.length > 0 && (
            <>
              <dt>アクセス</dt>
              <dd>
                <ul className="spot-access">
                  {access.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                {!spot.access && (
                  <small>
                    徒歩時間は直線距離から算出した目安です。出口によって異なります。
                  </small>
                )}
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
        {coords && <PlaceMap {...coords} name={spot.name} />}
      </aside>

      {spot.highlights && spot.highlights.length > 0 && (
        <Section eyebrow="About" title={`${spot.name}の見どころ`}>
          <ul>
            {spot.highlights.map((text) => (
              <li key={text}>{text}。</li>
            ))}
          </ul>
          <p>
            営業時間・休館日・イベントの詳細は変更される場合があります。お出かけ前に公式サイトをご確認ください。
          </p>
        </Section>
      )}

      {nearbyEvents.length > 0 && (
        <Section
          eyebrow="Nearby events"
          title={`${spot.name}周辺のイベント`}
          more={<Link href="/events/">イベント一覧 →</Link>}
        >
          <p>
            {spot.name}
            から徒歩圏内（約500m以内）で開催中・開催予定のイベントです。
          </p>
          <ArticleGrid articles={nearbyEvents} today={today} />
        </Section>
      )}

      {ended.length > 0 && (
        <Section eyebrow="Archive" title={`${spot.name}で終了したイベント`}>
          <ArticleGrid articles={ended} today={today} />
        </Section>
      )}

      <Section
        eyebrow="Nearby"
        title={`${spot.name}の近くのスポット`}
        more={<Link href="/spots/">スポット一覧 →</Link>}
      >
        {nearbySpots.length > 0 && (
          <ul className="area-list">
            {nearbySpots.map((s) => (
              <li key={s.id}>
                <Link href={`/spots/${s.id}/`} className="area-list__link">
                  <span className="area-list__name">{s.name}のイベント</span>
                  <span className="area-list__count">
                    {s.category}・徒歩約{s.minutes}分
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p>
          <Link href="/events/">銀座のイベント一覧</Link>・
          <Link href="/events/today/">今日行けるイベント</Link>・
          <Link href="/events/this-weekend/">今週末のイベント</Link>
          もあわせてチェック。
        </p>
      </Section>

      {nearbyRestaurants.length > 0 && (
        <Section eyebrow="Restaurants" title={`${spot.name}の近くの飲食店`}>
          <ul className="area-list">
            {nearbyRestaurants.map((s) => (
              <li key={s.id}>
                <Link href={`/spots/${s.id}/`} className="area-list__link">
                  <span className="area-list__name">{s.name}</span>
                  <span className="area-list__count">
                    {s.category}・徒歩約{s.minutes}分
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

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
