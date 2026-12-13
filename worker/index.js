import { handleEventApi } from "./event-bookings.js";
import { handleQuoteInquiry } from "./quote-inquiry.js";

const LEGACY_REDIRECTS = new Map([
  ["/boston/group-rides", "/boston/party-bus-6-to-14-passengers/"],
  ["/boston/group-rides/", "/boston/party-bus-6-to-14-passengers/"],
]);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.hostname === "bostonpartyvan.com") {
      url.hostname = "www.bostonpartyvan.com";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    const legacyDestination = LEGACY_REDIRECTS.get(url.pathname);
    if (legacyDestination) {
      url.pathname = legacyDestination;
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/api/quote-inquiry" && request.method === "POST") {
      return handleQuoteInquiry(request, env);
    }
    if (url.pathname === "/api/quote-receipt" && request.method === "POST") {
      return Response.json({ success: false }, { status: 410 });
    }
    if (url.pathname === "/api/maps-config" && request.method === "GET") {
      const key = env.GOOGLE_MAPS_BROWSER_KEY;
      return Response.json(
        typeof key === "string" && /^AIza[\w-]{35}$/.test(key) ? { enabled: true, key } : { enabled: false },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const eventApiResponse = await handleEventApi(request, env, ctx, url);
    if (eventApiResponse) return eventApiResponse;

    return env.ASSETS.fetch(request);
  },
};
