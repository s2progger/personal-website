import sharp from "sharp";
import { withPage, origin } from "./browser.mjs";

await sharp("public/mark.svg", { density: 360 })
  .resize(128, 128)
  .flatten({ background: "#f8f9fc" })
  .extend({ top: 26, bottom: 26, left: 26, right: 26, background: "#f8f9fc" })
  .png()
  .toFile("public/apple-touch-icon.png");

await withPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } }, async (page) => {
  // Generating the very fallback we normally serve before WebGL is ready.
  await page.route("**/terrain.webp", (route) => route.abort());
  await page.goto(origin);
  await page.waitForSelector("canvas[data-ready]");
  await page.addStyleTag({
    content: ".cover > :not(.landscape) {visibility:hidden} canvas { mask:none !important }",
  });
  await sharp(await page.screenshot())
    .webp({ quality: 83 })
    .toFile("public/terrain.webp");
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.addStyleTag({
    content: `
    .cover { min-height:630px!important }
    .cover header,.cover .intro { visibility:visible!important }
    .cover .intro { margin:0; margin-left:6.2vw; padding-top:3.5rem; }
    .cover header { padding-top:4rem }
    .brand { font-size:1.95rem }
    .brand img { width:2.6rem; height:auto }
    .cover nav,.actions,.intro p {display:none!important}
    h1 { font-size:81px!important }
  `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelector("canvas").width === 1200);
  await page.screenshot({ path: "public/social.png" });
});
