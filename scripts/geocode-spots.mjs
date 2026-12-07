// data/spots.json の address から緯度経度を求め、latitude / longitude を書き足す。
// ジオコーディングは国土地理院の住所検索API（APIキー不要）を使う。
// 番地まで特定できない住所は位置がずれるため書き込まない（必要なら手で追加する）。
//
//   node scripts/geocode-spots.mjs          # 書き込み
//   node scripts/geocode-spots.mjs --dry    # 結果の表示のみ
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"

const FILE = path.resolve(import.meta.dirname, "../data/spots.json")
const API = "https://msearch.gsi.go.jp/address-search/AddressSearch?q="
const dry = process.argv.includes("--dry")

const spots = JSON.parse(readFileSync(FILE, "utf8"))

// 建物名やフロア表記を除いた「〇-〇-〇」までの住所
const stripBuilding = (address) =>
  address.match(/^.+?\d+(?:-\d+){1,2}/)?.[0] ?? address

let added = 0
for (const spot of spots) {
  if (!spot.address || spot.latitude != null) continue
  const q = stripBuilding(spot.address)
  const res = await globalThis.fetch(API + encodeURIComponent(q))
  if (!res.ok) throw new Error(`${res.status} ${q}`)
  const [hit] = await res.json()
  await sleep(300)
  if (!hit || !/番/.test(hit.properties.title)) {
    console.log(`skip  ${spot.id}: ${q}${hit ? ` (${hit.properties.title})` : ""}`)
    continue
  }
  const [lng, lat] = hit.geometry.coordinates
  console.log(`add   ${spot.id}: ${q} -> ${lat},${lng}`)
  spot.latitude = Number(lat.toFixed(6))
  spot.longitude = Number(lng.toFixed(6))
  added++
}

if (!dry && added > 0) {
  writeFileSync(FILE, JSON.stringify(spots, null, 2) + "\n")
  console.log(`${added} 件のスポットに緯度経度を追加しました`)
}
