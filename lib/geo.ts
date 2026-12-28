/** 2点間の距離（メートル）。 */
export const distanceMeters = (
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
) => {
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLng = rad(b.longitude - a.longitude)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(dLng / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.sqrt(h))
}

/**
 * 直線距離から求めた徒歩時間の目安（分）。道のりは直線の約1.3倍、分速80mで計算する。
 */
export const walkMinutes = (meters: number) =>
  Math.max(1, Math.ceil((meters * 1.3) / 80))

export type Station = {
  /** 駅別ページ（/stations/[id]/）を作る駅だけに付ける。 */
  id?: string
  name: string
  lines: string
  latitude: number
  longitude: number
}

/** 銀座周辺の駅（位置は駅の中心付近のおおよその値）。 */
export const stations: Station[] = [
  {
    id: "ginza",
    name: "銀座駅",
    lines: "東京メトロ銀座線・丸ノ内線・日比谷線",
    latitude: 35.671667,
    longitude: 139.765,
  },
  {
    id: "ginza-itchome",
    name: "銀座一丁目駅",
    lines: "東京メトロ有楽町線",
    latitude: 35.674722,
    longitude: 139.767222,
  },
  {
    id: "higashi-ginza",
    name: "東銀座駅",
    lines: "東京メトロ日比谷線・都営浅草線",
    latitude: 35.669444,
    longitude: 139.767222,
  },
  {
    id: "yurakucho",
    name: "有楽町駅",
    lines: "JR山手線・京浜東北線、東京メトロ有楽町線",
    latitude: 35.675,
    longitude: 139.763056,
  },
  {
    id: "hibiya",
    name: "日比谷駅",
    lines: "東京メトロ日比谷線・千代田線、都営三田線",
    latitude: 35.674722,
    longitude: 139.759722,
  },
  {
    id: "kyobashi",
    name: "京橋駅",
    lines: "東京メトロ銀座線",
    latitude: 35.676667,
    longitude: 139.770278,
  },
  {
    id: "shimbashi",
    name: "新橋駅",
    lines: "JR各線、東京メトロ銀座線、都営浅草線、ゆりかもめ",
    latitude: 35.666389,
    longitude: 139.758333,
  },
  {
    id: "tsukiji",
    name: "築地駅",
    lines: "東京メトロ日比谷線",
    latitude: 35.667778,
    longitude: 139.772222,
  },
  {
    name: "築地市場駅",
    lines: "都営大江戸線",
    latitude: 35.665,
    longitude: 139.766389,
  },
  {
    name: "宝町駅",
    lines: "都営浅草線",
    latitude: 35.675278,
    longitude: 139.771944,
  },
  {
    name: "新富町駅",
    lines: "東京メトロ有楽町線",
    latitude: 35.670556,
    longitude: 139.773333,
  },
  {
    name: "内幸町駅",
    lines: "都営三田線",
    latitude: 35.669722,
    longitude: 139.755833,
  },
  {
    name: "汐留駅",
    lines: "都営大江戸線、ゆりかもめ",
    latitude: 35.663056,
    longitude: 139.760278,
  },
  {
    name: "東京駅",
    lines: "JR各線、東京メトロ丸ノ内線",
    latitude: 35.681111,
    longitude: 139.766667,
  },
  {
    name: "二重橋前駅",
    lines: "東京メトロ千代田線",
    latitude: 35.680833,
    longitude: 139.761944,
  },
]

/** 近い駅を最大 limit 件（maxMeters 以内）。 */
export const getNearbyStations = (
  point: { latitude: number; longitude: number },
  limit = 3,
  maxMeters = 1000
) =>
  stations
    .map((station) => ({ ...station, meters: distanceMeters(point, station) }))
    .filter((s) => s.meters <= maxMeters)
    .sort((a, b) => a.meters - b.meters)
    .slice(0, limit)
    .map((s) => ({ ...s, minutes: walkMinutes(s.meters) }))
