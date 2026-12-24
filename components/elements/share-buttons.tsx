"use client"

import { useState } from "react"
import { sendEvent } from "@/lib/analytics"
import { getShareLinks } from "@/lib/share"

type Props = { url: string; title: string; slug: string }

const copyMessages = {
  idle: "",
  copied: "リンクをコピーしました",
  failed: "コピーできませんでした",
}

export const ShareButtons = ({ url, title, slug }: Props) => {
  const [copyState, setCopyState] = useState<keyof typeof copyMessages>("idle")

  // GA4 の推奨イベント share の形式に合わせる
  const track = (method: string) =>
    sendEvent("share", { method, content_type: "article", item_id: slug })

  const copyLink = async () => {
    track("copy_link")
    try {
      await navigator.clipboard.writeText(url)
      setCopyState("copied")
    } catch {
      setCopyState("failed")
    }
  }

  return (
    <section className="share" aria-labelledby="share-title">
      <h2 id="share-title" className="share__title">
        この記事をシェア
      </h2>
      <ul className="share__list">
        {getShareLinks(url, title).map(({ method, label, href }) => (
          <li key={method}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="share__button"
              aria-label={`${label}でシェア`}
              onClick={() => track(method)}
            >
              {label}
            </a>
          </li>
        ))}
        <li>
          <button type="button" className="share__button" onClick={copyLink}>
            リンクをコピー
          </button>
        </li>
      </ul>
      <p className="share__status" role="status">
        {copyMessages[copyState]}
      </p>
    </section>
  )
}
