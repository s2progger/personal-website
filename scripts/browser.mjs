import { chromium } from "playwright-core";
import { resolve } from "node:path";

// Serve the production build to Chrome from disk. This keeps the PDF's absolute
// links intact without needing a running server or sending anything off-device.
export const origin = "https://simontwogood.dev";
export async function withPage(options, run) {
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage(options);
    await page.context().route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const path = url.pathname.replace(/^\/|\/$/g, "");
      const file = !path ? "index.html" : path === "resume" ? "resume/index.html" : path;
      await route.fulfill({ path: resolve("dist", file) });
    });
    await run(page);
  } finally {
    await browser.close();
  }
}
