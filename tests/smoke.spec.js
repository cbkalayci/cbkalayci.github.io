const { test, expect } = require("@playwright/test");

const pages = [
  "/",
  "/cv/",
  "/research/",
  "/publications/",
  "/teaching/",
  "/projects/",
  "/experience/",
  "/service/"
];

test("contact links are visible on every page", async ({ page }) => {
  for (const route of pages) {
    await page.goto(route);
    await expect(page.locator(".contact-list a[href='mailto:cbkalayci@pau.edu.tr']")).toBeVisible();
    await expect(page.locator(".contact-list a[href='https://www.pau.edu.tr/endustri/']")).toBeVisible();
    await expect(page.locator(".contact-list a[href='https://www.pau.edu.tr/']")).toBeVisible();
    await expect(page.locator(".contact-list a[href='https://www.linkedin.com/in/cbkalayci']")).toBeVisible();
  }
});

test("language toggle persists while navigating", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "TR" }).click();
  await expect(page.locator(".top-nav a[href='/']")).toHaveText("Ana Sayfa");

  await page.locator(".top-nav a[href='/cv/']").click();
  await expect(page.locator("h1")).toHaveText("Özgeçmiş");
  await expect(page.locator(".subtitle")).toHaveText("Kapsamlı akademik profil");
});

test("publications search and year filters work", async ({ page }) => {
  await page.goto("/publications/");

  const allItems = page.locator(".pub-list > li");
  expect(await allItems.count()).toBeGreaterThan(20);

  await page.fill("#pub-search", "set covering");
  await expect(page.locator(".pub-list > li:visible")).toHaveCount(1);
  await expect(page.locator(".pub-list > li:visible")).toContainText("CMSA based on set covering models for packing and routing problems");

  await page.fill("#pub-search", "");
  await page.selectOption("#pub-year-filter", "2026");
  await expect(page.locator(".pub-list > li:visible")).toHaveCount(1);
  await expect(page.locator(".pub-list > li:visible")).toContainText("Soft Computing");
});

test("CV sub-pages share the CV section navigation", async ({ page }) => {
  for (const route of ["/cv/", "/experience/", "/service/"]) {
    await page.goto(route);
    await expect(page.locator(".top-nav a.is-active")).toHaveAttribute("href", "/cv/");
    await expect(page.locator(".subnav a.is-active")).toHaveAttribute("href", route);
  }
});

test("home page lists recent publications", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".home-pubs > li")).toHaveCount(4);
  await expect(page.locator("h1")).toHaveText("Can B. Kalayci, Ph.D.");
});

test("projects page is in the main menu", async ({ page }) => {
  await page.goto("/");
  await page.locator(".top-nav a[href='/projects/']").click();
  await expect(page.locator(".top-nav a.is-active")).toHaveAttribute("href", "/projects/");
  await expect(page.locator(".subnav")).toHaveCount(0);
});

test("the archive finds accented names and DOIs, then clears filters", async ({ page }) => {
  await page.goto("/publications/");
  const results = page.locator(".pub-list > li:visible");
  const total = await results.count();
  for (const query of ["KALAYCI", "Kalaycı", "Kalayci"]) {
    await page.fill("#pub-search", query);
    await expect(results).toHaveCount(total);
  }
  await page.fill("#pub-search", "yilmaz");
  await page.selectOption("#pub-year-filter", "2023");
  await expect(results).toContainText(["A review on the electric vehicle routing problems"]);
  await page.fill("#pub-search", "https://doi.org/10.5505/pajes.2023.50280");
  await expect(results).toHaveCount(1);
  await expect(results).toContainText("heterogeneous fleet");
  await page.selectOption("#pub-year-filter", "2025");
  await page.getByRole("button", { name: "TR" }).click();
  await expect(page.locator("#no-results")).toContainText("Sonuç bulunamadı");
  await page.getByRole("button", { name: "Filtreleri temizle" }).click();
  await expect(results).toHaveCount(total);
  await expect(page.locator("#no-results")).toBeHidden();
  await expect(page.locator("#pub-count")).toHaveText(`${total} yayın`);
  await expect(page.locator("#pub-search")).toBeFocused();
});

test("BibTeX downloads include the title, year and journal", async ({ page }) => {
  await page.goto("/publications/");
  await page.fill("#pub-search", "10.5505/pajes.2023.49769");
  const pending = page.waitForEvent("download");
  await page.locator(".bib:visible").click();
  const download = await pending;
  expect(download.suggestedFilename()).toMatch(/\.bib$/);
  const text = await require("node:fs/promises").readFile(await download.path(), "utf8");
  expect(text).toContain("A review on the electric vehicle routing problems");
  expect(text).toContain("year = {2023}");
  expect(text).toContain("journal = {Pamukkale University Journal of Engineering Sciences}");
  expect(text).toContain("Kalaycı, Can Berk and Yılmaz, Yusuf");
  await page.fill("#pub-search", "");
  const records = await page.locator(".bib").evaluateAll(links =>
    links.map(a => decodeURIComponent(a.href.split(",")[1])));
  expect(records.length).toBe(await page.locator(".pub-list > li").count());
  for (const entry of records) {
    expect(entry).toMatch(/\byear\s*=\s*\{\d{4}\}/);
    expect(entry).toMatch(/\b(journal|booktitle)\s*=/);
  }
});

test("mobile navigation works by keyboard and touch-sized buttons", async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("/");
  const menu = page.locator(".menu-toggle");
  await expect(page.locator(".top-nav")).toBeHidden();
  await menu.press("Enter");
  await expect(page.locator(".top-nav a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", {name: "TR"}).click();
  await menu.click();
  await page.locator(".top-nav a[href='/publications/']").click();
  await expect(page.locator("h1")).toHaveText("Yayınlar");
  await expect(page.locator(".top-nav")).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("lang","tr");
});

test("the static archive and links remain available without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({javaScriptEnabled: false, baseURL});
  const page = await context.newPage();
  await page.goto("/");
  const link = page.locator(".more");
  const count = await link.textContent();
  await link.click();
  const total = await page.locator(".pub-list > li").count();
  await expect(page.locator("#pub-count")).toHaveText(`${total} publications`);
  expect(count).toContain(`(${total})`);
  await expect(page.locator(".bib")).toHaveCount(total);
  await expect(page.locator(".pub-tools")).toBeHidden();
  await context.close();
});
