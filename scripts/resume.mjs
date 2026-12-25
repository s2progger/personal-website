import { readFile, writeFile, mkdir } from "node:fs/promises";
import { origin, withPage } from "./browser.mjs";
import { createHash } from "node:crypto";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import assert from "node:assert/strict";

const personal = process.argv.includes("--private");
const check = process.argv.includes("--check");
const contact = [process.env.RESUME_CONTACT_EMAIL, process.env.RESUME_CONTACT_PHONE].filter(Boolean);
if (personal) assert(contact.length, "Set RESUME_CONTACT_EMAIL or RESUME_CONTACT_PHONE in .env first.");

await withPage({ javaScriptEnabled: false }, async (page) => {
  await page.emulateMedia({ media: "print" });
  await page.goto(origin + "/resume");
  if (personal) {
    await page.locator("address").evaluate((address, lines) => {
      for (const line of lines) {
        const item = document.createElement("div");
        item.textContent = line;
        address.prepend(item);
      }
    }, contact);
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    if (!document.fonts.check("14px Geist") || !document.fonts.check("12px 'Geist Mono'"))
      throw Error("Missing fonts");
  });
  const source = await page.evaluate(() => [
    document.querySelector("main").innerText,
    ...Array.from(document.querySelectorAll("main a"), (link) => link.href),
    ...Array.from(document.styleSheets, (sheet) => Array.from(sheet.cssRules, (rule) => rule.cssText)),
  ]);
  const version = createHash("sha256").update(JSON.stringify(source)).digest("hex");
  const key = PDFName.of("ST_ResumeSource");
  const bytes = await page.pdf({
    format: "Letter",
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  });
  const printed = await PDFDocument.load(bytes);
  function verify(doc) {
    assert.equal(doc.getPageCount(), 1, "Résumé no longer fits on a single sheet");
    assert.deepEqual(doc.getPage(0).getSize(), { width: 612, height: 792 }, "Expected US Letter");
  }
  verify(printed);
  const output = personal ? "output/pdf/Simon-Twogood-private.pdf" : "public/Simon-Twogood.pdf";
  if (check) {
    const published = await PDFDocument.load(await readFile(output));
    verify(published);
    assert.equal(
      published.catalog.get(key)?.decodeText(),
      version,
      "Refresh the public résumé with npm run resume",
    );
  } else {
    if (personal) await mkdir("output/pdf", { recursive: true });
    printed.catalog.set(key, PDFString.of(version));
    const pdf = await printed.save();
    await writeFile(output, pdf);
    if (!personal) await writeFile("dist/Simon-Twogood.pdf", pdf);
  }
  console.log(output, "· 1 US Letter page (612 × 792 pt)");
});
