import type { MetadataRoute } from "next"
import {
  getAllAreas,
  getAllArticles,
  getArticleModifiedIso,
  getArticlesByAreaId,
  getArticlesByTagId,
  getEventMonths,
  getEventsInMonth,
  getLatestModifiedIso,
  getUsedTags,
} from "@/lib/articles"
import { getToday } from "@/lib/date"
import { absoluteUrl } from "@/lib/site"
import { getArticlesBySpotId, getUsedSpots } from "@/lib/spots"

export const dynamic = "force-static"

const staticPaths = [
  "/",
  "/articles/",
  "/events/",
  "/events/today/",
  "/events/this-weekend/",
  "/events/upcoming/",
  "/spots/",
  "/areas/",
  "/tags/",
  "/about/",
  "/privacy/",
]

const sitemap = (): MetadataRoute.Sitemap => {
  const articles = getAllArticles()
  const latest = getLatestModifiedIso(articles)
  return [
    ...staticPaths.map((path) => ({
      url: absoluteUrl(path),
      lastModified: latest,
      changeFrequency: "daily" as const,
      priority: path === "/" ? 1 : 0.7,
    })),
    ...articles.map((article) => ({
      url: absoluteUrl(`/articles/${article.slug}/`),
      lastModified: getArticleModifiedIso(article),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...(article.image && { images: [absoluteUrl(article.image.src)] }),
    })),
    ...getAllAreas()
      .filter((area) => getArticlesByAreaId(area.id).length > 0)
      .map((area) => ({
        url: absoluteUrl(`/areas/${area.id}/`),
        lastModified: getLatestModifiedIso(getArticlesByAreaId(area.id)),
        changeFrequency: "daily" as const,
        priority: 0.6,
      })),
    ...getUsedSpots().map((spot) => ({
      url: absoluteUrl(`/spots/${spot.id}/`),
      lastModified: getLatestModifiedIso(getArticlesBySpotId(spot.id)),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    // 終了した月は検索需要が薄いので、今月以降だけ載せる
    ...getEventMonths(getToday())
      .filter((month) => month >= getToday().slice(0, 7))
      .map((month) => ({
        url: absoluteUrl(`/events/month/${month}/`),
        lastModified: getLatestModifiedIso(getEventsInMonth(month)),
        changeFrequency: "daily" as const,
        priority: 0.6,
      })),
    ...getUsedTags().map((tag) => ({
      url: absoluteUrl(`/tags/${tag.id}/`),
      lastModified: getLatestModifiedIso(getArticlesByTagId(tag.id)),
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
  ]
}

export default sitemap
