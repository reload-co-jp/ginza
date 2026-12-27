import { describe, expect, it } from "vitest"
import { getArticleBySlug } from "./articles"
import {
  getNenmatsuNenshiEvents,
  getSectionArticles,
  NENMATSU_NENSHI_RANGE,
  nenmatsuNenshiSections,
} from "./nenmatsu-nenshi"

const { from, to } = NENMATSU_NENSHI_RANGE

describe("年末年始特集", () => {
  it("おすすめの slug はすべて対象期間に開催されるイベント記事", () => {
    for (const section of nenmatsuNenshiSections) {
      for (const slug of section.slugs) {
        const article = getArticleBySlug(slug)
        expect(article, slug).toBeDefined()
        expect(article?.event, slug).toBeDefined()
        expect(article!.event!.startDate <= to, slug).toBe(true)
        expect(article!.event!.endDate >= from, slug).toBe(true)
      }
    }
  })

  it("終了したイベントはセクションと一覧から外す", () => {
    const section = nenmatsuNenshiSections[0]
    const later = "2027-01-06"
    const articles = getSectionArticles(section, later)
    expect(articles.every((a) => a.event.endDate >= later)).toBe(true)
    expect(
      getNenmatsuNenshiEvents(later).every((a) => a.event.endDate >= later)
    ).toBe(true)
  })

  it("期間中のイベント一覧は対象期間と重なる", () => {
    const events = getNenmatsuNenshiEvents(from)
    expect(events.length).toBeGreaterThan(0)
    for (const a of events) {
      expect(a.event.startDate <= to && a.event.endDate >= from).toBe(true)
    }
  })
})
