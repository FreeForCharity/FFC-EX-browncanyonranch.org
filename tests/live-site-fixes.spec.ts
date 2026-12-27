import { expect, test } from '@playwright/test'

test('News stays out of the menu while there are no posts', async ({ page }) => {
  await page.goto('/')
  const menu = page.locator('#top-menu')
  await expect(menu.getByRole('link', { name: 'Gallery' })).toHaveCount(1)
  await expect(menu.getByRole('link', { name: 'News' })).toHaveCount(0)
})

for (const path of ['/gallery/', '/programs/', '/visitors/']) {
  test(`every photo on ${path} has a description, not a file name`, async ({ page }) => {
    await page.goto(path)
    const alts = await page
      .locator('#main-content img')
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt') || ''))
    expect(alts.length).toBeGreaterThan(0)
    expect(alts.filter((alt) => alt.trim().length < 10 || /_orig|\.jpg/.test(alt))).toEqual([])
    await expect(page.locator('#main-content [title*="_orig"]')).toHaveCount(0)
  })
}

test('the San Pedro River link opens a secure page', async ({ page }) => {
  await page.goto('/')
  const link = page.getByRole('link', { name: 'Friends of the San Pedro River' })
  await expect(link).toHaveAttribute('href', /^https:/)
})

test('the home photo loads from the smaller file', async ({ page }) => {
  const hero = page.waitForResponse((res) => res.url().endsWith('/fbcr-hero.webp'))
  await page.goto('/')
  expect((await hero).status()).toBe(200)
})
