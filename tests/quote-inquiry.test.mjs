import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";
import pricing from "../assets/quote-pricing.js";

const site = "https://www.bostonpartyvan.com";
const fields = {
  Name: "Jordan Demo",
  Email: "guest@example.com",
  "Trip type": "Ski Trip",
  "Guest count": "12",
  "Event date": "Friday, December 18, 2026",
  "Pickup location": "Boston",
  "Final drop-off": "Boston",
  "Stop 1 (main venue)": "Wachusett Mountain | 4 hr at stop",
};

function post(data = fields, { path = "quote-inquiry", origin = site, env = {} } = {}) {
  return worker.fetch(new Request(`${site}/api/${path}`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.9" },
    body: JSON.stringify(data),
  }), {
    RESEND_API_KEY: "resend-test-key",
    QUOTE_INQUIRY_RATE_LIMIT: { async limit({ key }) {
      assert.equal(key, "192.0.2.9");
      return { success: true };
    } },
    ...env,
  });
}

test("public estimator rates are unchanged", () => {
  const sample = pricing.estimateStandardQuote({ hours: 4, miles: 60, share: 50 });
  assert.deepEqual([Math.round(sample.low), Math.round(sample.high)], [512, 567]);
  assert.equal(pricing.estimateStandardQuote({ hours: 4, miles: 40, share: 50 }).mileageCost, 0);
  assert.equal(pricing.estimateStandardQuote({ hours: 4, miles: 41, share: 50 }).mileageCost, 11.25);
  assert.equal(pricing.estimateStandardQuote({ hours: 4, miles: 41, share: 50, hasMultiStop: true }).multiStopAllowance, 35);
});

test("an inquiry makes one owner-only email request and can be retried without duplicate mail", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, headers: options.headers, email: JSON.parse(options.body) });
    return Response.json({ id: "accepted-email" });
  });
  const input = { ...fields, _cc: "someone@example.com", to: "someone@example.com", ownerPlan: { fake: true } };
  assert.deepEqual(await (await post(input)).json(), { success: true });
  assert.equal(calls.length, 1);
  const [call] = calls;
  assert.equal(call.url, "https://api.resend.com/emails");
  assert.deepEqual(call.email.to, ["bostonpartyvan@gmail.com"]);
  assert.equal(call.email.reply_to, fields.Email);
  assert.match(call.email.subject, /^New Quote Request - Jordan Demo - Ski Trip$/);
  assert.match(call.email.text, /Stop 1 \(main venue\): Wachusett Mountain \| 4 hr at stop/);
  assert.doesNotMatch(call.email.text, /someone@example\.com|ownerPlan|_cc/);
  assert.match(call.headers["Idempotency-Key"], /^bpv-inquiry\/[a-f0-9]{64}$/);
  await post(input);
  await post({ ...input, "Guest count": "13" });
  assert.equal(calls[1].headers["Idempotency-Key"], call.headers["Idempotency-Key"]);
  assert.notEqual(calls[2].headers["Idempotency-Key"], call.headers["Idempotency-Key"]);
});

test("bad origin, invalid fields, disabled receipt, and rate limit never send email", async (t) => {
  const send = t.mock.method(globalThis, "fetch", async () => Response.json({ id: "should-not-send" }));
  assert.equal((await post(fields, { origin: "https://example.com" })).status, 403);
  assert.equal((await post({ ...fields, Email: "bad@example.com\nTo: victim@example.com" })).status, 400);
  assert.equal((await post({ ...fields, "Route and service details": "x".repeat(65536) })).status, 400);
  assert.equal((await post(fields, { path: "quote-receipt" })).status, 410);
  assert.equal((await post(fields, { env: { RESEND_API_KEY: null } })).status, 503);
  assert.equal((await post(fields, { env: { QUOTE_INQUIRY_RATE_LIMIT: { async limit() {
    return { success: false };
  } } } })).status, 429);
  assert.equal(send.mock.callCount(), 0);
});

test("provider rejection or a response without an acceptance ID fails the request", async (t) => {
  const responses = [Response.json({}, { status: 500 }), Response.json({}), Response.json({
    name: "concurrent_idempotent_requests",
  }, { status: 409 })];
  t.mock.method(globalThis, "fetch", async () => responses.shift());
  for (const status of [502, 502, 504]) {
    const response = await post();
    assert.equal(response.status, status);
    assert.equal((await response.json()).success, false);
  }
});

test("provider timeout is bounded and never reports success", async (t) => {
  t.mock.method(AbortSignal, "timeout", (ms) => {
    assert.equal(ms, 5000);
    return AbortSignal.abort();
  });
  t.mock.method(globalThis, "fetch", async (_url, { signal }) => signal.throwIfAborted());
  const response = await post();
  assert.equal(response.status, 504);
  assert.deepEqual(await response.json(), { success: false, error: "delivery_unconfirmed" });
});
