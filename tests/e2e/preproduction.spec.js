const { test, expect } = require('@playwright/test');
const festivalBannerDates = require('../../src/data/festivalBannerDates.json');

const primaryRoutes = [
  { path: '/', heading: 'आजचे पंचांग', level: 2 },
  { path: '/search', level: 1 },
  { path: '/bookmarks', level: 1 },
  { path: '/history', level: 1 },
  { path: '/settings', level: 1 },
  { path: '/panchang', level: 1 },
  { path: '/updates', level: 1 },
  { path: '/mahalaya', level: 1 },
  { path: '/categories', level: 1 },
];

for (const route of primaryRoutes) {
  test(`production route ${route.path} renders`, async ({ page }) => {
    const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBeLessThan(400);
    const heading = route.heading
      ? page.getByRole('heading', { name: route.heading, level: route.level })
      : page.getByRole('heading', { level: route.level });
    await expect(heading.first()).toBeVisible();
  });
}

test('search results can be bookmarked and added to the daily path', async ({ page }) => {
  await page.goto('/search?q=ganpati');
  const resultLink = page.getByRole('link', { name: /गणप/i }).first();
  await expect(resultLink).toBeVisible();

  const result = resultLink.locator('xpath=ancestor::li[1]');
  const title = (await resultLink.innerText()).trim();
  const bookmarkButton = result.getByRole('button', { name: 'आवडीत जोडा' });
  const dailyPathButton = result.getByRole('button', { name: 'नित्यपाठात जोडा' });

  await bookmarkButton.click();
  await dailyPathButton.click();
  await expect(result.getByRole('button', { name: 'आवडीतून काढा' })).toHaveAttribute('aria-pressed', 'true');
  await expect(result.getByRole('button', { name: 'नित्यपाठातून काढा' })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/bookmarks');
  await expect(page.locator('body')).toContainText(title);
  await page.goto('/settings#nityapath');
  await expect(page.locator('#nityapath')).toContainText(title);
});

test('settings persist theme and font preferences', async ({ page }) => {
  await page.goto('/settings');
  await page.getByRole('button', { name: '🌙 गडद' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('site-theme'))).toBe('dark');

  await page.getByRole('button', { name: 'अक्षरांचा आकार मोठा करा' }).first().click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('site-font-size'))).toBe('large');
});

test('preset city persists without storing coordinates', async ({ page }) => {
  await page.goto('/panchang');
  const citySelect = page.getByLabel('शहर / स्थान');

  await citySelect.selectOption('mumbai');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('panchang-location'))))
    .toEqual({ locationMode: 'preset', selectedCity: 'mumbai' });

  await page.reload();
  await expect(citySelect).toHaveValue('mumbai');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('panchang-location'))))
    .toEqual({ locationMode: 'preset', selectedCity: 'mumbai' });
});

test('custom coordinates work in-session but are not persisted', async ({ page }) => {
  await page.goto('/panchang');
  const citySelect = page.getByLabel('शहर / स्थान');
  await expect(citySelect).toHaveValue('pune');

  await citySelect.selectOption('__custom__');
  await expect(citySelect).toHaveValue('__custom__');
  const coordinates = page.locator('input[type="number"]');
  await coordinates.nth(0).fill('40.7128');
  await coordinates.nth(1).fill('-74.0060');
  await expect(page.locator('body')).toContainText('40.7128, -74.0060');

  const stored = await page.evaluate(() => localStorage.getItem('panchang-location'));
  expect(stored).not.toContain('40.7128');
  expect(stored).not.toContain('-74.0060');

  await page.reload();
  await expect(citySelect).toHaveValue('pune');
});

test('legacy precise-location preferences are discarded on load', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('panchang-location', JSON.stringify({
      locationMode: 'geo',
      selectedCity: 'current',
      location: { lat: 37.7749, lon: -122.4194 },
    }));
  });
  await page.goto('/panchang');

  await expect(page.getByLabel('शहर / स्थान')).toHaveValue('pune');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('panchang-location'))))
    .toEqual({ locationMode: 'preset', selectedCity: 'pune' });
});

test('geolocation works in-session but is not persisted', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 37.7749, longitude: -122.4194 });
  await page.goto('/panchang');
  await page.getByRole('button', { name: 'सध्याचे स्थान वापरा' }).click();

  await expect(page.locator('body')).toContainText('37.7749, -122.4194');
  const stored = await page.evaluate(() => localStorage.getItem('panchang-location'));
  expect(stored).not.toContain('37.7749');
  expect(stored).not.toContain('-122.4194');

  await page.reload();
  await expect(page.getByLabel('शहर / स्थान')).toHaveValue('pune');
});

test('festival notifications are read from the bell and hidden from the homepage banner', async ({ page }) => {
  const firstNotification = festivalBannerDates[0];
  const notificationDate = firstNotification.showFromDate;
  const activeNotifications = festivalBannerDates
    .filter((notification) => (
      notification.showFromDate <= notificationDate
      && notification.endDate >= notificationDate
    ))
    .sort((left, right) => (
      left.startDate.localeCompare(right.startDate)
      || left.title.mr.localeCompare(right.title.mr, 'mr')
    ));
  expect(activeNotifications.length).toBeGreaterThan(0);

  await page.clock.install({ time: new Date(`${notificationDate}T12:00:00+05:30`) });
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'आगामी उत्सव सूचना' })).toHaveCount(0);

  const unreadCount = activeNotifications.length;
  const bellLabel = unreadCount > 0 ? `अपडेट्स, ${unreadCount} नवीन` : 'अपडेट्स';
  const bell = page.getByRole('button', { name: bellLabel });
  await bell.click();

  const panel = page.getByRole('dialog', { name: 'सूचना' });
  const firstLink = panel.getByRole('link', {
    name: `${activeNotifications[0].title.mr}, नवीन सूचना`,
  });
  await firstLink.click();

  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('festival-banner-dismissals') || '[]')
  ))).toContain(activeNotifications[0].key);
  const remainingLabel = unreadCount > 1
    ? `अपडेट्स, ${unreadCount - 1} नवीन`
    : 'अपडेट्स';
  await expect(page.getByRole('button', { name: remainingLabel })).toBeVisible();
});
