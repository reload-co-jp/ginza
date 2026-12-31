"use client"

import { useEffect } from "react"
import { sendEvent } from "@/lib/analytics"

/**
 * サイト内リンクのクリックを、置き場所（最も近い data-nav）ごとに GA4 へ送る。
 * どの導線が回遊につながっているかを比べるために使う。
 */
export const LinkTracker = () => {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link =
        e.target instanceof Element
          ? e.target.closest<HTMLAnchorElement>("a[href]")
          : null
      const nav = link?.closest<HTMLElement>("[data-nav]")?.dataset.nav
      if (!link || !nav || link.origin !== location.origin) return
      sendEvent("internal_link_click", {
        nav_section: nav,
        link_path: link.pathname,
      })
    }
    // Link の遷移処理より先に送るため capture で受ける
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  return null
}
