import { getAllSpots, isRestaurant, type Spot } from "./spots"

/**
 * 飲食店のジャンル。店名と説明文が `pattern` に一致する飲食店を載せる。
 * 言葉は一致しても主役の料理が違う店は `exclude` に id を書いて外す。
 */
export type RestaurantGenre = {
  id: string
  name: string
  lead: string
  pattern: RegExp
  exclude?: string[]
}

/** ジャンル別ページを作る最少の店舗数。 */
export const MIN_GENRE_RESTAURANTS = 5

export const restaurantGenres: RestaurantGenre[] = [
  {
    id: "sushi",
    name: "寿司",
    lead: "銀座の江戸前寿司の名店から、築地場外市場で気軽に入れるカウンターの店、回転寿司、立ち食い寿司まで。",
    pattern: /寿司|鮨|すし/,
    exclude: ["tsukiji-wagyu-jyujyu", "tsukiji-ushitake"],
  },
  {
    id: "kaisen",
    name: "海鮮・魚料理",
    lead: "築地の海鮮丼やマグロ丼、カキやカニの専門店、サーモンや貝の料理店など、魚介が主役の店。寿司店は「寿司」のページにまとめています。",
    pattern:
      /海鮮|本マグロを使った|マグロ料理|マグロステーキ|鉄火丼の|カキの専門店|オイスターバー|ウニ料理|魚料理|貝料理|サーモン料理|さばめし|シーフード(店|を中心)|カニを主役|カニと牛肉|ふぐ料理|本マグロの専門店|キャビアの専門店/,
    exclude: ["miyoshi-tsukiji", "tsukiji-sushi-ichiban"],
  },
  {
    id: "yakiniku-wagyu",
    name: "焼肉・和牛・すき焼き",
    lead: "和牛の焼肉、すき焼き・しゃぶしゃぶの老舗、鉄板焼き、ステーキ、築地の牛串など、肉料理が主役の店。",
    pattern:
      /焼肉|すき焼き|しゃぶしゃぶ店|鉄板焼(き)?店|和牛串と|和牛料理|米沢牛|ステーキレストラン|シュラスコ|牛肉とワイン/,
  },
  {
    id: "yakitori",
    name: "焼き鳥・鶏料理",
    lead: "大正創業の焼鳥専門店や釜めしの老舗、築地の鶏肉専門店が手がける食堂など、鶏料理の店。",
    pattern: /焼き鳥|焼鳥|鶏料理/,
  },
  {
    id: "unagi",
    name: "うなぎ",
    lead: "日本橋の老舗の店舗や名古屋発の人気店、築地のうな丼の店など、うなぎが看板の店。",
    pattern: /うなぎ/,
  },
  {
    id: "tempura-tonkatsu",
    name: "天ぷら・とんかつ・串揚げ",
    lead: "明治・昭和創業の江戸前天ぷらの老舗、銀座で最初のとんかつ専門店、みそかつ、串揚げなど、揚げ物の店。",
    pattern: /天ぷら(店|専門店|とワイン|の店)|天丼の店|とんかつ|串揚げ/,
  },
  {
    id: "soba-ramen",
    name: "そば・ラーメン",
    lead: "手打ちそばや「蕎麦前」を楽しめるそば店と、築地の中華そば、痺れる麻婆麺などのラーメン店。",
    pattern:
      /そば店|そばの店|そば割烹|手打ち(の二八)?そば|中華そば|ラーメン(店|と)|うな骨らーめん/,
  },
  {
    id: "washoku",
    name: "和食・日本料理",
    lead: "カウンター割烹、会席、料亭の流れをくむ日本料理店から、信州や北陸の食材を使う和食店、おでんの老舗まで。",
    pattern: /日本料理|割烹|和食|会席|懐石|おでんの老舗/,
    exclude: ["akasaka-ogino-wakan", "restaurant-toyo-hibiya", "ginza-hassan"],
  },
  {
    id: "yoshoku",
    name: "洋食",
    lead: "明治28年創業の煉瓦亭をはじめ、オムライスやハンバーグ、カツレツで知られる老舗の洋食店。",
    pattern: /洋食(店|・|の|ビア|レストラン)|西洋料理/,
    exclude: ["nitto-corner"],
  },
  {
    id: "french",
    name: "フレンチ・ビストロ",
    lead: "資生堂が運営するロオジエや銀座レカンから、日比谷のカジュアルフレンチ、パリの雰囲気を意識したビストロまで。",
    pattern:
      /フレンチ(を|が|レストラン|ビストロ)|カジュアルフレンチ|フランス料理|ビストロ料理/,
    exclude: ["salmon-atelier-hus"],
  },
  {
    id: "italian",
    name: "イタリアン",
    lead: "トスカーナや南イタリアの郷土料理店、ピッツァ、スパゲティの店、イタリア食材を扱う店など。",
    pattern: /イタリア(料理|ン|食材)|南イタリア|ピッツァ|スパゲティ/,
    exclude: ["salmon-atelier-hus", "the-hamilton-gs"],
  },
  {
    id: "chinese",
    name: "中華料理",
    lead: "老舗の中国料理店、広東・上海・四川料理、餃子や小籠包の専門店など。",
    pattern: /中国料理|中華料理|餃子専門店/,
  },
  {
    id: "ethnic",
    name: "カレー・各国料理",
    lead: "インド料理の老舗やカレー店に加え、タイ、ベトナム、スペイン、ドイツ、メキシコ風アメリカ料理など、世界の味を楽しめる店。",
    pattern:
      /インド料理|カレー(専門)?店|タイ料理|ベトナム料理|スペイン(料理|バル)|スパニッシュバル|ドイツ料理|テクスメクス|イギリス料理|多国籍料理|シュラスコ|南米/,
  },
  {
    id: "cafe",
    name: "カフェ・喫茶店",
    lead: "銀座の老舗喫茶店やフルーツパーラー、ブランドが手がけるカフェ、スターバックスの日本1号店、築地のコーヒー店など。",
    pattern:
      /カフェ|喫茶|コーヒー(店|専門店|サロン)|ティールーム|茶房|スターバックス|フルーツパーラー|紅茶とスコーン/,
    exclude: [
      "kururi-sushi",
      "soleil-hibiya",
      "cinq-ginza",
      "signature-ginza-six",
    ],
  },
  {
    id: "sweets",
    name: "スイーツ・甘味",
    lead: "抹茶スイーツやあんみつなどの甘味処、和菓子の老舗の茶房、パフェ、モンブラン、洋菓子店のサロンなど、甘いものを味わえる店。",
    pattern:
      /スイーツ|甘味|パフェ|洋菓子|和菓子|団子と|クレープ|ワッフル|アップルパイ|チーズケーキ|抹茶スタンド|スコーン|フルーツパーラー|アフタヌーンティー/,
  },
  {
    id: "bar",
    name: "バー・ビアホール",
    lead: "銀座と日比谷OKUROJIのオーセンティックバー、ウイスキー専門のバー、クラフトビールの店、現存する日本最古のビヤホールなど。",
    pattern:
      /バー(。|「|兼|で|を|も)|パブ|ビヤホール|ビアレストラン|ビアバル|ウイスキー専門/,
    exclude: ["emit-fishbar", "oyster-bar-chika-no-iki", "kururi-sushi"],
  },
  {
    id: "izakaya",
    name: "居酒屋・立ち飲み",
    lead: "日比谷OKUROJIの酒場や炉端焼き、全国の日本酒をそろえる店、京橋・日比谷の立ち飲みなど、仕事帰りに寄りやすい店。",
    pattern: /居酒屋|立ち飲み|炉端焼き|酒場|日本酒と和食|日本酒の和食|割烹酒亭/,
  },
]

export const getGenreRestaurants = (genre: RestaurantGenre): Spot[] =>
  getAllSpots().filter(
    (s) =>
      isRestaurant(s) &&
      !genre.exclude?.includes(s.id) &&
      genre.pattern.test(`${s.name} ${s.description}`)
  )

/** ページを作るジャンル（店舗数が MIN_GENRE_RESTAURANTS 以上）。 */
export const getUsedGenres = () =>
  restaurantGenres
    .map((genre) => ({ ...genre, count: getGenreRestaurants(genre).length }))
    .filter((genre) => genre.count >= MIN_GENRE_RESTAURANTS)

export const getGenreById = (id: string) =>
  getUsedGenres().find((g) => g.id === id)

/** 飲食店が属するジャンル。 */
export const getRestaurantGenres = (spot: Spot) =>
  getUsedGenres().filter((g) =>
    getGenreRestaurants(g).some((s) => s.id === spot.id)
  )

/** エリアの表示順（銀座 → 有楽町・日比谷 → 京橋 → 東銀座・築地）。 */
const areaOrder = ["ginza", "yurakucho-hibiya", "kyobashi", "higashi-ginza"]

export const groupByArea = (list: Spot[]) =>
  areaOrder
    .map((areaId) => ({
      areaId,
      spots: list.filter((s) => s.areaId === areaId),
    }))
    .filter((group) => group.spots.length > 0)
