import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ShareButtons } from "./share-buttons"

const url = "https://ginza.reload.co.jp/articles/test/"
const title = "銀座 & 日比谷"
const gtag = vi.fn()
const writeText = vi.fn()

const renderButtons = () =>
  render(<ShareButtons url={url} title={title} slug="test" />)

beforeEach(() => {
  vi.stubGlobal("gtag", gtag)
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

describe("ShareButtons", () => {
  it("記事のURLとタイトルをエンコードしてシェア画面に渡す", () => {
    renderButtons()
    const link = screen.getByRole("link", { name: "Xでシェア" })
    const params = new URL(link.getAttribute("href")!).searchParams
    expect(params.get("url")).toBe(url)
    expect(params.get("text")).toBe(title)
  })

  it.each([
    ["Xでシェア", "x"],
    ["LINEでシェア", "line"],
    ["Facebookでシェア", "facebook"],
    ["はてブでシェア", "hatena"],
  ])("%s のクリックを GA4 に1回送る", (name, method) => {
    renderButtons()
    fireEvent.click(screen.getByRole("link", { name }))
    expect(gtag.mock.calls).toEqual([
      ["event", "share", { method, content_type: "article", item_id: "test" }],
    ])
  })

  it("リンクをコピーして GA4 に送る", async () => {
    renderButtons()
    fireEvent.click(screen.getByRole("button", { name: "リンクをコピー" }))
    expect(await screen.findByText("リンクをコピーしました")).toBeTruthy()
    expect(writeText).toHaveBeenCalledWith(url)
    expect(gtag).toHaveBeenCalledWith("event", "share", {
      method: "copy_link",
      content_type: "article",
      item_id: "test",
    })
  })

  it("gtag が無くてもコピーでき、失敗時はその旨を表示する", async () => {
    vi.stubGlobal("gtag", undefined)
    writeText.mockRejectedValue(new Error("denied"))
    renderButtons()
    fireEvent.click(screen.getByRole("button", { name: "リンクをコピー" }))
    expect(await screen.findByText("コピーできませんでした")).toBeTruthy()
  })
})
