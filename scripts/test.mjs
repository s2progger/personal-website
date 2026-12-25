import assert from "node:assert/strict";
import { origin, withPage } from "./browser.mjs";

async function accessible(page) {
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run({
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    });
    return result.violations.map((v) => ({ rule: v.id, elements: v.nodes.map((node) => node.target) }));
  });
  assert.deepEqual(violations, []);
}

async function checkWidth(page) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "Overflow at " + width,
    );
  }
}

await withPage({ reducedMotion: "reduce" }, async (page) => {
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => {
    if (!r.ok()) errors.push(r.url());
  });
  await page.goto(origin);
  await page.locator("canvas[data-ready]").waitFor();
  await checkWidth(page);
  await accessible(page);
  assert(await page.getByRole("button", { name: "Play terrain animation" }).isVisible());
  const initial = await page.locator("canvas").screenshot();
  await page.locator("#shuffle").click();
  await page.locator("#shuffle[aria-busy]").waitFor({ state: "detached" });
  assert(!initial.equals(await page.locator("canvas").screenshot()), "Terrain failed to change");
  await page.locator("#motion").click();
  await page.getByRole("button", { name: "Pause terrain animation" }).click();
  await page.getByRole("link", { name: "View work" }).click();
  assert.equal(new URL(page.url()).hash, "#work");
  await page.locator("#work summary").press("Enter");
  assert(await page.locator("#work details[open]").isVisible());
  assert(await page.locator("#projects figure").first().isHidden());
  await page.locator("#projects summary").press("Enter");
  assert(await page.locator("#projects[open]").isVisible());
  assert.equal(await page.locator("#projects figure").count(), 2);
  for (const group of await page.locator("#projects figure").all()) {
    for (const button of await group.getByRole("button").all()) {
      await button.click();
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      await group.locator("img:visible").evaluate((img) => img.decode());
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: "Back to top" }).click();
  await page.locator("#menu").click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#menu").getAttribute("aria-expanded"), "false");
  await page.locator("#menu").click();
  await page.getByRole("navigation", { name: "Main" }).getByText("Résumé").click();
  await page.waitForURL(origin + "/resume");
  await accessible(page);
  const download = page.waitForEvent("download");
  await page.getByText("Download PDF").click();
  assert.equal((await download).suggestedFilename(), "Simon-Twogood.pdf");
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.print = "requested";
    };
  });
  await page.getByText("Print", { exact: true }).click();
  assert.equal(await page.getAttribute("body", "data-print"), "requested");
  await checkWidth(page);
  assert.deepEqual(errors, []);
});

await withPage({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } }, async (page) => {
  await page.goto(origin);
  assert(
    (await page.locator("canvas").evaluate((canvas) => getComputedStyle(canvas).backgroundImage)).includes(
      "terrain.webp",
    ),
  );
  assert(await page.getByText("Résumé", { exact: true }).isVisible());
  assert(await page.locator("#motion").isHidden());
});
console.log(
  "Navigation, motion controls, previews, résumé actions, responsive layout, fallback and axe checks passed.",
);
