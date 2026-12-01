const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const output = path.resolve(root, "../tmp/inquiry-release");
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".xml": "application/xml" };
const server = http.createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const file = path.resolve(root, `.${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try {
    const content = await fs.readFile(file);
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
  } catch { res.writeHead(404).end(); }
});

async function main() {
  await fs.mkdir(output, { recursive: true });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  const origin = process.env.BPV_TEST_ORIGIN || `http://127.0.0.1:${server.address().port}`;
  const prefix = process.env.BPV_TEST_ORIGIN ? "live-" : "local-";
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const errors = [];
  const reports = [];
  try {
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
      const mobile = viewport.width < 600;
      const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
      let behavior = "success";
      const payloads = [];
      await context.addInitScript(() => {
        window.dataLayer = [];
        window.gtag = (...args) => window.dataLayer.push(args);
      });
      await context.route("**/*", async (route) => {
        const url = route.request().url();
        if (url.startsWith("https://formsubmit.co/ajax/")) {
          payloads.push(route.request().postDataJSON());
          if (behavior === "failure") return route.fulfill({ status: 503, json: { success: false } });
          if (behavior === "activation") return route.fulfill({ json: { success: false, message: "Activation required" } });
          return route.fulfill({ json: { success: true } });
        }
        if (url === `${origin}/api/quote-receipt`) return route.fulfill({ json: { success: true } });
        if (url === `${origin}/api/maps-config`) return route.fulfill({ json: { enabled: false } });
        if (url.startsWith(origin + "/") || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url)) return route.continue();
        return route.fulfill({ status: 200, body: "" });
      });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      page.setDefaultNavigationTimeout(20000);
      page.on("pageerror", (error) => errors.push(error.message));
      await page.clock.setFixedTime(new Date("2026-11-23T17:00:00Z"));
      async function visit(url) {
        const response = await page.goto(url, { waitUntil: "load" });
        assert.equal(response.status(), 200, url);
        await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
        await page.evaluate(() => document.fonts.ready);
      }
      async function noOverflow() {
        const dimensions = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        assert.ok(dimensions[0] <= dimensions[1] + 1, `${page.url()}: ${dimensions}`);
      }
      await visit(origin);
      await page.waitForFunction(() => document.querySelector(".brand-logo").naturalWidth > 0);
      assert.match(await page.locator(".brand-logo").getAttribute("src"), /bpv-web-lockup\.svg/);
      assert.equal(await page.locator(".brand-wordmark").isVisible(), false);
      await page.waitForFunction(() => document.querySelector(".hero").classList.contains("in-view"));
      await page.evaluate(async () => { const img = new Image(); img.src = "/assets/images/boston-skyline-river-dusk.webp"; await img.decode(); });
      assert.match(await page.locator(".hero").evaluate((el) => getComputedStyle(el).backgroundImage), /boston-skyline-river-dusk/);
      assert.match(await page.locator(".hero h1").evaluate((el) => getComputedStyle(el).fontFamily), /Archivo/);
      assert.equal(await page.locator(".hero h1").textContent(), "Boston Party Van");
      assert.equal(await page.locator("#offers").count(), 0);
      assert.equal(await page.locator("#services #winter .winter-trip").count(), 2);
      await noOverflow();
      const framing = await page.evaluate(() => ({
        nextSectionTop: document.querySelector(".quick-action-card h2").getBoundingClientRect().bottom,
        visibleBottom: innerHeight - (document.querySelector(".mobile-callbar").getBoundingClientRect().height || 0),
        heroWidth: document.querySelector(".hero").getBoundingClientRect().width,
        viewportWidth: document.documentElement.clientWidth,
        titleFits: Array.from(document.querySelectorAll(".hero h1 span")).every((el) => el.getBoundingClientRect().right <= document.documentElement.clientWidth),
      }));
      assert.ok(framing.nextSectionTop < framing.visibleBottom, JSON.stringify(framing));
      assert.equal(framing.heroWidth, framing.viewportWidth);
      assert.ok(framing.titleFits);
      await page.screenshot({ path: path.join(output, `${prefix}home-${viewport.width}.png`), animations: "disabled" });
      console.log(`Homepage checked at ${viewport.width}px`);
      if (viewport.width < 600) {
        assert.equal(await page.locator(".mobile-callbar a").count(), 2);
        await page.locator(".menu-toggle").click();
        assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"), "true");
        await page.keyboard.press("Escape");
        assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"), "false");
        await page.locator(".menu-toggle").click();
        await page.locator(".main-nav a[href='#quote']").click();
        assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"), "false");
      }

      const winterCards = page.locator("#services #winter");
      await page.locator("#services .section-head").evaluate((el) => {
        el.scrollIntoView({ block: "start", behavior: "instant" });
        window.scrollBy({ top: -40, behavior: "instant" });
      });
      await page.waitForFunction(() => document.querySelector("#services").classList.contains("in-view"));
      await winterCards.locator("img").evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
      const winterColumns = await winterCards.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
      assert.equal(winterColumns, viewport.width <= 620 ? 1 : 2);
      const winterImageHeights = await winterCards.locator("img").evaluateAll((images) => images.map((img) => img.getBoundingClientRect().height));
      assert.ok(winterImageHeights.every((height) => height > (mobile ? 160 : 185)), JSON.stringify(winterImageHeights));
      await noOverflow();
      await page.screenshot({ path: path.join(output, `${prefix}trip-menu-${viewport.width}.png`), animations: "disabled", style: ".site-header, .mobile-callbar { visibility: hidden !important; }" });

      const fleetModes = page.locator("#fleet .fleet-modes");
      await fleetModes.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector("#fleet").classList.contains("in-view"));
      const fleetCopy = await fleetModes.textContent();
      assert.match(fleetCopy, /clean, classy, and elegant/);
      assert.match(fleetCopy, /pro audio.*bass.*party lighting/);
      assert.match(fleetCopy, /rear cargo-door speakers.*underglow when parked/);
      assert.match(fleetCopy, /You choose the volume, bass, and lighting/);
      assert.equal(await fleetModes.locator("a").getAttribute("href"), "#quote");
      const modeColumns = await fleetModes.locator(".fleet-modes-grid").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
      assert.equal(modeColumns, viewport.width <= 620 ? 1 : 2);
      await noOverflow();
      await fleetModes.screenshot({ path: path.join(output, `${prefix}fleet-modes-${viewport.width}.png`), animations: "disabled", style: ".site-header, .mobile-callbar { visibility: hidden !important; }" });

      const estimatePrice = page.locator("#estimateResult .estimate-price");
      const estimateHours = page.locator('#estimateForm [name="hours"]');
      const calculateEstimate = page.locator('#estimateForm button[type="submit"]');
      const estimateEventCount = () => page.evaluate(() => window.dataLayer.filter((event) => event[1] === "estimate_calculated").length);
      await page.locator('#estimateForm [name="tripType"]').selectOption("other");
      await estimateHours.fill("4");
      await calculateEstimate.click();
      const initialPrice = await estimatePrice.textContent();
      assert.match(initialPrice, /\$[\d,]+ - \$[\d,]+/);
      const manualEstimateEvents = await estimateEventCount();
      const increaseHours = page.getByRole("button", { name: "Increase hours" });
      if (mobile) {
        await increaseHours.tap();
      } else {
        await increaseHours.click();
      }
      assert.equal(await estimateHours.inputValue(), "5");
      const steppedPrice = await estimatePrice.textContent();
      assert.notEqual(steppedPrice, initialPrice);
      await estimateHours.fill("6");
      assert.notEqual(await estimatePrice.textContent(), steppedPrice);
      assert.equal(await estimateEventCount(), manualEstimateEvents);
      if (viewport.width <= 960) {
        const inline = page.locator("[data-estimate-inline]");
        assert.equal(await inline.isVisible(), true);
        assert.equal(await inline.textContent(), `Estimate: ${await estimatePrice.textContent()}`);
        await page.locator(".estimate-hours").screenshot({ path: path.join(output, `${prefix}estimate-hours-${viewport.width}.png`), animations: "disabled", style: ".site-header, .mobile-callbar { visibility: hidden !important; }" });
      }

      if (viewport.width === 1440) {
        const estimateType = page.locator('#estimateForm [name="tripType"]');
        const quoteType = page.locator('#quoteForm [name="eventType"]');
        const calculate = page.locator('#estimateForm button[type="submit"]');
        const estimateQuote = page.locator("#estimateResult .estimate-quote-link");
        for (const trip of ["holiday", "ski"]) {
          await page.locator(`#winter [data-estimate-trip="${trip}"]`).click();
          assert.equal(await estimateType.inputValue(), trip);
          await calculate.click();
          assert.match(await page.locator("#estimateResult .estimate-price").textContent(), /\$[\d,]+ - \$[\d,]+/);
          await estimateQuote.click();
          assert.equal(await quoteType.inputValue(), trip);
          await quoteType.selectOption("other");
          await page.locator(`#winter [data-quote-trip="${trip}"]`).click();
          assert.equal(await quoteType.inputValue(), trip);
        }
        await page.locator('#estimateForm [name="multiDay"]').check();
        await calculate.click();
        assert.equal(await page.locator("#estimateResult .estimate-price").textContent(), "Custom quote");
        await estimateQuote.click();
        assert.equal(await quoteType.inputValue(), "ski");
        assert.equal(await page.locator('#quoteForm [name="customServices"][value="multi_day"]').isChecked(), true);
        await estimateType.selectOption("other");
        assert.equal(await estimateQuote.getAttribute("data-quote-event-type"), null);

        const estimate = page.locator("#estimateForm");
        await estimate.locator('[name="multiDay"]').uncheck();
        await estimate.locator("[data-estimate-route] > summary").click();
        await estimate.locator('[name="pickup"]').fill("33 Arch Street, Boston MA");
        const estimateDropoff = estimate.getByLabel("Final drop-off");
        const estimateReturn = estimate.getByRole("checkbox", { name: "Same as pickup location" });
        await estimateDropoff.fill("445 Hanover St, Boston MA");
        await estimateReturn.check();
        assert.equal(await estimateDropoff.inputValue(), "33 Arch Street, Boston MA");
        await estimate.locator('[name="pickup"]').fill("200 Atlantic Avenue, Boston MA");
        assert.equal(await estimateDropoff.inputValue(), "200 Atlantic Avenue, Boston MA");
        await estimateReturn.uncheck();
        assert.equal(await estimateDropoff.inputValue(), "445 Hanover St, Boston MA");
        await estimate.getByRole("button", { name: "Add stop" }).click();
        const estimateStops = estimate.locator("[data-stop]");
        await estimateStops.first().locator('[name="stopLocation"]').fill("214 Charles St, Boston, MA");
        await estimateStops.first().getByRole("checkbox", { name: "Main venue" }).check();
        await estimateStops.first().locator('[name="stopEventStart"]').fill("17:30");
        for (let i = 0; i < 6; i++) await estimateStops.first().getByRole("button", { name: "Increase stop time by 15 minutes" }).click();
        await estimate.getByRole("button", { name: "Add stop" }).click();
        await estimateStops.nth(1).locator('[name="stopLocation"]').fill("TD Garden");
        for (let i = 0; i < 2; i++) await estimateStops.nth(1).getByRole("button", { name: "Increase stop time by 15 minutes" }).click();
        await estimate.locator('[name="miles"]').fill("8");
        assert.match(await estimate.locator("[data-pace-suggestion-text]").textContent(), /25% driving.*19 min.*120 min/);
        await estimate.locator("[data-apply-pace]").click();
        assert.equal(await estimate.locator('[name="activityLevel"]').inputValue(), "25");
        await estimateQuote.click();
        assert.equal(await page.locator('#quoteForm [name="dropoff"]').inputValue(), "445 Hanover St, Boston MA");
        const quoteStops = page.locator('#quoteForm [data-stop]');
        assert.equal(await quoteStops.first().getByRole("checkbox", { name: "Main venue" }).isChecked(), true);
        assert.equal(await quoteStops.first().locator('[name="stopEventStart"]').inputValue(), "17:30");
        assert.equal(await quoteStops.first().locator('[name="stopLocation"]').inputValue(), "214 Charles St, Boston, MA");
        assert.equal(await quoteStops.nth(1).locator('[name="stopLocation"]').inputValue(), "TD Garden");
        assert.equal(await quoteStops.nth(1).locator('[name="stopStay"]').inputValue(), "30");
        assert.equal(await page.locator('#quoteForm [name="dropoff"]').isVisible(), true);
        await visit(origin + "/guides/boston-holiday-party-transportation/");
        await page.locator(".winter-guide-intro a[href$='#pricing']").click();
        await page.waitForURL((url) => url.searchParams.get("estimate") === "holiday" && url.hash === "#pricing");
        assert.equal(await estimateType.inputValue(), "holiday");
        console.log("Winter card links, estimate-to-quote handoff, and guide estimate checked");
      }

      const landing = "/guides/boston-ski-trip-transportation/?utm_source=google&utm_medium=cpc&utm_campaign=winter-test&gclid=test-click";
      await visit(origin + landing);
      await noOverflow();
      await page.locator(".winter-guide-intro a[href$='#quote']").click();
      await page.waitForURL((url) => ["/", "/index.html"].includes(url.pathname) && url.hash === "#quote");
      await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
      const form = page.locator("#quoteForm");
      assert.equal(await form.locator('[name="eventType"]').inputValue(), "ski");
      const alternateDropoff = viewport.width === 390;
      const sameAsPickup = viewport.width === 320;
      assert.equal(await form.locator('[name="utm_campaign"]').inputValue(), "winter-test");
      assert.equal(await form.locator('[name="lead_landing_page"]').inputValue(), "/");
      assert.equal(await form.locator('[name="lead_last_landing_page"]').inputValue(), landing);
      await form.locator('[name="name"]').fill("Browser Test");
      await form.locator('[name="email"]').fill("browser-test@example.com");
      if (alternateDropoff) await form.locator('[name="eventType"]').selectOption("other");
      assert.equal(await form.locator('[name="tripDirection"]').count(), 0);
      await form.locator('[name="pickupDate"]').fill("2026-12-10");
      await form.locator('[name="pickup"]').fill(alternateDropoff ? "33 Arch Street, Boston MA" : "Somerville");
      if (sameAsPickup) {
        await form.getByRole("button", { name: "Add stop", exact: true }).click();
        await form.getByLabel("Stop location").fill("Wachusett Mountain");
        await form.getByRole("checkbox", { name: "Same as pickup location" }).check();
        assert.equal(await form.getByLabel("Final drop-off").inputValue(), "Somerville");
      } else if (!alternateDropoff) {
        await form.getByLabel("Final drop-off").fill("Wachusett Mountain");
      }
      if (alternateDropoff) {
        await form.getByLabel("Final drop-off").fill("445 Hanover St, Boston MA");
        const route = form.locator("[data-quote-route]");
        assert.equal(await route.locator("[data-stop]").count(), 0);
        await route.screenshot({ path: path.join(output, `${prefix}inline-stops-${viewport.width}.png`), animations: "disabled", style: ".site-header, .mobile-callbar { visibility: hidden !important; }" });
        await route.getByRole("button", { name: "Add stop", exact: true }).tap();
        const event = form.locator("[data-stop]").first();
        await event.locator('[name="stopLocation"]').fill("214 Charles St, Boston, MA");
        assert.equal(await event.locator('[name="stopEventStart"]').isVisible(), false);
        await event.getByRole("checkbox", { name: "Main venue" }).check();
        assert.equal(await form.getByLabel("Final drop-off").isEnabled(), true);
        await event.locator('[name="stopEventStart"]').fill("17:15");
        for (let i = 0; i < 5; i++) await event.getByRole("button", { name: "Increase stop time by 15 minutes" }).tap();
        await event.screenshot({ path: path.join(output, `${prefix}main-event-${viewport.width}.png`), animations: "disabled", style: ".site-header, .mobile-callbar { visibility: hidden !important; }" });
        await form.getByRole("button", { name: "Add stop" }).tap();
        const stop = form.locator("[data-stop]").nth(1);
        await stop.locator('[name="stopLocation"]').fill("td garden");
        assert.equal(await stop.locator('[name="stopLocation"]').getAttribute("list"), null);
        await stop.getByRole("button", { name: "Increase stop time by 15 minutes" }).tap();
        await stop.getByRole("button", { name: "Decrease stop time by 15 minutes" }).tap();
        await form.getByRole("button", { name: "Add stop" }).click();
        await form.getByRole("button", { name: "Remove stop 3" }).click();
      }
      await form.locator(".quote-details > summary").click();
      if (alternateDropoff) {
        await form.locator('[name="pickupTime"]').selectOption("15:45");
        await form.locator('[name="destinationDropoffTime"]').selectOption("19:30");
      }
      await form.locator('[name="contactPreference"]').selectOption("text");
      assert.equal(await form.locator('[name="phone"]').getAttribute("required"), "");
      await form.locator('[name="contactPreference"]').selectOption("call");
      assert.equal(await form.locator('[name="phone"]').getAttribute("required"), "");
      await form.locator('[name="contactPreference"]').selectOption("email");
      assert.equal(await form.locator('[name="phone"]').getAttribute("required"), null);
      await form.locator('[name="guestCount"]').fill("12");
      const submit = form.locator('button[type="submit"]');
      for (const date of ["2026-12-25", "2027-01-04"]) {
        await form.locator('[name="pickupDate"]').fill(date);
        assert.equal(await submit.isDisabled(), true);
      }
      await form.locator('[name="pickupDate"]').fill("2026-12-10");
      assert.equal(await form.evaluate((el) => el.checkValidity()), true);
      if (viewport.width < 600) {
        await form.locator('[name="name"]').scrollIntoViewIfNeeded();
        await page.waitForFunction(() => document.querySelector(".mobile-callbar").classList.contains("is-hidden"));
        assert.equal(await page.locator(".mobile-callbar").isVisible(), false);
      }
      await noOverflow();
      await page.locator("#quote").screenshot({ path: path.join(output, `${prefix}quote-${viewport.width}.png`), animations: "disabled", style: ".site-header { visibility:hidden !important; }" });

      await page.evaluate(() => {
        window.originalFetch = window.fetch;
        window.originalSetTimeout = window.setTimeout;
        window.pendingIntakes = 0;
        window.setTimeout = (callback, delay, ...args) => {
          if (delay === 20000) window.requestedIntakeTimeout = delay;
          return window.originalSetTimeout(callback, delay === 20000 ? 250 : delay, ...args);
        };
        window.fetch = (url, options) => {
          if (!String(url).startsWith("https://formsubmit.co/ajax/")) return window.originalFetch(url, options);
          window.pendingIntakes++;
          return new Promise((_resolve, reject) => options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true }));
        };
      });
      await form.evaluate((el) => { el.requestSubmit(); el.requestSubmit(); });
      await page.waitForFunction(() => document.querySelector("#quoteSuccess").classList.contains("error"));
      assert.equal(await page.evaluate(() => window.pendingIntakes), 1);
      assert.equal(await page.evaluate(() => window.requestedIntakeTimeout), 20000);
      assert.match(await page.locator("#quoteSuccess").textContent(), /confirm delivery in time/);
      assert.equal(await submit.isDisabled(), false);
      assert.equal(await form.locator('[name="name"]').inputValue(), "Browser Test");
      await page.evaluate(() => { window.fetch = window.originalFetch; window.setTimeout = window.originalSetTimeout; });

      for (const mode of ["failure", "activation"]) {
        behavior = mode;
        await submit.click();
        await page.waitForFunction(() => document.querySelector("#quoteSuccess").classList.contains("error"));
        assert.equal(await form.locator('[name="name"]').inputValue(), "Browser Test");
        assert.equal(await page.locator(".quote-email-fallback").isVisible(), true);
        assert.equal(await submit.isDisabled(), false);
        assert.equal(await page.evaluate(() => window.dataLayer.filter((event) => event[1] === "generate_lead").length), 0);
      }
      behavior = "success";
      const receiptRequest = page.waitForRequest(`${origin}/api/quote-receipt`);
      await submit.click();
      await page.waitForFunction(() => document.querySelector("#quoteSuccess").classList.contains("success"));
      assert.match(await page.locator("#quoteSuccess").textContent(), /by email/);
      assert.equal(await form.locator('[name="name"]').inputValue(), "");
      assert.equal(await page.locator(".quote-email-fallback").isVisible(), false);
      assert.equal(payloads.length, 3);
      const inquiry = payloads.at(-1);
      assert.equal(inquiry.Name, "Browser Test");
      assert.equal(inquiry.Email, "browser-test@example.com");
      assert.equal(inquiry._replyto, inquiry.Email);
      assert.equal(inquiry["Trip type"], alternateDropoff ? "Custom Trip" : "Ski Trip");
      assert.equal(inquiry["Event date"], "Thursday, December 10, 2026");
      assert.equal(inquiry.Direction, undefined);
      assert.equal(inquiry["Guest count"], "12");
      const receipt = (await receiptRequest).postDataJSON();
      assert.equal(receipt.eventType, alternateDropoff ? "other" : "ski");
      assert.equal(receipt.eventTypeLabel, alternateDropoff ? "Custom Trip" : "Ski Trip");
      assert.match(receipt.ownerPlan.id, /^[a-f0-9-]{36}$/);
      assert.equal(receipt.ownerPlan.date, "2026-12-10");
      assert.equal(receipt.ownerPlan.dropoff, inquiry["Final drop-off"]);
      assert.equal(inquiry.ownerPlan, undefined);
      if (alternateDropoff) {
        assert.equal(inquiry["Pickup location"], "33 Arch Street, Boston MA");
        assert.equal(inquiry["Pickup time"], "3:45 PM");
        assert.equal(inquiry["Stop 1 (main venue)"], "214 Charles St, Boston, MA | Main event starts 5:15 PM | 1 hr 15 min at stop");
        assert.equal(inquiry["Event location"], undefined);
        assert.equal(inquiry["Time at destination"], undefined);
        assert.equal(inquiry["Drop-off time"], "7:30 PM");
        assert.equal(inquiry["Final drop-off"], "445 Hanover St, Boston MA");
        assert.equal(inquiry["Stop 2"], "td garden | 0 min at stop");
        assert.deepEqual(receipt.ownerPlan.stops, [
          { location: "214 Charles St, Boston, MA", minutes: 75, main: true, eventStart: "17:15" },
          { location: "td garden", minutes: 0, main: false, eventStart: "" },
        ]);
        assert.equal(receipt.ownerPlan.pickupTime, "15:45");
        assert.equal(receipt.ownerPlan.dropoffTime, "19:30");
        assert.deepEqual(Object.keys(inquiry).filter((key) => key.startsWith("Stop ")), ["Stop 1 (main venue)", "Stop 2"]);
        assert.equal(await form.locator("[data-stop]").count(), 0);
      } else if (sameAsPickup) {
        assert.equal(inquiry["Pickup location"], "Somerville");
        assert.equal(inquiry["Stop 1"], "Wachusett Mountain");
        assert.equal(inquiry["Final drop-off"], "Somerville");
        assert.equal(inquiry["Same as pickup location"], "Yes");
        assert.equal(receipt.tripDirection, "roundTrip");
        assert.equal(receipt.ownerPlan.stops[0].minutes, null);
      } else {
        assert.equal(inquiry["Pickup location"], "Somerville");
        assert.equal(inquiry["Final drop-off"], "Wachusett Mountain");
        assert.equal(Object.keys(inquiry).some((key) => key.startsWith("Stop ")), false);
      }
      assert.equal(payloads.at(-1)["Latest landing page"], landing);
      assert.match(payloads.at(-1)["Lead source"], /winter-test/);
      const events = await page.evaluate(() => window.dataLayer.map((event) => Array.from(event)));
      assert.equal(events.filter((event) => event[1] === "generate_lead").length, 1);
      assert.equal(events.filter((event) => event[1] === "conversion").length, 1);
      assert.equal(events.filter((event) => event[1] === "quote_form_error").length, 3);
      assert.ok(!JSON.stringify(events).includes("browser-test@example.com"));
      assert.ok(!JSON.stringify(events).includes("Browser Test"));

      await visit(origin + "/guides/boston-sporting-event-transportation/");
      assert.equal(await page.locator("#gillette-transportation").count(), 1);
      await noOverflow();
      if (viewport.width === 1440) {
        const sitemap = await (await context.request.get(origin + "/sitemap.xml")).text();
        const urls = await page.evaluate((xml) => [...new DOMParser().parseFromString(xml, "application/xml").querySelectorAll("loc")].map((node) => node.textContent), sitemap);
        for (const canonical of urls) {
          const pathname = new URL(canonical).pathname;
          const response = await context.request.get(origin + pathname);
          assert.equal(response.status(), 200, pathname);
          const markup = await response.text();
          const details = await page.evaluate((html) => {
            const doc = new DOMParser().parseFromString(html, "text/html");
            return {
              headings: doc.querySelectorAll("h1").length,
              canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
              title: doc.title,
              version: doc.querySelector(".version-tag")?.textContent.trim().replace(/^V/, ""),
              description: doc.querySelector('meta[name="description"]')?.content,
              schema: [...doc.querySelectorAll('script[type="application/ld+json"]')].map((node) => JSON.parse(node.textContent)),
              scripts: [...doc.querySelectorAll("script[src]")].map((node) => node.getAttribute("src")),
            };
          }, markup);
          assert.equal(details.headings, 1, pathname);
          assert.equal(details.canonical, canonical, pathname);
          assert.ok(details.title && details.description, pathname);
          assert.ok(details.schema.length, pathname);
          const version = pathname === "/" ? details.version : "1.6.3-inquiries";
          assert.ok(version, pathname);
          assert.ok(details.scripts.some((src) => src.endsWith(`script.js?v=${version}`)), pathname);
        }
        console.log(`Checked ${urls.length} sitemap pages, canonical URLs, structured data, and current tracking assets`);
        for (const width of [1280, 1101, 1100, 1024, 960, 768]) {
          await page.setViewportSize({ width, height: 900 });
          await visit(origin);
          await page.waitForFunction(() => document.querySelector(".brand-logo").naturalWidth > 0);
          await noOverflow();
          const geometry = await page.evaluate(() => {
            const logo = document.querySelector(".brand-logo").getBoundingClientRect();
            const nav = document.querySelector(".main-nav");
            return { ratio: logo.width / logo.height, logoRight: logo.right, navLeft: nav.getBoundingClientRect().left, navVisible: getComputedStyle(nav).display !== "none" };
          });
          assert.ok(Math.abs(geometry.ratio - 256 / 60) < 0.01);
          if (geometry.navVisible) assert.ok(geometry.logoRight < geometry.navLeft);
          assert.equal(await page.locator(".menu-toggle").isVisible(), width <= 1100);
          await page.locator(".site-header").screenshot({ path: path.join(output, `${prefix}banner-${width}.png`), animations: "disabled" });
        }
        await visit(origin + "/guides/boston-sporting-event-transportation/");
        await page.waitForFunction(() => document.querySelector(".brand img").naturalWidth > 0);
        assert.match(await page.locator(".brand img").getAttribute("src"), /bpv-web-lockup\.svg/);
        await page.locator(".topbar").screenshot({ path: path.join(output, `${prefix}guide-banner.png`), animations: "disabled" });
        console.log("New banner artwork checked across desktop, tablet, mobile, and guide headers");
      }
      reports.push({ width: viewport.width, passed: true, mockedSubmissions: payloads.length });
      console.log(`Inquiry success, failures, timeout, duplicate protection, and tracking checked at ${viewport.width}px`);
      await context.close();
    }
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ origin, reports, screenshots: output, pageErrors: errors }, null, 2));
  } finally {
    await browser.close();
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
}
main().catch((error) => { console.error(error); server.close(); process.exitCode = 1; });
