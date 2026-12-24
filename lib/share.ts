export type ShareLink = { method: string; label: string; href: string }

/** 各SNSのシェア画面へのリンク。method は GA4 の share イベントにそのまま送る。 */
export const getShareLinks = (url: string, title: string): ShareLink[] => {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return [
    {
      method: "x",
      label: "X",
      href: `https://x.com/intent/post?text=${t}&url=${u}`,
    },
    {
      method: "line",
      label: "LINE",
      href: `https://social-plugins.line.me/lineit/share?url=${u}`,
    },
    {
      method: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
    {
      method: "hatena",
      label: "はてブ",
      href: `https://b.hatena.ne.jp/entry/panel/?url=${u}&btitle=${t}`,
    },
  ]
}
