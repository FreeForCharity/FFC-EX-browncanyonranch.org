import { expect, test, type Page } from '@playwright/test'

type Consent = { analytics_storage: string; ad_storage: string; region?: string[] }

// Google's script is replaced with an empty one, so tests never count as visits.
async function open(page: Page, path = '/') {
  const loaded: string[] = []
  await page.route('https://www.googletagmanager.com/**', (route) => {
    loaded.push(route.request().url())
    return route.fulfill({ contentType: 'text/javascript', body: '' })
  })
  await page.goto(path)
  return loaded
}

const consents = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { dataLayer: ArrayLike<unknown>[] }).dataLayer
      .filter((entry) => entry[0] === 'consent')
      .map((entry) => [entry[1], entry[2]] as [string, unknown])
  ) as Promise<[string, Consent][]>

for (const path of ['/', '/gallery/', '/privacy-policy/']) {
  test(`${path} loads this site's Tag Manager once, after the consent defaults`, async ({
    page,
  }) => {
    const loaded = await open(page, path)
    expect(loaded).toEqual([expect.stringMatching(/gtm\.js\?id=GTM-[A-Z0-9]{6,9}$/)])
    const [regional, elsewhere] = await consents(page)
    expect(regional[1].analytics_storage).toBe('denied')
    expect(regional[1].region).toContain('GB')
    expect(regional[1].region).not.toContain('US')
    expect(elsewhere[1]).toMatchObject({ analytics_storage: 'granted', ad_storage: 'denied' })
  })
}

test('declining stops statistics and stays declined', async ({ page }) => {
  await open(page)
  await page.evaluate(() => (document.cookie = '_ga=test; path=/'))
  await page.locator('[data-ffc-consent="decline"]').click()
  await expect(page.locator('#ffc-cookie-notice')).toBeHidden()
  expect((await consents(page)).at(-1)).toMatchObject(['update', { analytics_storage: 'denied' }])
  expect(await page.evaluate(() => document.cookie)).not.toContain('_ga=')
  await page.reload()
  await expect(page.locator('#ffc-cookie-notice')).toBeHidden()
  expect((await consents(page)).at(-1)).toMatchObject(['update', { analytics_storage: 'denied' }])
})

test('Cookie settings reopens the notice, and accepting never allows advertising', async ({
  page,
}) => {
  await open(page)
  await page.locator('[data-ffc-consent="decline"]').click()
  await page.locator('#ffc-cookie-settings').click()
  await page.locator('[data-ffc-consent="accept"]').click()
  expect((await consents(page)).at(-1)).toMatchObject([
    'update',
    { analytics_storage: 'granted', ad_storage: 'denied' },
  ])
})
