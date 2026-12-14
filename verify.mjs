import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";

const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "msedge" }));
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
try {
  const base = server.resolvedUrls.local[0];
  for (const [mode, kind, width] of [
    ["덴트웹 자료 분석", "operational", 390],
    ["실행업무 현황", "agency", 1366],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (!r.url().startsWith(base) && !r.url().startsWith("data:"))
        errors.push(r.url());
    });
    try {
      await page.goto(base);
      await page.getByText("데모 로그인").click();
      await page.getByText(mode, { exact: true }).first().click();
      await page.locator("select").first().selectOption({ index: 1 });
      if (kind === "agency")
        await page.locator("input[type=month]").first().fill("2026-05");
      await page.getByText(/드라이브에서 리포트 생성/).click();
      await page.waitForURL("**/#report");
      await page
        .getByText(/달온결치과/)
        .first()
        .waitFor();
      assert.equal(
        await page.evaluate(
          () => JSON.parse(sessionStorage.getItem("folio:report")).kind,
        ),
        kind,
      );
      const downloaded = page.waitForEvent("download");
      await page.getByText("HTML로 저장", { exact: true }).first().click();
      const download = await downloaded;
      const buffer = await (
        await import("node:fs/promises")
      ).readFile(await download.path());
      assert.ok(buffer.includes("__folio_data__"));
      await page.getByText(/새 분석/).click();
      await page
        .locator('input[accept*="html"]')
        .setInputFiles({ name: "sample.html", mimeType: "text/html", buffer });
      await page.waitForURL("**/#report");
      await page
        .getByText(/달온결치과/)
        .first()
        .waitFor();
      await page.reload();
      await page
        .getByText(/달온결치과/)
        .first()
        .waitFor();
      await page.getByText("데모 종료").click();
      await page.getByText("데모 로그인").waitFor();
      assert.equal(await page.evaluate(() => sessionStorage.length), 0);
      assert.deepEqual(errors, []);
      console.log(kind, width, "OK");
    } catch (e) {
      console.error(errors, (await page.innerText("body")).slice(0, 450));
      throw e;
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
