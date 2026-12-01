const FORMSUBMIT_URL = "https://formsubmit.co/ajax/902c76a22ec98900ac487ed64bc69c35";
const INTAKE_COPY = "bostonpartyvan@gmail.com";
const MAX_REQUEST_BYTES = 48 * 1024;
const INTAKE_FIELDS = new Set([
  "Name", "Email", "Phone", "Preferred contact method", "Best time to reach them",
  "Trip type", "Guest count", "Event date", "Pickup time", "Pickup location", "Duration",
  "Final drop-off", "Same as pickup location", "Drop-off time", "Shuttle service term",
  "Expected shuttle schedule", "Trip menu selection", "Custom service requests", "Service end date",
  "Island", "On-call availability window", "Game-day plan", "Sports venue", "Other venue",
  "Route and service details", "Lead source", "First landing page", "Latest landing page",
  "Referring page", "Google Ads click ID",
]);

function failure(status, code = "intake_failed") {
  return Response.json({ success: false, code }, { status });
}

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

export async function submitQuoteIntake(request, env, origin) {
  const ip = request.headers.get("CF-Connecting-IP");
  if (!env.QUOTE_INTAKE_RATE_LIMIT || !ip) return failure(503);
  const { success } = await env.QUOTE_INTAKE_RATE_LIMIT.limit({ key: ip });
  if (!success) return failure(429);
  if (Number(request.headers.get("Content-Length")) > MAX_REQUEST_BYTES) return failure(413);

  let submission;
  try {
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > MAX_REQUEST_BYTES) return failure(413);
    submission = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return failure(400);
  }
  if (!isObject(submission?.intake) || !isObject(submission?.receipt)) return failure(400);

  const fields = Object.fromEntries(Object.entries(submission.intake).filter(([key, value]) =>
    typeof value === "string" && (INTAKE_FIELDS.has(key) || /^Stop [1-9]\d*(?: \(main venue\))?$/.test(key))));
  const email = fields.Email?.trim();
  const name = fields.Name?.trim();
  const trip = fields["Trip type"]?.trim();
  if (!name || !trip || !fields["Event date"] || !fields["Pickup location"] ||
      !email || email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    return failure(400);
  }

  try {
    const response = await fetch(FORMSUBMIT_URL, {
      method: "POST",
      redirect: "manual",
      signal: AbortSignal.timeout(28000),
      headers: { "Content-Type": "application/json", Accept: "application/json", Origin: origin, Referer: `${origin}/` },
      body: JSON.stringify({
        ...fields,
        _subject: `New Quote Request - ${name} - ${trip}`.replace(/[\r\n]+/g, " ").slice(0, 240),
        _template: "table",
        _captcha: "false",
        _cc: INTAKE_COPY,
        _replyto: email,
      }),
    });
    if (!response.ok) {
      console.warn("FormSubmit returned an error status", response.status);
      return failure(502);
    }
    const result = await response.json();
    if (String(result?.message || "").toLowerCase().includes("activation")) return failure(503, "intake_unavailable");
    if (result?.success !== true && result?.success !== "true") {
      console.warn("FormSubmit did not acknowledge the quote intake");
      return failure(502);
    }
  } catch (error) {
    // Do not retry automatically: FormSubmit may have accepted the request before timing out.
    console.warn("FormSubmit request did not complete", error.name);
    if (error.name === "TimeoutError" || error.name === "AbortError") return failure(504, "intake_timeout");
    return failure(502);
  }

  return { ...submission.receipt, name, email, eventTypeLabel: trip };
}
