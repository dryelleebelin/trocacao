import { expect, test } from "@playwright/test"
import { WEAPONS, sideOf, type Stance, type Weapon } from "../src/domain/combo/weapons.ts"

test("as oito armas soam diferentes, sem estourar e do lado certo", async ({ page }) => {
  await page.goto("/tests-audio/")
  await page.waitForFunction(() => "bench" in globalThis)
  // O WebKit do Playwright para Windows vem sem Web Audio. No Linux e no macOS ele tem.
  test.skip(!(await page.evaluate(() => "AudioContext" in globalThis)), "sem Web Audio")
  const measure = (weapon: Weapon, stance: Stance = "orthodox") =>
    page.evaluate((cue) => bench.measureSound(cue), { kind: "hit" as const, weapon, stance })

  const sounds = Object.fromEntries(
    await Promise.all(WEAPONS.map(async (weapon) => [weapon, await measure(weapon)] as const)),
  ) as Record<Weapon, Awaited<ReturnType<typeof measure>>>
  console.table(sounds)

  for (const weapon of WEAPONS) {
    const { peak, balance } = sounds[weapon]
    expect(peak, `${weapon}: volume`).toBeGreaterThan(0.2)
    expect(peak, `${weapon}: sem estourar`).toBeLessThan(1)
    expect(Math.sign(balance), `${weapon}: lado`).toBe(
      sideOf(weapon, "orthodox") === "left" ? -1 : 1,
    )
  }

  // Osso é o mais brilhante e curto; joelho é o mais abafado; canela é a mais longa.
  expect(sounds.elbowL.brightness).toBeGreaterThan(sounds.jab.brightness)
  // Com folga: 15% de diferença é o que separa dois timbres de um acaso.
  expect(sounds.jab.brightness).toBeGreaterThan(sounds.kickL.brightness * 1.15)
  expect(sounds.kickL.brightness).toBeGreaterThan(sounds.kneeL.brightness)
  expect(sounds.elbowL.length).toBeLessThan(sounds.jab.length)
  expect(sounds.kickL.length).toBeGreaterThan(sounds.jab.length)

  // Na base canhota, o jab passa para a direita.
  expect((await measure("jab", "southpaw")).balance).toBeGreaterThan(0)
})
