// Phase 4 browser check: node _planning/tools-2026-11/stamped-concrete-color-picker/browser-check.mjs [baseUrl]
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:4317";
const url = `${base}/tools/stamped-concrete-color-picker`;
const out = [];
const ok = (name, cond, extra = "") => out.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? ` (${extra})` : ""}`);

// Optional: CHROME_PATH=/path/to/chrome-headless-shell when the bundled browser version is not installed.
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const width of [375, 1280]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  const errors = [];
  // Resource failures are reported via "response" so analytics rejecting localhost (umami 400) can be ignored.
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && !r.url().includes("umami") && errors.push(`HTTP ${r.status()} ${r.url()}`));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: "networkidle" });
  const primary = page.getByTestId("primary-result");
  const before = await primary.textContent();
  ok(`${width}px default result`, before === "Strong combination", before);
  const swatchPaths = () => page.locator('svg[aria-label^="Preview"] path').count();
  const pathsBefore = await swatchPaths();
  ok(`${width}px swatch rendered`, pathsBefore > 20, `${pathsBefore} paths`);

  await page.click('[role="radiogroup"][aria-label="Base color"] [data-value="charcoal"]');
  await page.click('[role="radiogroup"][aria-label="Release color"] [data-value="black"]');
  await page.selectOption("#sc-use", "pool-deck");
  await page.selectOption("#sc-climate", "hot");
  await page.selectOption("#sc-pattern", "cobblestone");
  await page.waitForTimeout(300);
  const after = await primary.textContent();
  ok(`${width}px result updates`, after !== before, after);
  ok(`${width}px swatch pattern updates`, (await swatchPaths()) !== pathsBefore, `${await swatchPaths()} paths`);
  const qs = new URL(page.url()).searchParams;
  ok(`${width}px URL params`, qs.get("b") === "charcoal" && qs.get("r") === "black" && qs.get("u") === "pool-deck" && qs.get("c") === "hot" && qs.get("p") === "cobblestone", page.url());
  const verdict = await page.getByTestId("verdict").textContent();
  ok(`${width}px heat warning shown`, /pool deck/.test(verdict ?? ""), verdict?.slice(0, 80));
  const alts = await page.getByTestId("alternatives").locator("svg").count();
  ok(`${width}px alternatives`, alts >= 1, `${alts} alternatives`);
  await page.reload({ waitUntil: "networkidle" });
  ok(
    `${width}px reload restores`,
    (await primary.textContent()) === after &&
      (await page.getAttribute('[role="radiogroup"][aria-label="Base color"] [data-value="charcoal"]', "aria-checked")) === "true" &&
      (await page.inputValue("#sc-pattern")) === "cobblestone",
    await primary.textContent(),
  );
  ok(`${width}px verdict restored`, (await page.getByTestId("verdict").textContent()) === verdict);

  await page.getByRole("button", { name: "Copy result" }).click();
  await page.waitForTimeout(200);
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  ok(`${width}px copy`, clip.includes("Calculated with PourCanvas.com") && clip.includes("STAMPED CONCRETE COLOR PICK") && clip.includes("b=charcoal"), clip.split("\n")[1]);

  // Keyboard: roving tabindex on the base swatches, arrow keys move and select.
  await page.focus('[role="radiogroup"][aria-label="Base color"] [aria-checked="true"]');
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(200);
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("data-value"));
  ok(`${width}px arrow-key navigation`, focused !== "charcoal" && (await page.getAttribute(`[data-value="${focused}"]`, "aria-checked")) === "true" && new URL(page.url()).searchParams.get("b") === focused, focused);
  const tabbable = await page.locator('[role="radiogroup"][aria-label="Base color"] [tabindex="0"]').count();
  ok(`${width}px one tab stop per swatch group`, tabbable === 1, `${tabbable}`);
  const img = await page.locator("main figure img").first();
  const src = await img.getAttribute("src");
  const srcset = await img.getAttribute("srcset");
  ok(`${width}px section image raw src + cfImage srcset`, /^https:\/\/images\.pourcanvas\.com\/[^/]+\.jpg$/.test(src ?? "") && /cdn-cgi\/image\/width=640/.test(srcset ?? ""), src);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(`${width}px no horizontal overflow`, overflow <= 0, `overflow ${overflow}px`);
  const wideTables = await page.evaluate(() =>
    [...document.querySelectorAll("main table")].filter((t) => t.getBoundingClientRect().right > window.innerWidth + 1).length,
  );
  ok(`${width}px tables fit`, wideTables === 0, `${wideTables} wider than viewport`);
  ok(`${width}px no console errors`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.screenshot({ path: `/tmp/scp-${width}.png`, fullPage: false });
  await page.getByTestId("primary-result").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `/tmp/scp-${width}-result.png`, fullPage: false });
  await ctx.close();
}
await browser.close();
console.log(out.join("\n"));
