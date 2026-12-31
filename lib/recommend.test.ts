import { describe, expect, it } from "vitest"
import { getAllArticles, getEventStatus, getRelatedArticles } from "./articles"
import {
  getArticleHubLinks,
  getNextReads,
  getRestaurantsNearArticle,
} from "./recommend"
import { getArticlePoint } from "./spots"

const today = "2026-12-20"

describe("getNextReads", () => {
  it("終了したイベント・自分自身・重複を出さず、全記事で3件そろう", () => {
    for (const article of getAllArticles()) {
      const slugs = getNextReads(article, today).map((r) => {
        expect(getEventStatus(r.article.event, today)).not.toBe("ended")
        return r.article.slug
      })
      expect(slugs).toHaveLength(3)
      expect(new Set(slugs).size).toBe(3)
      expect(slugs).not.toContain(article.slug)
    }
  })

  it("同じ会場のイベントは1件までにする", () => {
    for (const article of getAllArticles())
      expect(
        getNextReads(article, today).filter((r) => r.reason === "同じ会場")
          .length
      ).toBeLessThanOrEqual(1)
  })
})

describe("getRelatedArticles", () => {
  it("today を渡すと終了したイベントを後ろに回す", () => {
    for (const article of getAllArticles()) {
      const ended = getRelatedArticles(article, 100, today).map(
        (a) => a.event != null && getEventStatus(a.event, today) === "ended"
      )
      expect(ended).toEqual([...ended].sort())
    }
  })
})

describe("getRestaurantsNearArticle", () => {
  it("位置の分かる記事だけ、近い順に返す", () => {
    for (const article of getAllArticles()) {
      const meters = getRestaurantsNearArticle(article).map((s) => s.meters)
      if (!getArticlePoint(article)) expect(meters).toEqual([])
      expect(meters).toEqual([...meters].sort((a, b) => a - b))
    }
  })
})

describe("getArticleHubLinks", () => {
  it("イベントに合うテーマと最寄り駅へリンクする", () => {
    const article = getAllArticles().find(
      (a) => a.slug === "ginza-six-xmas-2026"
    )!
    const hrefs = getArticleHubLinks(article, today).map((l) => l.href)
    expect(hrefs).toContain("/stations/ginza/")
  })
})
