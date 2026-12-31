import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { LinkTracker } from "./link-tracker"

const gtag = vi.fn()

// jsdom は画面遷移に対応していないため、クリックの既定の動作を止める
const stop = (e: Event) => e.preventDefault()

beforeEach(() => {
  vi.stubGlobal("gtag", gtag)
  window.addEventListener("click", stop)
})
afterEach(() => {
  cleanup()
  window.removeEventListener("click", stop)
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

it("data-nav の中のサイト内リンクだけを1回送る", () => {
  render(
    <>
      <LinkTracker />
      <div data-nav="outer">
        <section data-nav="related">
          <a href="/articles/test/">
            <span>記事</span>
          </a>
        </section>
        <a href="https://example.com/">外部</a>
      </div>
      <p>
        <a href="/about/">対象外</a>
      </p>
    </>
  )
  for (const text of ["記事", "外部", "対象外"])
    fireEvent.click(screen.getByText(text))
  expect(gtag.mock.calls).toEqual([
    [
      "event",
      "internal_link_click",
      { nav_section: "related", link_path: "/articles/test/" },
    ],
  ])
})
