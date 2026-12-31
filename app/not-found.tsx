import Link from "next/link"
import { ArticleGrid } from "@/components/elements/article-card"
import { PageHeader, Section } from "@/components/elements/page-header"
import { getOngoingEvents } from "@/lib/articles"
import { getToday } from "@/lib/date"

const NotFound = () => {
  const today = getToday()
  return (
    <div id="content">
      <PageHeader
        eyebrow="404"
        title="ページが見つかりません"
        lead="お探しのページは移動または削除された可能性があります。"
      />
      <p>
        <Link href="/" className="button button--primary">
          トップへ戻る
        </Link>{" "}
        <Link href="/search/" className="button">
          記事を検索
        </Link>
      </p>
      <Section
        eyebrow="Now on"
        title="銀座で開催中のイベント"
        nav="not_found"
        more={<Link href="/events/">すべて見る →</Link>}
      >
        <ArticleGrid
          articles={getOngoingEvents(today).slice(0, 6)}
          today={today}
        />
      </Section>
    </div>
  )
}

export default NotFound
