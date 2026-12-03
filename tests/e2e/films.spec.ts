import fs from 'node:fs'
import path from 'node:path'

import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

import maxSumK from '../../lib/tracers/sliding-window/max-sum-k'

const ROOT = path.resolve(__dirname, '../..')
const SHORT = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/films-dev/sliding-window__max-sum-k.json'), 'utf8')) as {
  chapters: Array<{ title: string; t: number }>
  sync: Array<{ t: number; frame: number }>
  predicts: Array<{ t: number; frame: number }>
}
const FRAMES = maxSumK.run(maxSumK.input.presets[0].value).frames
const ALGO = '/visualize/sliding-window/max-sum-k'

function frameAt(t: number): number {
  let f = SHORT.sync[0].frame
  for (const s of SHORT.sync) if (s.t <= t) f = s.frame
  return f
}

async function openFilmTab(page: Page): Promise<Locator> {
  await page.goto(ALGO)
  await page.getByRole('radio', { name: /^Film · 0:36$/ }).click()
  const view = page.locator('[data-stage-view="film"]')
  await expect(view).toBeVisible()
  return view
}

const video = (page: Page) => page.locator('[data-film-player] video')
const filmTime = async (page: Page) => Number(await page.locator('[data-film-time]').getAttribute('data-film-time'))
const videoState = (page: Page) =>
  video(page).evaluate((v: HTMLVideoElement) => ({ t: v.currentTime, paused: v.paused, src: v.currentSrc || v.getAttribute('src') || '' }))

/** Move the film's scrubber, as a learner dragging it would. */
async function seekTo(page: Page, t: number, scope: Locator | Page = page) {
  const range = scope.getByRole('slider', { name: 'Film position' })
  await range.evaluate((el: HTMLInputElement, to: number) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    set.call(el, String(to))
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, t)
  await expect.poll(async () => Number(await scope.locator('[data-film-time]').first().getAttribute('data-film-time'))).toBeCloseTo(t, 0)
}

test.describe('Film tab on /visualize', () => {
  test('defaults to Watch it run and plays / pauses the film', async ({ page }) => {
    await page.goto(ALGO)
    await expect(page.getByRole('radio', { name: 'Watch it run' })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('radio', { name: /^Film/ }).click()
    // Nothing is fetched before the learner presses play.
    expect(await video(page).getAttribute('preload')).toBe('none')
    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(() => filmTime(page), { timeout: 20_000 }).toBeGreaterThan(1)
    await page.getByRole('button', { name: 'Pause', exact: true }).click()
    await expect.poll(async () => (await videoState(page)).paused).toBe(true)
    const t = await filmTime(page)
    await page.waitForTimeout(600)
    expect(await filmTime(page)).toBeCloseTo(t, 1)
  })

  test('chapter chips and arrow keys jump between chapters', async ({ page }) => {
    await openFilmTab(page)
    const slide = SHORT.chapters[1]
    await page.getByRole('navigation', { name: 'Chapters' }).getByRole('button', { name: new RegExp(`^${slide.title}`) }).click()
    await expect.poll(() => filmTime(page)).toBeCloseTo(slide.t, 0)
    await expect(page.getByRole('button', { name: new RegExp(`^${slide.title}`) })).toHaveAttribute('aria-current', 'true')
    await page.locator('[data-film-player]').focus()
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => filmTime(page)).toBeCloseTo(SHORT.chapters[2].t, 0)
    await page.keyboard.press('Comma')
    await expect.poll(() => filmTime(page)).toBeCloseTo(SHORT.chapters[2].t - 5, 0)
  })

  test('switching the theme keeps the time and keeps playing', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('dsakarle-theme', 'light'))
    await openFilmTab(page)
    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(() => filmTime(page), { timeout: 20_000 }).toBeGreaterThan(2)
    const before = await videoState(page)
    expect(before.src).toContain('light-')
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
    await expect.poll(async () => (await videoState(page)).src).toContain('dark-')
    await expect.poll(async () => (await videoState(page)).paused, { timeout: 10_000 }).toBe(false)
    const after = await videoState(page)
    expect(after.t).toBeGreaterThanOrEqual(before.t - 0.25)
    expect(after.t).toBeLessThan(before.t + 3)
  })

  test('pauses for a predict question and resumes after it', async ({ page }) => {
    await openFilmTab(page)
    await expect(page.getByRole('button', { name: /^Predict: on/ })).toBeVisible()
    const p = SHORT.predicts[0]
    await seekTo(page, p.t - 1.2)
    await page.getByRole('button', { name: 'Play', exact: true }).click()
    const card = page.getByText('Your turn: predict')
    await expect(card).toBeVisible({ timeout: 10_000 })
    expect((await videoState(page)).paused).toBe(true)
    expect(await filmTime(page)).toBeCloseTo(p.t, 1)
    // The Rule Rail shows the frame the question is on.
    await expect(page.locator('li[aria-current="step"]')).toContainText(maxSumK.anchors[FRAMES[p.frame].at])

    // Answer (one retry allowed), then Continue resumes the film.
    const options = page.getByRole('group', { name: 'Choose one' }).getByRole('button')
    await options.first().click()
    const cont = page.getByRole('button', { name: 'Continue' })
    if (!(await cont.isVisible())) await options.last().click()
    await cont.click()
    await expect(card).toBeHidden()
    await expect.poll(async () => (await videoState(page)).paused).toBe(false)
    await expect.poll(() => filmTime(page)).toBeGreaterThan(p.t + 0.3)
  })

  test('"Step through from here" lands on the synced frame in Watch it run', async ({ page }) => {
    await openFilmTab(page)
    const t = SHORT.sync[7].t + 0.4
    await seekTo(page, t)
    const expected = frameAt(t)
    const step = page.getByRole('button', { name: /^Step through from here/ })
    await expect(step).toBeVisible()
    await step.click()
    await expect(page.getByRole('radio', { name: 'Watch it run' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByText(`Step ${expected + 1} of ${FRAMES.length}`, { exact: true })).toBeVisible()
    await expect(page.getByText(FRAMES[expected].say, { exact: true }).first()).toBeVisible()
    await expect(page.locator('li[aria-current="step"]')).toContainText(maxSumK.anchors[FRAMES[expected].at])

    // And back: "Watch this part in the film" opens the film where it shows this frame.
    await page.getByRole('button', { name: 'Watch this part in the film' }).click()
    await expect(page.locator('[data-stage-view="film"]')).toBeVisible()
    const at = SHORT.sync.find((s) => s.frame === expected)!.t
    await expect.poll(() => filmTime(page)).toBeGreaterThanOrEqual(at - 0.1)
  })

  test('captions are off by default and the choice is remembered', async ({ page }) => {
    await openFilmTab(page)
    const cc = page.getByRole('button', { name: 'CC' })
    await expect(cc).toHaveAttribute('aria-pressed', 'false')
    await cc.click()
    await expect(cc).toHaveAttribute('aria-pressed', 'true')
    expect(await video(page).evaluate((v: HTMLVideoElement) => v.textTracks[0]?.mode)).toBe('showing')
    await page.reload()
    await page.getByRole('radio', { name: /^Film/ }).click()
    await expect(page.getByRole('button', { name: 'CC' })).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('lesson page', () => {
  test('the film card expands in place and hands over to the Stage', async ({ page }) => {
    await page.goto('/learn/sliding-window')
    await page.getByRole('button', { name: /^Watch the 1-min film/ }).click()
    const player = page.locator('[data-lesson-film] [data-film-player]')
    await expect(player).toBeVisible()
    await expect.poll(() => player.locator('[data-film-time]').getAttribute('data-film-time').then(Number), { timeout: 20_000 }).toBeGreaterThan(0.5)
    await player.getByRole('button', { name: 'Pause', exact: true }).click()
    await seekTo(page, 22.5, player)
    const step = player.getByRole('button', { name: /^Step through from here/ })
    await expect(step).toBeVisible()
    const frame = Number(await step.getAttribute('data-step-frame'))
    await step.click()
    const watch = page.locator('#watch')
    await expect(watch.getByText(`Step ${frame + 1} of ${FRAMES.length}`, { exact: true })).toBeVisible()
  })

  test('hotspot popover opens, walks with arrows and closes on Escape with focus back on the marker', async ({ page }) => {
    await page.goto('/learn/sliding-window')
    const marker = page.locator('[data-hotspot="0"]')
    await marker.scrollIntoViewIfNeeded()
    await expect(marker).toHaveAccessibleName(/^the window, detail 1 of 3/)
    await marker.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-modal', 'false')
    await expect(dialog.getByRole('heading', { name: 'The window' })).toBeVisible()
    await expect(dialog.getByText('1 of 3')).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Watch this in the film' })).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(dialog.getByText('2 of 3')).toBeVisible()
    await page.keyboard.press('ArrowLeft')
    await expect(dialog.getByText('1 of 3')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-hotspot'))).toBe('0')
  })

  test('"Step through it" in a hotspot opens the Stage at that frame', async ({ page }) => {
    await page.goto('/learn/sliding-window')
    await page.locator('[data-hotspot="1"]').click()
    await page.getByRole('dialog').getByRole('button', { name: 'Step through it' }).click()
    // Fixture: "add on the right" -> track fixed, frame 5.
    await expect(page.locator('#watch').getByText(`Step 6 of ${FRAMES.length}`, { exact: true })).toBeVisible()
  })
})

test.describe('a missing film shows nothing', () => {
  test('no Film tab, card, film link or JSON-LD', async ({ page }) => {
    await page.goto('/visualize/arrays/access')
    await expect(page.getByRole('radio', { name: 'Watch it run' })).toBeVisible()
    await expect(page.getByRole('radio', { name: /^Film/ })).toHaveCount(0)
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Watch this part in the film' })).toHaveCount(0)

    await page.goto('/learn/arrays')
    await expect(page.locator('[data-lesson-film]')).toHaveCount(0)
    await expect(page.getByText(/coming soon/i)).toHaveCount(0)
    // The picture still explores: callout text and a Stage link, no film link.
    await page.locator('[data-hotspot="0"]').click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Step through it' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Watch this in the film' })).toHaveCount(0)
  })
})

test.describe('motion preferences', () => {
  test('gallery loop plays on hover with motion allowed', async ({ page }) => {
    await page.goto('/visualize')
    const card = page.locator(`a[href="${ALGO}"]`)
    await expect(card.locator('[data-film-duration]')).toHaveText(/0:36/)
    await card.scrollIntoViewIfNeeded()
    await card.hover()
    await expect(card.locator('[data-gallery-loop] video')).toHaveCount(1)
  })

  test('reduced motion: no gallery loops and no marker pulse', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/visualize')
    const card = page.locator(`a[href="${ALGO}"]`)
    await card.scrollIntoViewIfNeeded()
    await card.hover()
    await page.waitForTimeout(800)
    await expect(page.locator('[data-gallery-loop]')).toHaveCount(0)
    await expect(page.locator('video')).toHaveCount(0)

    await page.goto('/learn/sliding-window')
    const marker = page.locator('[data-hotspot="0"]')
    await marker.scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    const pulse = await marker.locator('span').evaluate((el) => getComputedStyle(el, '::after').animationName)
    expect(pulse).toBe('none')
    await context.close()
  })

  test('the marker pulse runs once with motion allowed', async ({ page }) => {
    await page.goto('/learn/sliding-window')
    const marker = page.locator('[data-hotspot="0"]')
    await marker.scrollIntoViewIfNeeded()
    await expect.poll(() => marker.locator('span').evaluate((el) => getComputedStyle(el, '::after').animationName)).not.toBe('none')
    expect(await marker.locator('span').evaluate((el) => getComputedStyle(el, '::after').animationIterationCount)).toBe('1')
  })
})

test.describe('accessibility (axe)', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`Film tab, lesson page and /visualize have no violations (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('dsakarle-theme', t), theme)
      await openFilmTab(page)
      // Show the paused state too (step-through button over the film).
      await seekTo(page, 5)
      await page.getByRole('button', { name: 'Transcript' }).first().click()
      await expect(page.getByRole('region', { name: 'Transcript' })).toBeVisible()
      let results = await new AxeBuilder({ page }).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])

      await page.goto('/learn/sliding-window')
      await page.getByRole('button', { name: /^Watch the 1-min film/ }).click()
      await expect(page.locator('[data-lesson-film] [data-film-player]')).toBeVisible()
      await page.locator('[data-hotspot="0"]').click()
      await expect(page.getByRole('dialog')).toBeVisible()
      results = await new AxeBuilder({ page }).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])

      await page.goto('/visualize')
      results = await new AxeBuilder({ page }).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  }
})
