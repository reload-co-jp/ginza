import { describe, expect, it } from "vitest"
import { distanceMeters, getNearbyStations, walkMinutes } from "./geo"

describe("geo", () => {
  it("measures distance in meters", () => {
    const d = distanceMeters(
      { latitude: 35.671667, longitude: 139.765 },
      { latitude: 35.675, longitude: 139.763056 }
    )
    expect(d).toBeGreaterThan(350)
    expect(d).toBeLessThan(450)
  })

  it("estimates walking minutes", () => {
    expect(walkMinutes(0)).toBe(1)
    expect(walkMinutes(400)).toBe(7)
  })

  it("finds the nearest station first", () => {
    const [first] = getNearbyStations({
      latitude: 35.6716,
      longitude: 139.7648,
    })
    expect(first.name).toBe("銀座駅")
  })
})
