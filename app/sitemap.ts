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
import { getIndexableThemes, getThemeEvents } from "@/lib/event-themes"
import { getUsedGenres } from "@/lib/restaurants"
import { getAllSpots, getArticlesBySpotId } from "@/lib/spots"
import { getEventsNearStation, getStationPages } from "@/lib/stations"

export const dynamic = "force-static"

const staticPaths = [
  "/",
  "/articles/",
  "/events/",
  "/events/today/",
  "/events/this-weekend/",
  "/events/upcoming/",
  "/events/nenmatsu-nenshi/",
  "/events/theme/",
  "/spots/",
  "/restaurants/",
  "/stations/",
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
    ...getAllSpots().map((spot) => {
      const list = getArticlesBySpotId(spot.id)
      return {
        url: absoluteUrl(`/spots/${spot.id}/`),
        lastModified: getLatestModifiedIso(list),
        changeFrequency: "daily" as const,
        priority: list.length > 0 ? 0.7 : 0.5,
      }
    }),
    ...getIndexableThemes(getToday()).map((theme) => ({
      url: absoluteUrl(`/events/theme/${theme.id}/`),
      lastModified: getLatestModifiedIso(getThemeEvents(theme)),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...getStationPages().map((station) => ({
      url: absoluteUrl(`/stations/${station.id}/`),
      lastModified: getLatestModifiedIso(
        getEventsNearStation(station, getToday())
      ),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...getUsedGenres().map((genre) => ({
      url: absoluteUrl(`/restaurants/${genre.id}/`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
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
