// data/articles.json の整合性チェック。`pnpm validate:articles` で実行。
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
const read = (p) => JSON.parse(readFileSync(path.join(root, p), "utf8"))

const articles = read("data/articles.json")
const tagIds = new Set(read("data/tags.json").map((t) => t.id))
const areaIds = new Set(read("data/areas.json").map((a) => a.id))

const DATE = /^\d{4}-\d{2}-\d{2}$/
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const errors = []
const warnings = []
const seenIds = new Set()
const seenSlugs = new Set()

for (const a of articles) {
  const where = `#${a.id ?? "?"} ${a.slug ?? ""}`
  const err = (msg) => errors.push(`${where}: ${msg}`)

  for (const key of [
    "id",
    "title",
    "slug",
    "summary",
    "content",
    "publishedAt",
    "tagIds",
    "areaId",
  ]) {
    if (a[key] === undefined || a[key] === "") err(`${key} がありません`)
  }
  if (seenIds.has(a.id)) err("id が重複しています")
  seenIds.add(a.id)
  if (seenSlugs.has(a.slug)) err("slug が重複しています")
  seenSlugs.add(a.slug)
  if (a.slug && !SLUG.test(a.slug))
    err("slug は半角英小文字・数字・ハイフンのみ")
  if (a.publishedAt && !DATE.test(a.publishedAt))
    err("publishedAt は YYYY-MM-DD")
  if (a.updatedAt !== undefined) {
    if (!DATE.test(a.updatedAt)) err("updatedAt は YYYY-MM-DD")
    else if (a.publishedAt && a.updatedAt < a.publishedAt)
      err("updatedAt が publishedAt より前です")
  }
  if (a.title?.startsWith("【"))
    err("title に【銀座】などの接頭辞は付けない（表示時に付与）")
  if (!a.content?.startsWith("## ")) err("content は ## 見出しから始める")
  for (const id of a.tagIds ?? [])
    if (!tagIds.has(id)) err(`未定義の tagId: ${id}`)
  if (a.areaId && !areaIds.has(a.areaId)) err(`未定義の areaId: ${a.areaId}`)

  if (a.image) {
    if (!a.image.alt) err("image.alt がありません")
    if (!existsSync(path.join(root, "public", a.image.src)))
      err(`画像ファイルがありません: ${a.image.src}`)
    // Google Discover の大きな画像カードは幅 1200px 以上が条件
    if (a.image.width < 1200)
      warnings.push({
        publishedAt: a.publishedAt,
        msg: `${where}: 画像の幅が ${a.image.width}px（Google Discover の大きな画像カードには 1200px 以上が必要）`,
      })
  }
  for (const s of a.sources ?? []) {
    if (!s.label) err("sources[].label がありません")
    if (s.url && !/^https?:\/\//.test(s.url))
      err(`sources[].url が不正: ${s.url}`)
  }
  if (a.event) {
    const e = a.event
    for (const key of ["venue", "startDate", "endDate", "price"]) {
      if (!e[key]) err(`event.${key} がありません`)
    }
    if (typeof e.reservation !== "boolean") err("event.reservation は boolean")
    if (!DATE.test(e.startDate ?? "") || !DATE.test(e.endDate ?? ""))
      err("event の日付は YYYY-MM-DD")
    else if (e.startDate > e.endDate)
      err("event.startDate が endDate より後です")
    if ((e.latitude == null) !== (e.longitude == null))
      err("event.latitude と event.longitude は両方そろえる")
    if (e.latitude != null && !e.address)
      err("event.latitude/longitude は event.address がある場合のみ")
    if (
      e.latitude != null &&
      !(
        typeof e.latitude === "number" &&
        typeof e.longitude === "number" &&
        e.latitude > 35.5 &&
        e.latitude < 35.9 &&
        e.longitude > 139.5 &&
        e.longitude < 140
      )
    )
      err("event.latitude/longitude が東京都心の範囲外です")
  }
}

// スポットマスタ（data/spots.json）。category は lib/spots.ts の schemaTypes と合わせる
const spotCategories = [
  "百貨店",
  "商業施設",
  "美術館・ギャラリー",
  "図書館・博物館",
  "劇場・ホール",
  "映画館",
  "公園・庭園",
  "寺社",
  "ホテル",
  "飲食店",
  "ショップ",
  "アンテナショップ",
  "市場・商店街",
  "屋外空間",
]
const spotIds = new Set()
for (const spot of read("data/spots.json")) {
  const where = `spots.json ${spot.id ?? "(id なし)"}`
  const err = (msg) => errors.push(`${where}: ${msg}`)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(spot.id ?? ""))
    err("id は英小文字・数字・ハイフンのみ")
  if (spotIds.has(spot.id)) err("id が重複しています")
  spotIds.add(spot.id)
  if (!spot.name) err("name がありません")
  if (!spot.description) err("description がありません")
  if (!areaIds.has(spot.areaId)) err(`areaId "${spot.areaId}" が存在しません`)
  if (!Array.isArray(spot.match) || spot.match.length === 0)
    err("match に1つ以上の文字列が必要です")
  if (spot.officialUrl && !/^https?:\/\//.test(spot.officialUrl))
    err("officialUrl は http(s) の URL")
  if (!spotCategories.includes(spot.category))
    err(`category は ${spotCategories.join("・")} のいずれか`)
  if (spot.highlights && !Array.isArray(spot.highlights))
    err("highlights は文字列の配列")
  if ((spot.latitude == null) !== (spot.longitude == null))
    err("latitude と longitude は両方そろえる")
  if (
    spot.latitude != null &&
    !(
      Math.abs(spot.latitude - 35.67) < 0.05 &&
      Math.abs(spot.longitude - 139.765) < 0.05
    )
  )
    err("緯度経度が銀座周辺から外れています")
  if (spot.latitude == null && !spot.access?.length)
    err("緯度経度がない場合は access を書く")
}

if (errors.length) {
  console.error(errors.join("\n"))
  console.error(`\n${errors.length} 件のエラー`)
  process.exit(1)
}
if (warnings.length) {
  // 既存記事の分まで毎回出すと埋もれるため、直近7日の公開分だけ詳細を出す
  const recent = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)
  const shown = warnings.filter((w) => w.publishedAt >= recent)
  if (shown.length) console.warn(shown.map((w) => `警告 ${w.msg}`).join("\n"))
  console.warn(
    `警告: 画像の幅が 1200px 未満の記事が ${warnings.length} 件あります（できるだけ大きい画像を使う）`
  )
}
console.log(`OK: ${articles.length} 件の記事を検証しました`)
