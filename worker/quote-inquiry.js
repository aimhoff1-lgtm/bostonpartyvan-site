const INBOX = "bostonpartyvan@gmail.com";
const DEFAULT_FROM = "Boston Party Van <bookings@bostonpartyvan.com>";
const MAX_BYTES = 64 * 1024;
const DELIVERY_TIMEOUT_MS = 5000;
const FIELD_NAMES = new Set([
  "Name", "Email", "Phone", "Preferred contact method", "Best time to reach them",
  "Trip type", "Guest count", "Event date", "Pickup time", "Pickup location",
  "Duration", "Final drop-off", "Same as pickup location", "Drop-off time",
  "Shuttle service term", "Expected shuttle schedule", "Trip menu selection",
  "Custom service requests", "Service end date", "Island", "On-call availability window",
  "Game-day plan", "Sports venue", "Other venue", "Route and service details",
  "Lead source", "First landing page", "Latest landing page", "Referring page", "Google Ads click ID",
]);

function result(status, error) {
  return Response.json(error ? { success: false, error } : { success: true }, {
    status, headers: { "Cache-Control": "no-store" },
  });
}

async function readInquiry(request) {
  if (!request.body || Number(request.headers.get("Content-Length")) > MAX_BYTES) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let content = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) {
        await reader.cancel();
        return null;
      }
      content += decoder.decode(value, { stream: true });
    }
    return JSON.parse(content + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function handleQuoteInquiry(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin || origin !== new URL(request.url).origin || origin !== "https://www.bostonpartyvan.com") {
    return result(403, "invalid_origin");
  }
  if (request.headers.get("Content-Type")?.split(";")[0].trim() !== "application/json") {
    return result(415, "invalid_inquiry");
  }

  const inquiry = await readInquiry(request);
  if (!inquiry || typeof inquiry !== "object" || Array.isArray(inquiry) || inquiry._honey) {
    return result(400, "invalid_inquiry");
  }
  const fields = Object.entries(inquiry)
    .filter(([label, value]) => typeof value === "string"
      && (FIELD_NAMES.has(label) || /^Stop [1-9][0-9]?( \(main venue\))?$/.test(label)))
    .map(([label, value]) => [label, value.trim()])
    .filter(([, value]) => value);
  const data = Object.fromEntries(fields);
  if (!data.Name || !data["Trip type"] || !data["Event date"] || !data["Pickup location"]
      || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.Email || "")
      || data.Email.length > 254) {
    return result(400, "invalid_inquiry");
  }

  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip || !env.QUOTE_INQUIRY_RATE_LIMIT || !env.RESEND_API_KEY) {
    console.error("Quote inquiry delivery is not configured.");
    return result(503, "delivery_unavailable");
  }
  const { success } = await env.QUOTE_INQUIRY_RATE_LIMIT.limit({ key: ip });
  if (!success) return result(429, "too_many_requests");

  const subject = `New Quote Request - ${data.Name} - ${data["Trip type"]}`
    .replace(/[\r\n]+/g, " ").slice(0, 200);
  const email = JSON.stringify({
    from: env.RESEND_FROM_EMAIL || DEFAULT_FROM,
    to: [INBOX],
    reply_to: data.Email,
    subject,
    text: fields.map(([label, value]) => `${label}: ${value}`).join("\n\n"),
  });

  // A retry after a timeout must not send a second copy of the same inquiry.
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email));
  const key = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const signal = AbortSignal.timeout(DELIVERY_TIMEOUT_MS);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `bpv-inquiry/${key}`,
      },
      body: email,
      signal,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      console.error("Quote inquiry delivery failed:", response.status);
      return response.status === 409 && error?.name === "concurrent_idempotent_requests"
        ? result(504, "delivery_unconfirmed")
        : result(502, "delivery_unavailable");
    }
    const accepted = await response.json();
    return accepted?.id ? result(200) : result(502, "delivery_unavailable");
  } catch {
    return signal.aborted ? result(504, "delivery_unconfirmed") : result(502, "delivery_unavailable");
  }
}
