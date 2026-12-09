const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const resorts = require("../scripts/ski-resorts.cjs");
const { driveMinutes, shortDriveMinutes } = require("../scripts/ski-resort-mileage.cjs");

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
      const desktopContact = page.locator(".hero-contact");
      const headerContact = page.locator(".mobile-contact");
      const contactToggle = headerContact.locator("summary");
      const menu = page.getByRole("button", { name: "Toggle menu" });
      const contact = mobile ? headerContact : desktopContact;
      const phone = contact.getByRole("link", { name: "(617) 515-3702" });
      const email = contact.getByRole("link", { name: "bostonpartyvan@gmail.com" });
      if (mobile) {
        assert.equal(await desktopContact.isVisible(), false);
        assert.ok(await contactToggle.isVisible());
        assert.equal(await phone.isVisible(), false);
        const logoBox = await page.locator(".site-header .brand").boundingBox();
        const contactBox = await contactToggle.boundingBox();
        const menuBox = await menu.boundingBox();
        assert.ok(logoBox.x + logoBox.width <= contactBox.x && contactBox.x + contactBox.width <= menuBox.x);
        assert.ok(contactBox.height >= 44);
        await contactToggle.tap();
      } else {
        assert.equal(await headerContact.isVisible(), false);
        assert.ok((await desktopContact.boundingBox()).y >= await page.locator(".hero-actions").first().evaluate(el => el.getBoundingClientRect().bottom));
      }
      assert.equal(await phone.getAttribute("href"), "tel:+16175153702");
      assert.equal(await email.getAttribute("href"), "mailto:bostonpartyvan@gmail.com");
      for (const link of [phone, email]) {
        assert.ok(await link.evaluate(el => {
          const rect = el.getBoundingClientRect();
          return rect.height >= 44 && rect.top >= 0 && rect.bottom <= innerHeight &&
            el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
        }), "The direct contact link should be tappable without scrolling");
      }
      if (mobile) {
        await page.screenshot({ path: path.join(output, `${prefix}mobile-contact-${viewport.width}.png`), animations: "disabled" });
        await page.keyboard.press("Escape");
        assert.equal(await phone.isVisible(), false);
        assert.ok(await contactToggle.evaluate(el => el === document.activeElement));
        await menu.tap();
        await contactToggle.tap();
        assert.equal(await menu.getAttribute("aria-expanded"), "false");
        assert.ok(await phone.isVisible());
        await page.locator(".hero h1").tap();
        assert.equal(await phone.isVisible(), false);
        await contactToggle.tap();
        await menu.tap();
        assert.equal(await phone.isVisible(), false);
        assert.equal(await menu.getAttribute("aria-expanded"), "true");
        await menu.tap();
      }
      const skiBadge = page.getByRole("link", { name: "WE DO SKI TRIPS" });
      assert.ok(await skiBadge.evaluate(el => {
        const { top, right, bottom, left } = el.getBoundingClientRect();
        return top >= 0 && right <= innerWidth && bottom <= innerHeight && left >= 0;
      }));
      assert.equal(await skiBadge.evaluate(el => getComputedStyle(el).animationName), "hero-ski-pulse");
      await page.emulateMedia({ reducedMotion: "reduce" });
      assert.equal(await skiBadge.evaluate(el => getComputedStyle(el).animationName), "none");
      await page.emulateMedia({ reducedMotion: "no-preference" });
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
          assert.match(await page.locator("[data-estimate-inquiry]").textContent(), /Everything looking good\?/);
          assert.equal(await estimateQuote.textContent(), "Fill out our inquiry form");
          await estimateQuote.click();
          assert.equal(await quoteType.inputValue(), trip);
          if (trip === "holiday") {
            await quoteType.selectOption("other");
            await page.locator('#winter [data-quote-trip="holiday"]').click();
            assert.equal(await quoteType.inputValue(), trip);
          }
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

      await visit(origin + "/?check=ski-search#winter");
      await page.getByRole("link", { name: "Group ski transportation", exact: true }).click();
      await page.getByRole("heading", { name: "Private group rides to the slopes", exact: true }).waitFor();
      await noOverflow();
      await page.getByRole("link", { name: "Private ride to Wachusett Mountain", exact: true }).click();
      await page.getByRole("heading", { name: "Private ski shuttle to Wachusett", exact: true }).waitFor();
      await noOverflow();
      await page.getByRole("link", { name: "Request a day-trip quote", exact: true }).click();
      await page.waitForURL((url) => url.hash === "#quote" && url.searchParams.get("trip") === "ski" &&
        url.searchParams.get("service") === "day-trip" && url.searchParams.get("mountain") === "Wachusett Mountain, Princeton, MA");
      assert.equal(await page.locator('#quoteForm [name="eventType"]').inputValue(), "ski");

      await visit(origin + "/?check=ski-badge");
      await skiBadge.click();
      await page.waitForURL(/\/guides\/ski-resorts\/(?:index\.html)?$/);
      const patsPeak = page.locator(".resort-list li").filter({
        has: page.getByRole("heading", { name: "Pats Peak", exact: true }),
      });
      await patsPeak.getByRole("link", { name: "Discounts available", exact: true }).click();
      await page.waitForURL(/\/pats-peak\/(?:index\.html)?#bpv-exclusive-discounts$/);
      await page.getByRole("heading", { name: "BPV-Exclusive Discounts", exact: true }).waitFor();
      await noOverflow();
      await page.getByRole("link", { name: "Ask about lift-ticket discounts", exact: true }).click();
      await page.waitForURL((url) => url.hash === "#quote" && url.searchParams.get("trip") === "ski" &&
        url.searchParams.get("mountain") === "Pats Peak, Henniker, NH");

      await visit(origin + "/?check=ski-links#winter");
      await page.getByRole("heading", { name: "Ski trips", exact: true }).getByRole("link").click();
      await page.waitForURL(/\/guides\/ski-resorts\/(?:index\.html)?$/);
      await page.goBack();
      await page.getByRole("link", { name: "Plan your ski trip", exact: true }).click();
      await page.waitForLoadState("load");
      await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
      const resortDirectory = page.locator(".resort-list");
      const title = page.getByRole("heading", { level: 1 });
      assert.equal(await title.textContent(), "Pick your mountain. We\u2019ll drive.");
      const headlineLines = await title.evaluate(async (el) => {
        await document.fonts.ready;
        const lineTops = (node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return Array.from(range.getClientRects(), (rect) => rect.top);
        };
        const phrase = lineTops(el.querySelector("span").firstChild);
        return { title: new Set([...lineTops(el.firstChild), ...phrase]).size, phrase: new Set(phrase).size };
      });
      assert.equal(headlineLines.phrase, 1);
      if (!mobile) assert.equal(headlineLines.title, 1);
      assert.equal(await resortDirectory.locator("li").count(), resorts.length);
      assert.equal(await resortDirectory.locator("[data-short-drive]").count(), Object.keys(shortDriveMinutes).length);
      assert.equal(await resortDirectory.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length), mobile ? 1 : 2);
      assert.equal(await resortDirectory.locator("h3 a").first().textContent(), resorts[0].name);
      await page.getByRole("radio", { name: "Distance from Boston" }).check();
      assert.match(await resortDirectory.locator("li").first().textContent(), /Blue Hills/);
      const miles = await resortDirectory.locator("li").evaluateAll((els) => els.map((el) => Number(el.dataset.miles)));
      assert.deepEqual(miles, miles.toSorted((a, b) => a - b));
      await page.getByRole("radio", { name: "A–Z" }).check();
      assert.equal(await resortDirectory.locator("h3 a").first().textContent(), resorts[0].name);
      await noOverflow();
      await page.screenshot({ path: path.join(output, `${prefix}ski-directory-${viewport.width}.png`), animations: "disabled" });
      const map = page.locator("#ski-resort-map");
      await map.locator(".leaflet-overlay-pane path").first().waitFor();
      const visibleResorts = () => map.evaluate((m) => m.querySelectorAll(".ski-map-pin").length +
        Array.from(m.querySelectorAll(".ski-map-cluster span")).reduce((total, marker) => total + Number(marker.textContent), 0));
      assert.equal(await visibleResorts(), resorts.length);
      const timeFilter = page.getByLabel("Filter by drive time");
      const allVisible = resortDirectory.locator("li:visible");
      for (const [limit, name] of [[90, "Under 1.5 hr"], [150, "Under 2.5 hr"], [210, "Under 3.5 hr"]]) {
        const radio = page.getByRole("radio", { name, exact: true });
        if (limit === 150) await timeFilter.selectOption(String(limit));
        else await radio.check();
        const matches = resorts.filter((r) => driveMinutes[r.slug] < limit);
        assert.equal(await timeFilter.inputValue(), String(limit));
        assert.ok(await radio.isChecked());
        assert.equal(await visibleResorts(), matches.length);
        assert.deepEqual(await allVisible.locator("h3 a").allTextContents(), matches.map((r) => r.name));
        assert.ok(!(await resortDirectory.getByRole("link", { name: "Sugarloaf", exact: true }).isVisible()));
        assert.equal(await page.locator("[data-map-count]").textContent(), `Showing ${matches.length} of ${resorts.length} resorts`);
        await noOverflow();
      }
      await page.getByRole("button", { name: "Reset map" }).click();
      assert.equal(await timeFilter.inputValue(), "all");
      assert.ok(await resortDirectory.getByRole("link", { name: "Sugarloaf", exact: true }).isVisible());
      await map.screenshot({ path: path.join(output, `${prefix}ski-map-${viewport.width}.png`), animations: "disabled", style: ".site-header { visibility: hidden !important; }" });
      await map.locator(".ski-map-cluster").first().click();
      await page.getByRole("button", { name: "Reset map" }).click();
      assert.equal(await visibleResorts(), resorts.length);
      const resortTitle = await map.locator(".ski-map-pin").first().getAttribute("title");
      const pin = map.locator(`.ski-map-pin[title=${JSON.stringify(resortTitle)}]`);
      const expectedPath = await resortDirectory.getByRole("link", { name: resortTitle, exact: true }).evaluate((el) => new URL(el.href).pathname);
      if (mobile) await pin.tap();
      else {
        await pin.focus();
        await page.keyboard.press("Enter");
      }
      const mapGuide = map.getByRole("link", { name: "View Boston Party Van guide" });
      assert.equal(await mapGuide.evaluate((el) => new URL(el.href).pathname), expectedPath);
      assert.match(await map.getByRole("link", { name: "Google Maps directions" }).getAttribute("href"), /origin=Boston\+Common/);
      await mapGuide.click();
      const canonicalPath = (value) => value.replace(/\/index\.html$/, "/");
      await page.waitForURL((url) => canonicalPath(url.pathname) === canonicalPath(expectedPath));
      await page.goBack();
      await resortDirectory.getByRole("link", { name: "Sunday River", exact: true }).click();
      assert.match(await page.locator("h1").textContent(), /Sunday River/);
      assert.equal(await page.getByRole("link", { name: "Matterhorn Ski Bar" }).count(), 1);
      await page.getByRole("link", { name: "Ask about overnight ski service" }).click();
      assert.equal(await page.locator('#quoteForm [name="stopLocation"]').inputValue(), "Sunday River, Newry, ME");
      await page.goBack();
      await page.goBack();
      await resortDirectory.getByRole("link", { name: "Attitash Mountain Resort", exact: true }).click();
      const mountainMedia = page.locator(".ski-intro-details");
      const trailMapLink = mountainMedia.getByRole("link", { name: "Trail Map", exact: true });
      assert.equal(await trailMapLink.getAttribute("href"), "https://www.attitash.com/the-mountain/about-the-mountain/trail-map.aspx");
      assert.ok((await trailMapLink.boundingBox()).height >= 44);
      const mountainPhoto = mountainMedia.getByRole("img");
      await mountainPhoto.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".ski-intro-photo")?.naturalWidth > 0);
      const photoBox = await mountainPhoto.boundingBox();
      assert.ok(photoBox && photoBox.width > 216 && photoBox.width <= 288, `Unexpected landscape photo width: ${photoBox?.width}`);
      assert.ok(Math.abs(photoBox.width / photoBox.height - 4 / 3) < 0.01);
      assert.equal(await mountainMedia.locator("h2").count(), 0);
      assert.equal(await mountainMedia.locator("figcaption").count(), 0);
      await noOverflow();
      await mountainMedia.screenshot({ path: path.join(output, `${prefix}ski-media-${viewport.width}.png`), animations: "disabled" });
      const credits = page.locator(".ski-photo-credits");
      const license = credits.locator('a[href="https://creativecommons.org/licenses/by-sa/3.0"]');
      assert.equal(await license.isVisible(), false);
      await credits.getByText("Photo credits", { exact: true }).click();
      assert.equal(await license.isVisible(), true);
      await noOverflow();
      await page.goBack();
      await resortDirectory.getByRole("link", { name: "Ski Butternut", exact: true }).click();
      const portrait = page.locator(".ski-intro-photo");
      await portrait.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".ski-intro-photo")?.naturalWidth > 0);
      const portraitBox = await portrait.boundingBox();
      assert.ok(portraitBox && portraitBox.width >= 150 && portraitBox.height <= (mobile ? 240 : 272), `Unexpected portrait size: ${portraitBox?.width} by ${portraitBox?.height}`);
      assert.ok(Math.abs(portraitBox.width / portraitBox.height - 2 / 3) < 0.01);
      if (!mobile) {
        const actionRows = await page.locator(".ski-intro-copy .hero-actions > a").evaluateAll(links =>
          new Set(links.map(link => link.getBoundingClientRect().top)).size);
        assert.equal(actionRows, 1);
      }
      await noOverflow();
      await page.locator(".ski-intro-details").screenshot({ path: path.join(output, `${prefix}ski-butternut-${viewport.width}.png`), animations: "disabled" });
      await page.goBack();
      await resortDirectory.getByRole("link", { name: "Mount Sunapee", exact: true }).click();
      await page.waitForLoadState("load");
      assert.equal(await page.locator("h1").textContent(), "Boston to Mount Sunapee Ski Transportation");
      assert.equal(await page.locator(".ski-intro-photo").count(), 1);
      assert.equal(await page.locator(".ski-photo-credits").count(), 0);
      await noOverflow();
      await page.screenshot({ path: path.join(output, `${prefix}mount-sunapee-${viewport.width}.png`), animations: "disabled" });
      const apres = page.locator(".apres-spots");
      assert.deepEqual(await apres.getByRole("link").allTextContents(), ["Goosefeathers Pub", "Salt hill Shanty", "Bubba's Bar & Grille"]);
      assert.match(await apres.locator("li").first().textContent(), /Spruce Lodge/);
      assert.equal(await apres.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length), mobile ? 1 : 3);
      await apres.screenshot({ path: path.join(output, `${prefix}ski-apres-${viewport.width}.png`), animations: "disabled" });
      await page.locator(".resort-photo img").scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".resort-photo img").naturalWidth > 0);
      await page.getByRole("link", { name: "Estimate a day trip", exact: true }).click();
      await page.waitForURL((url) => url.searchParams.get("estimate") === "ski" && url.hash === "#pricing");
      const skiEstimate = page.locator("#estimateForm");
      assert.equal(await skiEstimate.locator('[name="tripType"]').inputValue(), "ski");
      assert.equal(await skiEstimate.locator('[name="stopLocation"]').inputValue(), "Mount Sunapee, Newbury, NH");
      assert.equal(await skiEstimate.locator('[name="returnToPickup"]').isChecked(), true);
      assert.equal(await skiEstimate.locator('[name="multiDay"]').isChecked(), false);
      await skiEstimate.locator('[name="miles"]').fill("204");
      await skiEstimate.locator('[name="hours"]').fill("10");
      await skiEstimate.locator('button[type="submit"]').click();
      assert.match(await page.locator("#estimateResult .estimate-price").textContent(), /\$[\d,]+ - \$[\d,]+/);

      await visit(origin + "/guides/ski-resorts/mount-sunapee/");
      await page.getByRole("link", { name: "Ask about overnight ski service" }).click();
      await page.waitForURL((url) => url.searchParams.get("service") === "overnight" && url.hash === "#quote");
      const overnightForm = page.locator("#quoteForm");
      assert.equal(await overnightForm.locator('[name="eventType"]').inputValue(), "ski");
      assert.equal(await overnightForm.locator('[name="customServices"][value="multi_day"]').isChecked(), true);
      assert.equal(await overnightForm.locator('[name="serviceEndDate"]').isVisible(), true);
      assert.equal(await overnightForm.locator('[name="notes"]').getAttribute("required"), "");
      assert.equal(await overnightForm.locator('[name="stopLocation"]').inputValue(), "Mount Sunapee, Newbury, NH");

      await visit(origin + "/guides/ski-resorts/mount-sunapee/");
      await page.getByRole("link", { name: "Request a day-trip quote" }).click();
      await page.waitForURL((url) => url.searchParams.get("service") === "day-trip" && url.hash === "#quote");
      assert.equal(await overnightForm.locator('[name="returnToPickup"]').isChecked(), true);
      assert.equal(await overnightForm.locator('[name="customServices"][value="multi_day"]').isChecked(), false);
      assert.equal(await overnightForm.locator('[name="stopLocation"]').inputValue(), "Mount Sunapee, Newbury, NH");
      console.log(`Ski directory, map, day-trip estimate, and overnight quote checked at ${viewport.width}px`);

      const landing = "/guides/ski-resorts/mount-sunapee/?utm_source=google&utm_medium=cpc&utm_campaign=winter-test&gclid=test-click";
      await visit(origin + landing);
      await noOverflow();
      await page.locator(".main-nav .nav-cta").evaluate((link) => link.click());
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
