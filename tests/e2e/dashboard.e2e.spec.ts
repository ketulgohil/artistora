import { test, expect as baseExpect, type Page } from '@playwright/test'
import {
  cleanupTestArtistData,
  dashboardTestArtist,
  seedTestArtist,
  type DashboardTestFixture,
} from '../helpers/seedDashboardArtist'

const SERVER_URL = 'http://localhost:3000'
const expect = baseExpect.configure({ timeout: 15_000 })

function displayNameInput(page: Page) {
  return page.locator('label:has-text("Display Name") + input')
}

test.describe.configure({ timeout: 120_000 })

async function loginAsArtist(page: Page) {
  await page.goto(`${SERVER_URL}/login`)
  await page.locator('input[type="email"]').fill(dashboardTestArtist.email)
  await page.locator('input[type="password"]').fill(dashboardTestArtist.password)
  await page.getByRole('button', { name: 'Log In', exact: true }).click()
  await expect(page).toHaveURL(`${SERVER_URL}/dashboard`)
}

test.describe('Artist Dashboard', () => {
  let fixture: DashboardTestFixture

  test.beforeAll(async () => {
    fixture = await seedTestArtist()
  })

  test.afterAll(async () => {
    if (fixture?.payload) {
      await cleanupTestArtistData(fixture.payload)
    }
  })

  test('redirects unauthenticated visitors to login', async ({ page }) => {
    await page.goto(`${SERVER_URL}/dashboard`)

    await expect(page).toHaveURL(`${SERVER_URL}/login?from=%2Fdashboard`)
    await expect(page.getByRole('heading', { name: 'Log In' })).toBeVisible()
  })

  test('artist can use all dashboard tabs and persists profile changes', async ({ page }) => {
    await loginAsArtist(page)

    await expect(
      page.getByRole('heading', { name: `Welcome, ${dashboardTestArtist.userName}` }),
    ).toBeVisible()
    await expect(displayNameInput(page)).toHaveValue(dashboardTestArtist.displayName)

    // KPI cards render the initial counts fetched for bookings and leads.
    await expect(page.getByText('Pending Requests', { exact: true })).toBeVisible()
    await expect(page.getByText('New Leads', { exact: true })).toBeVisible()

    // Edit an unsaved profile field, then switch tabs to verify local state persists.
    await displayNameInput(page).fill('E2E Edited Artist Studio')

    const leadsResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/dashboard/leads') && response.request().method() === 'GET',
    )
    await page.getByRole('button', { name: 'Leads & Quotes' }).click()
    await leadsResponse
    await expect(page.getByText(`Lead #${fixture.leadId}`)).toBeVisible()
    await expect(page.getByText('E2E dashboard lead notes')).toBeVisible()

    const bookingsResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/dashboard/bookings') && response.request().method() === 'GET',
    )
    await page.getByRole('button', { name: /Bookings/ }).click()
    await bookingsResponse
    await expect(page.getByRole('button', { name: /Pending Requests/ })).toBeVisible()
    await expect(page.getByText('No bookings in this category.')).toBeVisible()
    await page.getByRole('button', { name: /All Bookings/ }).click()
    await expect(page.getByText('No bookings in this category.')).toBeVisible()

    const availabilityResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/dashboard/availability') &&
        response.request().method() === 'GET',
    )
    await page.getByRole('button', { name: 'Calendar' }).click()
    await availabilityResponse
    await expect(page.getByText('Your Blocked Dates (0)')).toBeVisible()

    await page.locator('input[type="date"]').fill(fixture.blockDate)
    await page.getByPlaceholder('e.g. Personal leave, Out of city').fill('E2E unavailable')

    const blockResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/dashboard/availability') &&
        response.request().method() === 'POST',
    )
    await page.getByRole('button', { name: 'Block Date' }).click()
    expect((await blockResponse).status()).toBe(200)
    await expect(page.getByText('Your Blocked Dates (1)')).toBeVisible()
    await expect(page.getByText('(E2E unavailable)')).toBeVisible()

    const unblockResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/dashboard/availability') &&
        response.request().method() === 'DELETE',
    )
    await page.getByRole('button', { name: 'Unblock' }).click()
    expect((await unblockResponse).status()).toBe(200)
    await expect(page.getByText('Your Blocked Dates (0)')).toBeVisible()

    const analyticsResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/dashboard/analytics') &&
        response.request().method() === 'GET',
    )
    await page.getByRole('button', { name: 'Analytics' }).click()
    await analyticsResponse
    await expect(page.getByText('Total Earnings')).toBeVisible()
    await expect(page.getByText('Quote Performance')).toBeVisible()

    // Return to Profile: the unsaved edit must still be present.
    await page.getByRole('button', { name: 'Profile', exact: true }).click()
    await expect(displayNameInput(page)).toHaveValue('E2E Edited Artist Studio')

    // Save the profile and verify the change survives a reload.
    const saveResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/dashboard/profile') &&
        response.request().method() === 'PATCH',
    )
    await page.getByRole('button', { name: 'Save Profile' }).click()
    expect((await saveResponse).status()).toBe(200)
    await expect(page.getByText('Saved!')).toBeVisible()

    await page.reload()
    await expect(displayNameInput(page)).toHaveValue('E2E Edited Artist Studio')

    // Log out and confirm the dashboard is protected again.
    const logoutResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/api/auth/logout') && response.request().method() === 'POST',
    )
    await page.locator('button:visible', { hasText: 'Log Out' }).click()
    expect((await logoutResponse).status()).toBe(200)
    await expect(page).toHaveURL(`${SERVER_URL}/`)

    await page.goto(`${SERVER_URL}/dashboard`)
    await expect(page).toHaveURL(`${SERVER_URL}/login?from=%2Fdashboard`)
  })
})
