import { describe, expect, it } from "vitest"
import { getAllArticles, getAreaById } from "./articles"
import {
  getAllSpots,
  getArticleSpot,
  getArticlesBySpotId,
  getSameSpotArticles,
  getSpotArticlesByStatus,
  getUsedSpots,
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
