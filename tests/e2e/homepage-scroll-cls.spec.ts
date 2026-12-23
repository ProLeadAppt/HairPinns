import { expect, test } from '@playwright/test';

const viewports = [
  { name: '320', width: 320, height: 720 },
  { name: '390', width: 390, height: 844 },
  { name: '1440', width: 1440, height: 1000 },
];

for (const viewport of viewports) {
  test(`homepage scroll CLS stays under 0.10 at ${viewport.name}px`, async ({ page }) => {
    test.setTimeout(75_000);
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    await page.addInitScript(() => {
      (window as any).__cls = { firstLoad: 0, afterScroll: 0 };
      (window as any).__clsPhase = 'load';
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if ((entry as PerformanceEntry & { hadRecentInput?: boolean }).hadRecentInput) continue;
          if ((window as any).__clsPhase === 'load') (window as any).__cls.firstLoad += entry.value;
          else (window as any).__cls.afterScroll += entry.value;
        }
      });
      observer.observe({ type: 'layout-shift', buffered: true });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(400);

    const firstLoad = await page.evaluate(() => (window as any).__cls.firstLoad);
    expect(firstLoad).toBeLessThanOrEqual(0.023);

    await page.evaluate(() => {
      (window as any).__clsPhase = 'scroll';
    });

    const maxY = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= maxY + viewport.height; y += Math.round(viewport.height * 0.4)) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await page.waitForTimeout(180);
    }
    await page.waitForTimeout(1200);

    const result = await page.evaluate(() => ({
      afterScroll: (window as any).__cls.afterScroll as number,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      broken: [...document.images]
        .filter((img) => img.complete && img.naturalWidth === 0 && Boolean(img.getAttribute('src')))
        .map((img) => img.currentSrc || img.src),
    }));

    expect(result.afterScroll).toBeLessThan(0.1);
    expect(result.overflow).toBe(0);
    expect(result.broken).toEqual([]);
    await expect(page.getByRole('heading', { name: /popular picks from the shelf/i })).toBeVisible();
    await expect(page.getByRole('link', { name: '0416 037 663' }).first()).toBeVisible();
  });
}
