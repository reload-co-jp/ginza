import { describe, expect, it } from "vitest"
import { getAllArticles, getAreaById } from "./articles"
import {
  getAllSpots,
  getArticleSpot,
  getArticlesBySpotId,
  getEventsNearSpot,
  getNearbyRestaurants,
  getNearbySpots,
  getSameSpotArticles,
  getSpotAccess,
  getSpotArticlesByStatus,
  getUsedSpots,
  isRestaurant,
  spotCategories,
} from "./spots"

describe("spots", () => {
  it("has unique ids and valid areas", () => {
    const ids = getAllSpots().map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const spot of getAllSpots())
      expect(getAreaById(spot.areaId)).toBeDefined()
  })

  it("matches articles by event venue", () => {
    const article = getAllArticles().find((a) =>
      a.event?.venue.includes("GINZA SIX")
    )
    expect(article && getArticleSpot(article)?.id).toBe("ginza-six")
    expect(getArticlesBySpotId("ginza-six")).toContainEqual(article)
  })

  it("splits spot articles by status", () => {
    const all = getArticlesBySpotId("ginza-six")
    const { ongoing, upcoming, ended, news } = getSpotArticlesByStatus(
      "ginza-six",
      "2026-12-03"
    )
    expect(ongoing.length + upcoming.length + ended.length + news.length).toBe(
      all.length
    )
  })

  it("lists only spots with articles, most first", () => {
    const counts = getUsedSpots().map((s) => s.count)
    expect(counts.every((c) => c > 0)).toBe(true)
    expect(counts).toEqual([...counts].sort((a, b) => b - a))
  })

  it("lists other articles of the same spot, active first", () => {
    const article = getArticlesBySpotId("ginza-six")[0]
    const list = getSameSpotArticles(article, "2026-12-03", 100)
    expect(list).not.toContainEqual(article)
    expect(list.every((a) => getArticleSpot(a)?.id === "ginza-six")).toBe(true)
    const ended = list.map(
      (a) => a.event != null && a.event.endDate < "2026-12-03"
    )
    expect(ended).toEqual([...ended].sort())
  })
})

describe("spot details", () => {
  it("knows every spot's category and location", () => {
    for (const spot of getAllSpots()) {
      expect(spotCategories).toContain(spot.category)
      expect(getSpotAccess(spot).length).toBeGreaterThan(0)
    }
  })

  it("lists nearby spots by distance", () => {
    const spot = getAllSpots().find((s) => s.id === "ginza-mitsukoshi")!
    const nearby = getNearbySpots(spot, 5)
    expect(nearby).toHaveLength(5)
    expect(nearby.map((s) => s.id)).not.toContain(spot.id)
    const meters = nearby.map((s) => s.meters)
    expect(meters).toEqual([...meters].sort((a, b) => a - b))
  })

  it("separates nearby restaurants from other spots", () => {
    const spot = getAllSpots().find((s) => s.id === "ginza-six")!
    expect(getNearbySpots(spot).some(isRestaurant)).toBe(false)
    const restaurants = getNearbyRestaurants(spot)
    expect(restaurants).toHaveLength(6)
    expect(restaurants.every(isRestaurant)).toBe(true)
  })

  it("lists active events near a spot, excluding its own", () => {
    const spot = getAllSpots().find((s) => s.id === "ginza-mitsukoshi")!
    const own = getArticlesBySpotId(spot.id).map((a) => a.slug)
    for (const a of getEventsNearSpot(spot, "2026-12-07"))
      expect(own).not.toContain(a.slug)
  })
})
