import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch().catch(() => chromium.launch({channel: "msedge"}));
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport: {width, height: 900}});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      if (!request.url().startsWith("file:")) errors.push(request.url());
    });
    for (const file of ["index.html", "dist/index.html"]) {
      await page.goto(new URL(file, import.meta.url).href);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.textContent("h1"), "달온결치과의원");
      assert.equal(await page.locator("input, form, #root").count(), 0);
      assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
      assert(await page.evaluate(() => [...document.images].every(img => img.naturalWidth)));
      const folds = page.locator("details.dt-fold");
      assert(await folds.count() > 1);
      await folds.evaluateAll(items => items.forEach(item => { item.open = false; }));
      await folds.first().locator("summary").click();
      const states = () => folds.evaluateAll(items => items.map(item => item.open));
      const before = await states();
      assert(before[0] && before.includes(false));
      await page.evaluate(() => dispatchEvent(new Event("beforeprint")));
      assert((await states()).every(Boolean));
      await page.evaluate(() => dispatchEvent(new Event("afterprint")));
      assert.deepEqual(await states(), before);
      assert.deepEqual(errors, []);
      console.log(file, width, "OK");
    }
    await page.close();
  }
} finally {
  await browser.close();
}
