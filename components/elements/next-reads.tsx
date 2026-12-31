import Link from "next/link"
import { getArticleImage, getEventBadge } from "@/lib/articles"
import { formatDateRange } from "@/lib/date"
import type { NextRead } from "@/lib/recommend"

/** 本文の前後に置く、次に読むイベントの短いリスト。 */
export const NextReads = ({
  title,
  items,
  today,
}: {
  title: string
  items: NextRead[]
  today: string
}) =>
  items.length === 0 ? null : (
    <aside className="next-reads" aria-label={title} data-nav="next_reads">
      <h2 className="next-reads__title">{title}</h2>
      <ul className="next-reads__list">
        {items.map(({ article, reason }) => {
          const image = getArticleImage(article)
          return (
            <li key={article.slug}>
              <Link
                href={`/articles/${article.slug}/`}
                className="next-reads__link"
              >
                <img
                  src={image.src}
                  alt=""
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                  className="next-reads__image"
                />
                <span className="next-reads__body">
                  <span className="next-reads__reason">
                    {[reason, getEventBadge(article.event, today)]
                      .filter((s, i, all) => all.indexOf(s) === i)
                      .join("・")}
                  </span>
                  <span className="next-reads__name">{article.title}</span>
                  <span className="next-reads__date">
                    {formatDateRange(
                      article.event.startDate,
                      article.event.endDate
                    )}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </aside>
  )
