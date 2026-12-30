import { appendFileSync } from "node:fs"
import { expect, test } from "@playwright/test"

const SECONDS = Number(process.env.RHYTHM_SECONDS ?? 120)
const BPM = 160

for (const condition of ["página livre", "processador ocupado"] as const) {
  test(`${String(SECONDS)} s a ${String(BPM)} batidas, ${condition}`, async ({
    page,
    browserName,
  }) => {
    test.setTimeout((SECONDS + 60) * 1000)
    await page.goto("/tests-audio/")
    await page.waitForFunction(() => "bench" in globalThis)
    // O WebKit do Playwright para Windows vem sem Web Audio. No Linux e no macOS ele tem.
    test.skip(!(await page.evaluate(() => "AudioContext" in globalThis)), "sem Web Audio")
    // O clique libera o áudio, como no aplicativo.
    await page.getByRole("button", { name: "Medir" }).click()

    const report = await page.evaluate((options) => bench.measureRhythm(options), {
      seconds: SECONDS,
      bpm: BPM,
      busy: condition === "processador ocupado",
    })

    const line = JSON.stringify({ browserName, condition, ...report })
    console.log(line)
    if (process.env.RHYTHM_LOG) appendFileSync(process.env.RHYTHM_LOG, `${line}\n`)

    expect(report.missed).toEqual([])
    expect(report.unheard).toEqual([])
    expect(report.worstScheduled).toBeLessThanOrEqual(5)
    expect(report.smallestMargin).toBeGreaterThan(0)
    expect(report.worstHeard).toBeLessThanOrEqual(5)
  })
}
