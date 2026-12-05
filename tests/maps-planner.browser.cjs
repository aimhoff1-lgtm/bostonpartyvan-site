const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium, webkit } = require("playwright");
const safari = process.env.BPV_TEST_ENGINE === "webkit";

const root = path.resolve(__dirname, "..");
const origin = "https://bpv-maps.test";
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp" };
const mapsSdk = `
  window.mapsRequests = { places: [], routes: [] };
  window.google = { maps: { importLibrary: async (name) => name === "places" ? {
    AutocompleteSessionToken: class {},
    AutocompleteSuggestion: {
      async fetchAutocompleteSuggestions(request) {
        window.mapsRequests.places.push(request.input);
        if (request.input === "Service down") throw Error("Lookup unavailable");
        if (request.input.toLowerCase() === "57 p st, south boston, ma") {
          return { suggestions: [{ placePrediction: { text: { toString: () => "57 P St, South Boston, MA" } } }] };
        }
        if (request.input.toLowerCase() === "td g") {
          return { suggestions: Array.from({ length: 5 }, (_, index) => ({
            placePrediction: { text: { toString: () => "TD result " + index } },
          })) };
        }
        if (!request.input.toLowerCase().startsWith("td gar")) return { suggestions: [] };
        return {
          suggestions: [{
            placePrediction: {
              text: { toString: () => "TD Garden, Legends Way, Boston, MA" },
              placeId: "mock-garden",
              toPlace: () => ({
                async fetchFields({ fields }) {
                  if (!fields.includes("formattedAddress")) throw Error("Missing address field");
                  this.formattedAddress = "100 Legends Way, Boston, MA 02114";
                  this.addressComponents = [{ types: ["street_number"] }];
                },
              }),
            },
          }],
        };
      },
    },
  } : { Route: {
    async computeRoutes(request) {
      window.mapsRequests.routes.push(request);
      if (request.origin === "Route unavailable") throw Error("No route");
      return { routes: [{ distanceMeters: 79500, durationMillis: 2160000 }] };
    },
  } } } };
  window.bpvMapsReady();
`;

async function dragSecondStopFirst(page, stops, mobile) {
  await stops.first().evaluate((row) => row.scrollIntoView({ block: "center" }));
  const handle = await stops.nth(1).locator("[data-reorder-stop]").boundingBox();
  const target = await stops.first().locator("[data-reorder-stop]").boundingBox();
  assert.ok(handle && target);
  const x = Math.round(handle.x + handle.width / 2);
  const from = Math.round(handle.y + handle.height / 2);
  const to = Math.round(target.y + target.height / 2);
  const changedOrder = () => page.waitForFunction(() =>
    document.querySelector('#quoteForm [name="stopLocation"]').value === "Second venue, Boston");
  if (mobile) {
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y === undefined ? [] : [{ x, y }],
    });
    await touch("touchStart", from);
    try {
      for (let i = 1; i <= 12; i++) await touch("touchMove", Math.round(from + (to - from) * i / 12));
      await changedOrder();
    } finally {
      await touch("touchEnd");
      await cdp.detach();
    }
  } else {
    await page.mouse.move(x, from);
    await page.mouse.down();
    try {
      await page.mouse.move(x, to, { steps: 12 });
      await changedOrder();
    } finally {
      await page.mouse.up();
    }
  }
}

async function checkManualQuote(page, intakes, mobile) {
  const quote = page.locator("#quoteForm");
  const pickup = quote.getByLabel("Pickup location", { exact: true });
  const addStop = quote.getByRole("button", { name: "Add stop", exact: true });
  const date = new Date(Date.now() + 70 * 86400000).toISOString().slice(0, 10);
  const submit = async (withStops) => {
    await quote.getByLabel("Full name").fill("BPV Browser Test");
    await quote.getByLabel("Email", { exact: true }).fill("test@example.com");
    await quote.getByLabel("Event type").selectOption("local");
    await quote.getByLabel("Event date").fill(date);
    await quote.getByLabel("Duration needed").selectOption("4");
    await pickup.fill("TD Garden");
    await page.getByRole("option", { name: "TD Garden, Legends Way, Boston, MA" }).waitFor();
    assert.equal(await addStop.isVisible(), true);
    assert.equal(await quote.locator("[data-stop]").count(), 0);
    if (withStops) {
      await pickup.press("Tab");
      if (mobile) await addStop.tap();
      else await addStop.click();
      const stops = quote.locator("[data-stop]");
      await stops.first().getByLabel("Stop location").fill("First venue, Boston");
      const stepUp = stops.first().getByRole("button", { name: "Increase stop time by 15 minutes" });
      const stepDown = stops.first().getByRole("button", { name: "Decrease stop time by 15 minutes" });
      assert.equal(await stepDown.isDisabled(), true);
      for (let i = 0; i < 5; i++) await stepUp.click();
      assert.equal(await stops.first().locator("output").textContent(), "1 hr 15 min");
      await stepDown.click();
      assert.equal(await stops.first().locator("output").textContent(), "1 hr 00 min");
      await stepUp.click();
      await addStop.click();
      await stops.nth(1).getByLabel("Stop location").fill("Second venue, Boston");
      await stops.first().getByRole("checkbox", { name: "Main venue" }).check();
      await stops.first().locator('[name="stopEventStart"]').fill("17:15");
      await stops.nth(1).getByRole("checkbox", { name: "Main venue" }).check();
      await stops.nth(1).locator('[name="stopEventStart"]').fill("18:30");
      assert.equal(await stops.first().getByRole("checkbox", { name: "Main venue" }).isChecked(), false);
      assert.equal(await stops.first().locator('[name="stopEventStart"]').isDisabled(), true);
      if (safari) await stops.nth(1).locator("[data-reorder-stop]").press("ArrowUp");
      else await dragSecondStopFirst(page, stops, mobile);
      assert.equal(await stops.first().getByRole("checkbox", { name: "Main venue" }).isChecked(), true);
      assert.equal(await stops.first().locator('[name="stopEventStart"]').inputValue(), "18:30");
      await stops.first().locator("[data-reorder-stop]").press("ArrowDown");
      assert.equal(await stops.nth(1).getByLabel("Stop location").inputValue(), "Second venue, Boston");
      await stops.nth(1).locator("[data-reorder-stop]").click();
      await stops.nth(1).getByRole("button", { name: "Move earlier" }).click();
    }
    const send = quote.getByRole("button", { name: "Send Quote Request" });
    if (mobile) await send.tap();
    else await send.click();
    await page.locator("#quoteSuccess.success").waitFor();
    assert.equal(intakes.at(-1)["Pickup location"], "TD Garden");
    assert.equal(intakes.at(-1).Duration, "4 hours");
    if (withStops) {
      assert.equal(intakes.at(-1)["Stop 1 (main venue)"], "Second venue, Boston | Main event starts 6:30 PM");
      assert.equal(intakes.at(-1)["Stop 2"], "First venue, Boston | 1 hr 15 min at stop");
    } else {
      assert.equal(intakes.at(-1)["Stop 1"], undefined);
    }
    assert.equal(await quote.locator("[data-stop]").count(), 0);
  };

  await submit(false);
  await submit(true);
  assert.equal(intakes.length, 2);
}

async function run(browser, viewport, enabled) {
  const mobile = viewport.width < 600;
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    const errors = [];
    const intakes = [];
    page.on("pageerror", (error) => errors.push(error.message));
    let mapsLoads = 0;
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === "formsubmit.co" && route.request().method() === "POST") {
        intakes.push(route.request().postDataJSON());
        return route.fulfill({ json: { success: true } });
      }
      if (url.origin === origin && url.pathname === "/api/quote-receipt") {
        return route.fulfill({ json: { success: true } });
      }
      if (url.hostname === "maps.googleapis.com" && url.pathname === "/maps/api/js") {
        mapsLoads++;
        if (mobile && mapsLoads === 1) return route.abort();
        return route.fulfill({ contentType: "text/javascript", body: mapsSdk });
      }
      if (url.origin !== origin) return route.fulfill({ body: "" });
      if (url.pathname === "/api/maps-config") {
        return route.fulfill({ json: enabled ? { enabled: true, key: "mock-public-browser-key" } : { enabled: false } });
      }
      const file = path.resolve(root, `.${url.pathname === "/" ? "/index.html" : url.pathname}`);
      if (!file.startsWith(root + path.sep)) return route.fulfill({ status: 404 });
      try {
        return route.fulfill({ body: await fs.readFile(file), contentType: mime[path.extname(file)] });
      } catch {
        return route.fulfill({ status: 404 });
      }
    });

    await page.goto(origin);
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    const quote = page.locator("#quoteForm");
    const pickup = quote.locator('[name="pickup"]');
    const routeControls = page.locator("[data-google-route]");
    if (!enabled) {
      assert.equal(await routeControls.isVisible(), false);
      await pickup.fill("TD Garden");
      assert.equal(await pickup.getAttribute("list"), null);
      assert.equal(await pickup.inputValue(), "TD Garden");
      assert.equal(mapsLoads, 0);
      console.log("No configuration: manual entry is available without a preset list");
      return;
    }

    await page.locator("[data-google-quote-notice]").waitFor();
    await pickup.focus();
    assert.equal(await pickup.getAttribute("list"), null);
    assert.equal(await page.getByRole("listbox", { name: "Location suggestions" }).isVisible(), false);
    assert.equal(mapsLoads, 0);
    if (mobile) {
      await pickup.fill("TD Ga");
      await page.waitForFunction(() => !document.querySelector('#quoteForm [name="pickup"]').hasAttribute("aria-autocomplete"));
      assert.equal(mapsLoads, 1);
      assert.equal(await pickup.inputValue(), "TD Ga");
    }
    await pickup.fill("TD G");
    await page.getByRole("option", { name: "TD result 4" }).waitFor();
    await pickup.fill("TD Garden");
    const prediction = page.getByRole("option", { name: "TD Garden, Legends Way, Boston, MA" });
    await prediction.waitFor();
    assert.equal(await page.getByRole("listbox", { name: "Location suggestions" }).getByRole("option").count(), 1);
    if (mobile) {
      assert.equal(await pickup.evaluate((el) => getComputedStyle(el).fontSize), "16px");
      await prediction.evaluate((option) => {
        const touch = { pointerType: "touch", pointerId: 89, isPrimary: true, bubbles: true, cancelable: true };
        option.dispatchEvent(new PointerEvent("pointerdown", touch));
        option.dispatchEvent(new PointerEvent("pointermove", { ...touch, clientY: 30 }));
        option.dispatchEvent(new PointerEvent("pointerup", { ...touch, clientY: 30 }));
      });
      assert.equal(await pickup.inputValue(), "TD Garden");
      assert.equal(await prediction.isVisible(), true);
      await prediction.tap();
    } else {
      await pickup.press("ArrowDown");
      await pickup.press("Enter");
    }
    await page.waitForFunction(() => document.querySelector('#quoteForm [name="pickup"]').value.startsWith("100 Legends"));
    await pickup.fill("57 p st");
    await page.getByRole("option", { name: "57 P St, South Boston, MA" }).waitFor();
    await pickup.fill("Service down");
    await page.waitForFunction(() => !document.querySelector('#quoteForm [name="pickup"]').hasAttribute("aria-autocomplete"));
    assert.equal(await pickup.getAttribute("list"), null);
    assert.equal(await pickup.inputValue(), "Service down");
    await checkManualQuote(page, intakes, mobile);

    const estimator = page.locator("#estimateForm");
    await estimator.locator('[name="tripType"]').selectOption("other");
    await estimator.locator("[data-estimate-route] summary").click();
    await estimator.locator('[name="pickup"]').fill("33 Arch Street, Boston, MA");
    await estimator.getByLabel("Final drop-off").fill("445 Hanover St, Boston, MA");
    await estimator.locator("[data-add-stop]").click();
    const stops = estimator.locator("[data-stop]");
    await stops.first().locator('[name="stopLocation"]').fill("TD Garden");
    await prediction.click();
    await page.waitForFunction(() => document.querySelector('#estimateForm [name="stopLocation"]').value.startsWith("100 Legends"));
    const mainEvent = stops.first().getByRole("checkbox", { name: "Main venue" });
    await mainEvent.check();
    assert.equal(await estimator.getByLabel("Final drop-off").isVisible(), true);
    await mainEvent.uncheck();
    assert.equal(await estimator.locator('[name="dropoff"]').inputValue(), "445 Hanover St, Boston, MA");
    assert.equal(await estimator.locator('[name="dropoff"]').isVisible(), true);
    await mainEvent.check();
    await estimator.locator("[data-add-stop]").click();
    const stop = stops.nth(1);
    await stop.locator('[name="stopLocation"]').fill("214 Charles St, Boston, MA");
    for (let i = 0; i < 6; i++) await stop.getByRole("button", { name: "Increase stop time by 15 minutes" }).click();
    await stop.locator("[data-reorder-stop]").press("ArrowUp");
    const button = estimator.getByRole("button", { name: "Get driving miles" });
    await button.click();
    await page.waitForFunction(() => document.querySelector('[name="miles"]').value === "50");
    const route = await page.evaluate(() => window.mapsRequests.routes.at(-1));
    assert.equal(route.origin, "33 Arch Street, Boston, MA");
    assert.equal(route.destination, "445 Hanover St, Boston, MA");
    assert.deepEqual(route.intermediates.map((stop) => stop.location), ["214 Charles St, Boston, MA", "places/mock-garden"]);
    assert.equal(route.routingPreference, "TRAFFIC_UNAWARE");
    assert.deepEqual(route.fields, ["distanceMeters", "durationMillis"]);
    assert.match(await estimator.locator("[data-pace-suggestion-text]").textContent(), /36 min on the road \(Google Maps\).*90 min/);
    const samePickup = estimator.getByRole("checkbox", { name: "Same as pickup location" });
    await samePickup.check();
    assert.equal(await estimator.getByLabel("Final drop-off").inputValue(), "33 Arch Street, Boston, MA");
    await button.click();
    await page.waitForFunction(() => document.querySelector('[name="miles"]').value === "50");
    assert.equal(await page.evaluate(() => window.mapsRequests.routes.at(-1).destination), route.origin);
    await estimator.locator('[name="hours"]').fill("5");
    assert.equal(await page.evaluate(() => window.mapsRequests.routes.length), 2);
    await estimator.locator('[name="pickup"]').fill("Route unavailable");
    assert.equal(await estimator.locator('[name="miles"]').inputValue(), "");
    await button.click();
    await page.getByText("Driving miles are unavailable. You can still enter mileage manually.").waitFor();
    await estimator.locator('[name="miles"]').fill("24");
    assert.equal(await estimator.evaluate((el) => el.checkValidity()), true);
    assert.equal(mapsLoads, mobile ? 2 : 1);
    assert.deepEqual(errors, []);
    console.log(`${viewport.width}px: suggestions, manual quote submission, optional stops, ordered mileage, and driving-time estimate passed`);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = safari ? await webkit.launch() : await chromium.launch({ channel: "chrome", headless: true });
  try {
    await run(browser, { width: 1440, height: 900 }, false);
    await run(browser, { width: 1440, height: 900 }, true);
    await run(browser, { width: 390, height: 844 }, true);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
