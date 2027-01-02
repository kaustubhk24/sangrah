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
  { path: '/deities', heading: 'देवानुसार वाचा', level: 1 },
  { path: '/deity-image-credits', heading: 'प्रतिमा स्रोत आणि परवाना', level: 1 },
];

function createPdf(pageCount) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${Array.from(
      { length: pageCount },
      (_, index) => `${3 + index * 2} 0 R`,
    ).join(' ')}] /Count ${pageCount} >>`,
  ];

  for (let index = 0; index < pageCount; index += 1) {
    const pageObjectId = 3 + index * 2;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << >> /Contents ${pageObjectId + 1} 0 R >>`,
      '<< /Length 0 >>\nstream\n\nendstream',
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return pdf;
}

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

test('deity browser groups matching documents by category', async ({ page }) => {
  await page.goto('/deities');
  await page.getByRole('button', { name: /श्रीराम/ }).click();

  const pothiGroup = page.getByRole('heading', { name: 'पोथी' });
  await expect(pothiGroup).toBeVisible();
  await expect(page.getByRole('link', { name: 'बालकाण्डः' })).toHaveAttribute(
    'href',
    '/nama-ramayan-balakand',
  );
});

test('selecting a deity scrolls its results into view on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/deities');

  const anantImage = page.getByRole('button', { name: /अनंत/ }).locator('img');
  await expect(anantImage).toHaveAttribute('src', '/img/deity/portraits/vishnu.jpg');
  await expect.poll(() => anantImage.evaluate((image) => (
    image.complete && image.naturalWidth > 0
  ))).toBe(true);

  await page.getByRole('button', { name: /श्रीराम/ }).click();

  const resultsHeading = page.getByRole('heading', { name: 'श्रीराम', level: 2 });
  await expect(resultsHeading).toBeVisible();
  await expect.poll(() => resultsHeading.evaluate((heading) => (
    heading.getBoundingClientRect().top
  ))).toBeGreaterThanOrEqual(0);
  await expect.poll(() => resultsHeading.evaluate((heading) => (
    heading.getBoundingClientRect().top
  ))).toBeLessThan(200);
});

test('deity cards show portraits without boxes and keep the existing column counts', async ({ page }) => {
  await page.goto('/deities');
  const grid = page.locator('section[aria-label="देवता निवडा"]');

  await expect(grid.getByRole('button')).toHaveCount(23);
  await expect(grid.locator('img')).toHaveCount(23);
  await expect.poll(() => grid.locator('img').evaluateAll((images) => (
    images.every((image) => image.complete && image.naturalWidth > 0)
  ))).toBe(true);

  for (const viewport of [
    { width: 390, columns: 2 },
    { width: 700, columns: 4 },
    { width: 1024, columns: 6 },
  ]) {
    await page.setViewportSize({ width: viewport.width, height: 844 });
    await expect.poll(() => grid.evaluate((element) => (
      getComputedStyle(element).gridTemplateColumns.split(' ').length
    ))).toBe(viewport.columns);
  }

  const card = grid.getByRole('button').first();
  const image = card.locator('img');
  await expect.poll(() => image.evaluate((element) => (
    Number.parseFloat(getComputedStyle(element).width)
  ))).toBeGreaterThanOrEqual(100);
  await expect.poll(() => card.evaluate((element) => (
    getComputedStyle(element).borderTopWidth
  ))).toBe('0px');
  await expect.poll(() => card.evaluate((element) => (
    getComputedStyle(element).backgroundColor
  ))).toBe('rgba(0, 0, 0, 0)');
  const imageBounds = await image.boundingBox();
  const nameBounds = await card.locator('span').nth(1).boundingBox();
  expect(nameBounds.y).toBeGreaterThan(imageBounds.y + imageBounds.height - 1);
});

test('homepage opens the deity browser from its compact category card', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main').getByRole('link', { name: 'देवानुसार वाचा' }))
    .toHaveAttribute('href', '/deities');
});

async function expectNotificationPanelToFollowTheme(panel) {
  const colors = await panel.evaluate((element) => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--ifm-background-surface-color)';
    probe.style.color = 'var(--ifm-font-color-base)';
    document.body.appendChild(probe);
    const themeStyles = getComputedStyle(probe);
    const panelStyles = getComputedStyle(element);
    const result = {
      background: panelStyles.backgroundColor,
      themeBackground: themeStyles.backgroundColor,
      color: panelStyles.color,
      themeText: themeStyles.color,
    };
    probe.remove();
    return result;
  });

  expect(colors.background).toBe(colors.themeBackground);
  expect(colors.color).toBe(colors.themeText);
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
  await expect(panel).toBeVisible();
  const desktopPanelBounds = await panel.boundingBox();
  expect(desktopPanelBounds.x).toBeGreaterThanOrEqual(0);
  const desktopViewportWidth = await page.evaluate(() => window.innerWidth);
  expect(desktopPanelBounds.x + desktopPanelBounds.width).toBeLessThanOrEqual(desktopViewportWidth);
  const panelBackground = await panel.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(panelBackground).not.toBe('rgba(0, 0, 0, 0)');
  await expectNotificationPanelToFollowTheme(panel);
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

test('festival banner shows the countdown', async ({ page }) => {
  const firstNotification = festivalBannerDates[0];
  const showFrom = new Date(`${firstNotification.showFromDate}T12:00:00+05:30`);

  await page.clock.install({ time: showFrom });
  await page.goto('/category/शास्त्रार्थ');
  const banner = page.getByRole('region', { name: 'आगामी उत्सव सूचना' });

  await expect(banner.getByRole('status')).toHaveText('२ दिवसांत');
  await page.clock.setFixedTime(new Date(showFrom.getTime() + 86400000));
  await page.reload();
  await expect(banner.getByRole('status')).toHaveText('१ दिवसात');
  await page.clock.setFixedTime(new Date(showFrom.getTime() + 2 * 86400000));
  await page.reload();
  await expect(banner.getByRole('status')).toHaveText('आज');
});

test('dismissing a festival banner two days early keeps it hidden through the event', async ({ page }) => {
  const firstNotification = festivalBannerDates[0];
  const showFrom = new Date(`${firstNotification.showFromDate}T12:00:00+05:30`);

  await page.clock.install({ time: showFrom });
  await page.goto('/category/शास्त्रार्थ');
  const banner = page.getByRole('region', { name: 'आगामी उत्सव सूचना' });
  await expect(banner.getByRole('status')).toHaveText('२ दिवसांत');

  await page.getByRole('button', { name: 'उत्सव सूचना बंद करा' }).click();
  await expect(banner).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('festival-banner-dismissals') || '[]')
  ))).toContain(firstNotification.key);

  for (const daysAfterShowFrom of [1, 2]) {
    await page.clock.setFixedTime(new Date(showFrom.getTime() + daysAfterShowFrom * 86400000));
    await page.reload();
    await expect(banner).toHaveCount(0);
  }
});

test('notification panel has an opaque background and fits on mobile', async ({ page }) => {
  const firstNotification = festivalBannerDates[0];
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({
    time: new Date(`${firstNotification.showFromDate}T12:00:00+05:30`),
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'रंगरूप बदला' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('button[aria-controls="festival-notifications"]').click();

  const panel = page.getByRole('dialog', { name: 'सूचना' });
  await expect(panel).toBeVisible();
  const bounds = await panel.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  const background = await panel.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).not.toBe('rgba(0, 0, 0, 0)');
  await expectNotificationPanelToFollowTheme(panel);
});

test('PDF is cached only on request and can be removed', async ({ page }) => {
  await page.route(
    'https://cdn2.justinclicks.com/Public%20CDN/public_books/geeta/Geeta.pdf',
    (route) => route.fulfill({
      status: 200,
      contentType: 'application/pdf',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: createPdf(2),
    }),
  );

  await page.goto('/bhagvatgeeta');
  await expect(page.getByRole('region', { name: 'PDF पान नियंत्रण' })).toBeVisible();
  await expect(page.getByText('पान 1 / 2')).toBeVisible();
  await page.getByRole('button', { name: 'पुढील पान' }).click();
  await expect(page.getByText('पान 2 / 2')).toBeVisible();
  await expect(page.getByRole('button', { name: 'पुढील पान' })).toBeDisabled();
  await page.getByRole('button', { name: 'मागील पान' }).click();
  await expect(page.getByText('पान 1 / 2')).toBeVisible();
  const hasCachedPdf = () => page.evaluate(async () => (
    Boolean(await caches.match(new URL(
      '/__sangrah_offline_pdfs/bhagvadgita.pdf',
      window.location.origin,
    ).toString()))
  ));
  await expect.poll(hasCachedPdf).toBe(false);

  await page.getByRole('button', { name: 'ऑफलाइन वाचनासाठी जतन करा' }).click();
  await expect(page.getByRole('button', { name: 'ऑफलाइन संग्रहातून काढा' })).toBeVisible();
  await expect.poll(hasCachedPdf).toBe(true);

  await page.getByRole('button', { name: 'ऑफलाइन संग्रहातून काढा' }).click();
  await expect.poll(hasCachedPdf).toBe(false);
  await expect(page.getByRole('button', { name: 'ऑफलाइन वाचनासाठी जतन करा' })).toBeVisible();
});
