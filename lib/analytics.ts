type GtagWindow = Window & {
  gtag?: (
    command: "event",
    name: string,
    params: Record<string, string>
  ) => void
}

/** GA4 にイベントを送る。広告ブロックなどで gtag が無い環境では何もしない。 */
export const sendEvent = (name: string, params: Record<string, string>) => {
  ;(window as GtagWindow).gtag?.("event", name, params)
}
