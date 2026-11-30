const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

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

async function checkManualQuote(page, intakes, mobile) {
  const quote = page.locator("#quoteForm");
  const pickup = quote.getByLabel("Pickup area or address");
  const summary = quote.locator("[data-quote-itinerary] summary");
  const date = new Date(Date.now() + 70 * 86400000).toISOString().slice(0, 10);
  const submit = async (withStops) => {
    await quote.getByLabel("Full name").fill("BPV Browser Test");
    await quote.getByLabel("Email", { exact: true }).fill("test@example.com");
    await quote.getByLabel("Event type").selectOption("local");
    await quote.getByLabel("Event date").fill(date);
    await quote.getByLabel("Duration needed").selectOption("4");
    await pickup.fill("TD Garden");
    await page.getByRole("option", { name: "TD Garden, Legends Way, Boston, MA" }).waitFor();
    assert.equal(await quote.locator("[data-add-stop]").isVisible(), false);
    if (withStops) {
      if (mobile) await summary.tap();
      else await summary.click();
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
      await quote.getByRole("button", { name: "+ Add stop", exact: true }).click();
      await stops.nth(1).getByLabel("Stop location").fill("Second venue, Boston");
      await stops.first().getByRole("button", { name: "Main event", exact: true }).click();
      await stops.nth(1).getByRole("button", { name: "Main event", exact: true }).click();
      assert.equal(await stops.first().getByRole("button", { name: "Main event", pressed: false }).count(), 1);
      await summary.click();
      assert.equal(await stops.first().isVisible(), false);
    }
    const send = quote.getByRole("button", { name: "Send Quote Request" });
    if (mobile) await send.tap();
    else await send.click();
    await page.locator("#quoteSuccess.success").waitFor();
    assert.equal(intakes.at(-1)["Pickup location"], "TD Garden");
    assert.equal(intakes.at(-1).Duration, "4 hours");
    if (withStops) {
      assert.match(intakes.at(-1)["Stop 1"], /^First venue, Boston.*1 hr 15 min/);
      assert.equal(intakes.at(-1)["Stop 2 (main event)"], "Second venue, Boston");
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
      assert.equal(await pickup.getAttribute("list"), "ride-locations");
      assert.equal(await pickup.inputValue(), "TD Garden");
      assert.equal(mapsLoads, 0);
      console.log("No configuration: built-in suggestions and manual entry remain available");
      return;
    }

    await page.locator("[data-google-quote-notice]").waitFor();
    assert.equal(mapsLoads, 0);
    await pickup.fill("TD Garden");
    const prediction = page.getByRole("option", { name: "TD Garden, Legends Way, Boston, MA" });
    await prediction.waitFor();
    if (mobile) {
      await prediction.tap();
    } else {
      await pickup.press("ArrowDown");
      await pickup.press("Enter");
    }
    await page.waitForFunction(() => document.querySelector('#quoteForm [name="pickup"]').value.startsWith("100 Legends"));
    await pickup.fill("Service down");
    await page.waitForFunction(() => document.querySelector('#quoteForm [name="pickup"]').getAttribute("list") === "ride-locations");
    assert.equal(await pickup.inputValue(), "Service down");
    await checkManualQuote(page, intakes, mobile);

    const estimator = page.locator("#estimateForm");
    await estimator.locator('[name="tripType"]').selectOption("other");
    await estimator.locator(".segment-option").filter({ hasText: "Round trip" }).click();
    await estimator.locator("[data-estimate-route] summary").click();
    await estimator.locator('[name="pickup"]').fill("33 Arch Street, Boston, MA");
    await estimator.locator('[name="dropoff"]').fill("Unused simple destination");
    await estimator.locator('[name="finalDropoff"]').fill("445 Hanover St, Boston, MA");
    await estimator.locator("[data-add-stop]").click();
    const stops = estimator.locator("[data-stop]");
    await stops.first().locator('[name="stopLocation"]').fill("TD Garden");
    await prediction.click();
    await page.waitForFunction(() => document.querySelector('#estimateForm [name="stopLocation"]').value.startsWith("100 Legends"));
    const mainEvent = stops.first().getByRole("button", { name: "Main event", exact: true });
    await mainEvent.click();
    assert.equal(await estimator.locator('[name="dropoff"]').isVisible(), false);
    await mainEvent.click();
    assert.equal(await estimator.locator('[name="dropoff"]').inputValue(), "Unused simple destination");
    assert.equal(await estimator.locator('[name="dropoff"]').isVisible(), true);
    await mainEvent.click();
    await estimator.locator("[data-add-stop]").click();
    const stop = stops.nth(1);
    await stop.locator('[name="stopLocation"]').fill("214 Charles St, Boston, MA");
    for (let i = 0; i < 6; i++) await stop.getByRole("button", { name: "Increase stop time by 15 minutes" }).click();
    const button = estimator.getByRole("button", { name: "Get driving miles" });
    await button.click();
    await page.waitForFunction(() => document.querySelector('[name="miles"]').value === "50");
    assert.equal(await estimator.locator('[name="totalRouteMiles"]').isChecked(), true);
    const route = await page.evaluate(() => window.mapsRequests.routes.at(-1));
    assert.equal(route.origin, "33 Arch Street, Boston, MA");
    assert.equal(route.destination, "445 Hanover St, Boston, MA");
    assert.deepEqual(route.intermediates.map((stop) => stop.location), ["places/mock-garden", "214 Charles St, Boston, MA"]);
    assert.equal(route.routingPreference, "TRAFFIC_UNAWARE");
    assert.deepEqual(route.fields, ["distanceMeters", "durationMillis"]);
    assert.match(await estimator.locator("[data-pace-suggestion-text]").textContent(), /36 min on the road \(Google Maps\).*90 min/);
    await estimator.locator('[name="hours"]').fill("5");
    assert.equal(await page.evaluate(() => window.mapsRequests.routes.length), 1);
    await estimator.locator('[name="pickup"]').fill("Route unavailable");
    assert.equal(await estimator.locator('[name="miles"]').inputValue(), "");
    await button.click();
    await page.getByText("Driving miles are unavailable. You can still enter mileage manually.").waitFor();
    await estimator.locator('[name="miles"]').fill("24");
    assert.equal(await estimator.evaluate((el) => el.checkValidity()), true);
    assert.equal(mapsLoads, 1);
    assert.deepEqual(errors, []);
    console.log(`${viewport.width}px: suggestions, manual quote submission, optional stops, ordered mileage, and driving-time estimate passed`);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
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
