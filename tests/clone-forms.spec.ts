import { expect, test, type Page } from '@playwright/test'

async function fillJoin(page: Page, level: string, donation: string) {
  await page.goto('/join/')
  await page.selectOption('#field_2p8so', level)
  await page.locator('#field_kze2u').pressSequentially(donation)
  await page.locator('#field_kze2u').blur()
  await page.fill('#field_bqxm2', 'Test')
  await page.fill('#field_olbwm', 'Person')
  await page.fill('#field_vwfe6', 'test@example.com')
  await page.fill('#field_conf_vwfe6', 'test@example.com')
  await page.fill('#field_dytvs', '520-555-0100')
}

const submitJoin = (page: Page) => page.locator('#form_join button[type="submit"]').click()

test('Join opens the PayPal page for a paying member and keeps the application', async ({
  page,
  context,
}) => {
  await context.route('https://www.paypal.com/**', (route) => route.fulfill({ body: 'PayPal' }))
  await fillJoin(page, 'Contributing ($30.00)', '7.50')
  const popup = page.waitForEvent('popup')
  await submitJoin(page)
  const payPal = await popup
  await payPal.waitForURL('https://www.paypal.com/**')
  const pay = new URL(payPal.url())
  expect(pay.searchParams.get('cmd')).toBe('_donations')
  expect(pay.searchParams.get('business')).toBe('membership@browncanyonranch.org')
  expect(pay.searchParams.get('item_name')).toBe('Brown Canyon Membership')
  expect(pay.searchParams.get('amount')).toBe('37.50')
  const next = page.locator('.ffc-mail-note')
  await expect(next).toContainText('Two steps left')
  await expect(next).toContainText('secretary@browncanyonranch.org')
  await expect(next.getByRole('link', { name: 'Pay $37.50 on PayPal' })).toHaveAttribute(
    'href',
    payPal.url()
  )
})

test('Join asks a student member for no payment', async ({ page }) => {
  await fillJoin(page, 'Student (FREE)', '')
  await submitJoin(page)
  const next = page.locator('.ffc-mail-note')
  await expect(next).toContainText('nothing to pay')
  await expect(next).not.toContainText('PayPal')
})

test('Join rejects a donation that is not an amount', async ({ page }) => {
  await fillJoin(page, 'Individual ($10.00)', 'abc')
  await submitJoin(page)
  await expect(page.locator('.ffc-mail-note')).toContainText(
    'Please enter the donation as an amount'
  )
})

test('Contact checks its fields, then offers the finished message', async ({ page }) => {
  await page.goto('/contact/')
  const send = page.locator('.et_pb_contact_submit')
  await send.click()
  await expect(page.locator('.ffc-mail-note')).toContainText('fill in every required field')
  await page.fill('#et_pb_contact_name_0', 'Test Person')
  await page.fill('#et_pb_contact_email_0', 'test@example.com')
  await page.fill('#et_pb_contact_message_0', 'Is the ranch open on Sunday?')
  await send.click()
  await expect(page.locator('.ffc-mail-note')).toContainText('One step left')
  await expect(page.locator('.ffc-mail-note')).toContainText('info@browncanyonranch.org')
  await expect(page.getByRole('button', { name: 'Copy the message' })).toBeVisible()
})

test('The printable application opens from Join and Visitor Info', async ({ page }) => {
  for (const [from, name] of [
    ['/join/', 'download and print the application'],
    ['/visitors/', 'Brown Canyon Ranch Membership Renewal'],
  ]) {
    await page.goto(from)
    await page.getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { name: 'Membership level' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Print this application' })).toBeVisible()
    await expect(page.locator('address')).toContainText('P.O. Box 996')
  }
})

test('Visitor Info has no links to sites that are gone or changed hands', async ({ page }) => {
  await page.goto('/visitors/')
  await expect(page.locator('a[href*="theadventurerr.com"]')).toHaveCount(0)
  await expect(page.locator('a[href*="kentuckycamp.org/Links/"]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Local Hikes: Kentucky Camp' })).toHaveAttribute(
    'href',
    'https://www.arizonahighways.com/kentucky-camp'
  )
})
