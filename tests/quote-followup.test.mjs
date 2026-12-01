import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";
import pricing from "../assets/quote-pricing.js";

const site = "https://www.bostonpartyvan.com";
const recipient = "bostonpartyvan@gmail.com";
const example = {
  name: "Jordan Demo", email: "guest@example.com",
  eventType: "holiday", eventTypeLabel: "Holiday Party", tripDirection: "roundTrip",
  ownerPlan: {
    id: "3e6da1a8-77f8-4105-8357-3f69c96ba3bf",
    date: "2026-12-18", pickup: "57 P St", dropoff: "57 P St",
    stops: [{ location: "Holiday venue, Boston, MA", minutes: 120, main: true, eventStart: "17:30" }],
    durationHours: 4,
  },
};

async function exercise(t, {
  change, routeStatus = 200, partialMatch = false, allowed = true, enabled = true, origin = site,
  intake, intakeAllowed = true, formSubmit = () => Response.json({ success: "true" }),
} = {}) {
  const receipt = structuredClone(example);
  change?.(receipt);
  const calls = [];
  const waypoint = (id) => ({ placeId: id, type: ["street_address"] });
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body, headers: init.headers });
    if (url.startsWith("https://formsubmit.co/")) {
      assert.equal(init.redirect, "manual");
      return formSubmit();
    }
    if (url.startsWith("https://routes.googleapis.com/")) {
      return Response.json({
        routes: [{ distanceMeters: 96560, duration: "7200s" }],
        geocodingResults: {
          origin: { ...waypoint("pickup"), partialMatch }, destination: waypoint("end"),
          intermediates: body.intermediates.map((stop, index) => waypoint(`stop-${index}`)),
        },
      }, { status: routeStatus });
    }
    return Response.json({ id: "internal-delivery-test" });
  });
  const tasks = [];
  const endpoint = intake ? "/api/quote-inquiry" : "/api/quote-receipt";
  const response = await worker.fetch(new Request(`${site}${endpoint}`, {
    method: "POST", headers: { Origin: origin, "CF-Connecting-IP": "192.0.2.9" },
    body: JSON.stringify(intake ? { intake, receipt } : receipt),
  }), {
    RESEND_API_KEY: "resend-test-key", GOOGLE_MAPS_SERVER_KEY: "routes-test-key",
    QUOTE_FOLLOWUP_ENABLED: String(enabled),
    QUOTE_INTAKE_RATE_LIMIT: { async limit({ key }) {
      assert.equal(key, "192.0.2.9");
      return { success: intakeAllowed };
    } },
    QUOTE_FOLLOWUP_RATE_LIMIT: { async limit({ key }) {
      assert.equal(key, "192.0.2.9");
      return { success: allowed };
    } },
  }, { waitUntil: (task) => tasks.push(task) });
  await Promise.all(tasks);
  return { calls, response };
}

test("shared estimator matches the approved sample and includes exactly 40 miles", () => {
  const sample = pricing.estimateStandardQuote({ hours: 4, miles: 60, share: 50 });
  assert.deepEqual([Math.round(sample.low), Math.round(sample.high)], [512, 567]);
  assert.equal(pricing.estimateStandardQuote({ hours: 4, miles: 40, share: 50 }).mileageCost, 0);
  assert.equal(pricing.estimateStandardQuote({ hours: 4, miles: 41, share: 50 }).mileageCost, 11.25);
  assert.equal(pricing.estimateStandardQuote({ hours: 4, miles: 41, share: 50, hasMultiStop: true }).multiStopAllowance, 35);
});

test("price reaches only the owner; the customer still receives an unpriced confirmation", async (t) => {
  const { calls, response } = await exercise(t);
  assert.deepEqual(await response.json(), { success: true });
  const receipt = calls.find((call) => call.url === "https://api.resend.com/emails").body;
  assert.deepEqual(receipt.to, ["guest@example.com"]);
  assert.doesNotMatch(receipt.text, /\$|512|567/);
  const batch = calls.find((call) => call.url.endsWith("/emails/batch"));
  assert.match(batch.headers["Idempotency-Key"], /^bpv-quote-followup\//);
  assert.deepEqual(batch.body.map((email) => email.to), [[recipient], [recipient]]);
  const [estimate, draft] = batch.body;
  assert.match(estimate.text, /120 min driving.*\n.*\$512 to \$567.*\n.*120 min standby; 50%/);
  assert.match(estimate.text, /20 charged miles \(\$45\.00\)/);
  assert.match(estimate.text, /event starts 5:30 PM/);
  assert.match(draft.text, /Hi Jordan,.*\n\n.*Friday, December 18, 2026.*\$512 to \$567/);
  assert.doesNotMatch(draft.text, /hourly|tier|surcharge|internal math|\$45/);
});

test("Google receives ordered route locations but no contact, booking, or pricing details", async (t) => {
  const { calls } = await exercise(t, { change(receipt) {
    receipt.ownerPlan.stops.unshift({ location: "Dinner stop", minutes: 0, main: false });
    receipt.ownerPlan.stops.push({ location: "Photo stop", minutes: 0, main: false });
    receipt.ownerPlan.dropoff = "Final hotel";
  } });
  const route = calls.find((call) => call.url.startsWith("https://routes.googleapis.com/"));
  assert.deepEqual(route.body, {
    origin: { address: "57 P St, South Boston, MA" }, destination: { address: "Final hotel" },
    intermediates: [{ address: "Dinner stop" }, { address: "Holiday venue, Boston, MA" }, { address: "Photo stop" }],
    travelMode: "DRIVE", routingPreference: "TRAFFIC_UNAWARE", regionCode: "US",
  });
  const [estimate] = calls.find((call) => call.url.endsWith("/emails/batch")).body;
  assert.match(estimate.text, /Additional-stop allowance: \$35/);
});

test("a complete stop list can estimate reserved time without an entered duration", async (t) => {
  const { calls } = await exercise(t, { change(receipt) { receipt.ownerPlan.durationHours = null; } });
  const [estimate, draft] = calls.find((call) => call.url.endsWith("/emails/batch")).body;
  assert.match(estimate.text, /driving time plus stop durations/);
  assert.match(draft.text, /\$512 to \$567/);
});

test("missing stop time, conflicting schedules, partial addresses, and lookup errors do not generate a price", async (t) => {
  const cases = [
    { change(receipt) { receipt.ownerPlan.durationHours = null; receipt.ownerPlan.stops[0].minutes = null; }, issue: /stop duration is missing/ },
    { change(receipt) { receipt.ownerPlan.durationHours = 3; }, issue: /do not fit/ },
    { partialMatch: true, issue: /specific address or venue/ },
    { routeStatus: 503, issue: /could not calculate/ },
    { change(receipt) { receipt.ownerPlan.services = ["multi_day"]; }, issue: /Custom service/ },
  ];
  for (const { issue, ...options } of cases) {
    const { calls, response } = await exercise(t, options);
    assert.ok(response.ok);
    const [review, ...rest] = calls.find((call) => call.url.endsWith("/emails/batch")).body;
    assert.deepEqual(rest, []);
    assert.deepEqual(review.to, [recipient]);
    assert.match(review.subject, /needs review/i);
    assert.match(review.text, issue);
    assert.doesNotMatch(review.text, /\$\d/);
  }
});

test("disabled or rate-limited owner emails do not interfere with the customer confirmation", async (t) => {
  for (const options of [{ enabled: false }, { allowed: false }]) {
    const { calls, response } = await exercise(t, options);
    assert.ok(response.ok);
    assert.deepEqual(calls.map((call) => call.url), ["https://api.resend.com/emails"]);
  }
});

const intake = {
  Name: "Jordan Demo", Email: "guest@example.com", "Trip type": "Holiday Party",
  "Event date": "Friday, December 18, 2026", "Pickup location": "57 P St", "Pickup time": "3:30 PM",
  "Stop 1 (main venue)": "Holiday venue, Boston, MA | Main event starts 5:30 PM | 2 hr at stop",
  "Stop 2": "Quick stop, Boston, MA | 0 min at stop", "Final drop-off": "57 P St",
  "Same as pickup location": "Yes", "Guest count": "12", Duration: "4 hours",
  "Route and service details": "One luggage bag", "Preferred contact method": "Email",
};

test("one accepted inquiry forwards the new fields and starts both price emails plus the unpriced receipt", async (t) => {
  const { calls, response } = await exercise(t, {
    intake: { ...intake, _cc: "untrusted@example.com", _autoresponse: "bad draft", "Suggested range": "$12" },
    change(receipt) { receipt.email = "untrusted@example.com"; },
  });
  assert.deepEqual(await response.json(), { success: true });
  const submissions = calls.filter((call) => call.url.startsWith("https://formsubmit.co/ajax/"));
  assert.equal(submissions.length, 1);
  assert.deepEqual(submissions[0].body, {
    ...intake,
    _subject: "New Quote Request - Jordan Demo - Holiday Party", _template: "table", _captcha: "false",
    _cc: recipient, _replyto: intake.Email,
  });
  assert.equal(submissions[0].headers.Origin, site);
  const receipt = calls.find((call) => call.url.endsWith("/emails"));
  assert.deepEqual(receipt.body.to, [intake.Email]);
  assert.doesNotMatch(receipt.body.text, /\$\d/);
  const pricingEmails = calls.find((call) => call.url.endsWith("/emails/batch")).body;
  assert.equal(pricingEmails.length, 2);
  for (const email of pricingEmails) {
    assert.deepEqual(email.to, [recipient]);
    assert.equal(email.cc, undefined);
    assert.equal(email.bcc, undefined);
  }
  assert.match(pricingEmails[0].text, /No pickup-distance surcharge/);
});

test("unconfirmed intake is not retried or falsely acknowledged", async (t) => {
  for (const [formSubmit, status, code] of [
    [() => { throw new DOMException("timeout", "TimeoutError"); }, 504, "intake_timeout"],
    [() => Response.json({ success: false, message: "Activation required" }), 503, "intake_unavailable"],
    [() => Response.json({ success: false }, { status: 502 }), 502, "intake_failed"],
    [() => Response.redirect("https://formsubmit.co/"), 502, "intake_failed"],
  ]) {
    const { calls, response } = await exercise(t, { intake, formSubmit });
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), { success: false, code });
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /^https:\/\/formsubmit\.co\//);
  }
});

test("disallowed, rate-limited and invalid requests cannot start email delivery", async (t) => {
  for (const [options, status] of [
    [{ intake, origin: "https://untrusted.example" }, 403],
    [{ intake, intakeAllowed: false }, 429],
    [{ intake: { ...intake, Email: "one@example.com,two@example.com" } }, 400],
  ]) {
    const { calls, response } = await exercise(t, options);
    assert.equal(response.status, status);
    assert.deepEqual(calls, []);
  }
});
