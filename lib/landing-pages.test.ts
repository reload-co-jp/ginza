import { describe, expect, it } from "vitest"
import {
  eventThemes,
  getIndexableThemes,
  getThemeById,
  getThemeEvents,
  getThemeEventsByStatus,
  MIN_THEME_EVENTS,
} from "./event-themes"
import { getTagById } from "./articles"
import {
  getGenreRestaurants,
  getUsedGenres,
  groupByArea,
  MIN_GENRE_RESTAURANTS,
  restaurantGenres,
} from "./restaurants"
import { getSpotById, isRestaurant } from "./spots"
import {
  getEventsNearStation,
  getSpotsNearStation,
  getStationPages,
  STATION_WALK_MINUTES,
} from "./stations"

const today = "2026-12-28"

describe("テーマ別イベント", () => {
  it("id は重複せず、対応するタグが存在する", () => {
    const ids = eventThemes.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const t of eventThemes)
      if (t.tagId) expect(getTagById(t.tagId), t.id).toBeDefined()
  })

  it("開催状況で漏れなく分ける", () => {
    for (const t of eventThemes) {
      const { ongoing, upcoming, ended } = getThemeEventsByStatus(t, today)
      expect(ongoing.length + upcoming.length + ended.length).toBe(
        getThemeEvents(t).length
      )
      expect(ongoing.every((a) => a.event.endDate >= today)).toBe(true)
      expect(upcoming.every((a) => a.event.startDate > today)).toBe(true)
    }
  })

  it("一部の人だけ無料のイベントは入場無料に含めない", () => {
    const slugs = getThemeEvents(getThemeById("free")!).map((a) => a.slug)
    expect(slugs).toContain("hibiya-magic-time-illumination-2026")
    expect(slugs).not.toContain("niigata-mochimochi-park-ginza-2027")
  })

  it("掲載が少ないテーマは対象から外す", () => {
    for (const t of getIndexableThemes(today))
      expect(t.count).toBeGreaterThanOrEqual(MIN_THEME_EVENTS)
    expect(getIndexableThemes("2099-01-01")).toEqual([])
  })
})

describe("飲食店のジャンル", () => {
  it("すべてのジャンルが最少店舗数を満たし、飲食店だけを含む", () => {
    expect(getUsedGenres()).toHaveLength(restaurantGenres.length)
    for (const g of restaurantGenres) {
      const list = getGenreRestaurants(g)
      expect(list.length, g.id).toBeGreaterThanOrEqual(MIN_GENRE_RESTAURANTS)
      expect(list.every(isRestaurant)).toBe(true)
      expect(groupByArea(list).flatMap((x) => x.spots)).toHaveLength(
        list.length
      )
    }
  })

  it("exclude の id は実在する", () => {
    for (const id of restaurantGenres.flatMap((g) => g.exclude ?? []))
      expect(getSpotById(id), id).toBeDefined()
  })
})

describe("駅別", () => {
  it("徒歩圏内のイベントとスポットを近い順に返す", () => {
    for (const station of getStationPages()) {
      const events = getEventsNearStation(station, today)
      const { venues, restaurants } = getSpotsNearStation(station)
      for (const list of [events, venues, restaurants]) {
        const minutes = list.map((x) => x.minutes)
        expect(minutes).toEqual([...minutes].sort((a, b) => a - b))
        expect(minutes.every((m) => m <= STATION_WALK_MINUTES)).toBe(true)
      }
      expect(venues.length, station.id).toBeGreaterThan(0)
      expect(restaurants.length, station.id).toBeGreaterThan(0)
    }
  })
})
