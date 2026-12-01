import pricing from "../assets/quote-pricing.js";

const OWNER = "bostonpartyvan@gmail.com";
const ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";
const RESEND_BATCH_URL = "https://api.resend.com/emails/batch";
const wholeDollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});

function cleanText(value, max = 180) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function address(value) {
  return typeof value === "string" && value.length <= 180 ? cleanText(value) : "";
}

function clockMinutes(time) {
  if (typeof time !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function displayTime(minutes) {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

function readPlan(receipt) {
  const plan = receipt.ownerPlan;
  if (!plan || typeof plan.id !== "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(plan.id)) return null;
  if (!Array.isArray(plan.stops) || typeof plan.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(plan.date)) return null;
  const date = new Date(`${plan.date}T12:00:00Z`);
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== plan.date) return null;
  const pickupTime = clockMinutes(plan.pickupTime);
  const dropoffTime = clockMinutes(plan.dropoffTime);
  const services = Array.isArray(plan.services) ? plan.services : [];
  const stops = plan.stops.slice(0, 12).map((stop) => ({
    location: address(stop?.location),
    minutes: Number.isInteger(stop?.minutes) && stop.minutes >= 0 && stop.minutes <= 840 ? stop.minutes : null,
    main: stop?.main === true,
    startTime: stop?.main === true ? clockMinutes(stop.eventStart) : null,
  }));
  return {
    id: plan.id,
    name: cleanText(receipt.name, 100) || "Guest",
    email: cleanText(receipt.email, 254),
    event: cleanText(receipt.eventTypeLabel, 80) || "Private transportation",
    date: date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
    pickup: address(plan.pickup),
    dropoff: address(plan.dropoff),
    stops,
    tooManyStops: plan.tooManyStops === true || plan.stops.length > 11,
    unlocatedStop: plan.unlocatedStop === true || stops.some((stop) => !stop.location),
    custom: receipt.eventType === "shuttlehire" || services.some((service) => ["multi_day", "on_demand", "stay_on_island"].includes(service)),
    requestedMultiStop: services.includes("multi_stop"),
    durationMinutes: Number.isInteger(plan.durationHours) && plan.durationHours >= 3 && plan.durationHours <= 14
      ? plan.durationHours * 60 : null,
    scheduleMinutes: pickupTime !== null && dropoffTime !== null ? dropoffTime - pickupTime : null,
  };
}

function routeAddresses(plan) {
  const points = [plan.pickup, ...plan.stops.map(({ location }) => location)];
  if (points.at(-1) !== plan.dropoff) points.push(plan.dropoff);
  return points;
}

function routeWaypoint(location) {
  const letteredStreet = location.match(/^([0-9]+[a-z]?)\s+([a-z])\s+(?:st\.?|street)$/i);
  return { address: letteredStreet ? `${letteredStreet[1]} ${letteredStreet[2]} St, South Boston, MA` : location };
}

async function lookUpRoute(points, key) {
  const response = await fetch(ROUTES_URL, {
    method: "POST",
    signal: AbortSignal.timeout(6500),
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "routes.distanceMeters,routes.duration,geocodingResults",
    },
    body: JSON.stringify({
      origin: routeWaypoint(points[0]),
      destination: routeWaypoint(points.at(-1)),
      intermediates: points.slice(1, -1).map(routeWaypoint),
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_UNAWARE",
      regionCode: "US",
    }),
  });
  if (!response.ok) return { issue: "Google Maps could not calculate this route. Check the addresses and mileage manually." };

  const { routes, geocodingResults } = await response.json();
  const geocoded = [geocodingResults?.origin, ...(geocodingResults?.intermediates || []), geocodingResults?.destination];
  const preciseTypes = new Set(["street_address", "subpremise", "premise", "establishment", "point_of_interest", "airport", "transit_station", "intersection"]);
  if (geocoded.length !== points.length || geocoded.some((point) =>
    !point?.placeId || point.partialMatch || !point.type?.some((type) => preciseTypes.has(type)))) {
    return { issue: "Google Maps could not match every waypoint to a specific address or venue. Check the route manually." };
  }

  const route = routes?.[0];
  const seconds = typeof route?.duration === "string" && /^\d+(?:\.\d+)?s$/.test(route.duration)
    ? Number(route.duration.slice(0, -1)) : NaN;
  const miles = Math.ceil(route?.distanceMeters / 1609.344);
  const drivingMinutes = Math.max(1, Math.round(seconds / 60));
  if (!Number.isFinite(miles) || miles < 1 || miles > 600 || !Number.isFinite(seconds) || seconds <= 0 || drivingMinutes > 840) {
    return { issue: "The route did not return usable mileage and driving time within the estimator's range." };
  }
  return { miles, drivingMinutes };
}

async function estimateInquiry(plan, key) {
  if (plan.custom) return { issue: "Custom service: review the schedule and price manually." };
  if (!plan.pickup || !plan.dropoff || plan.unlocatedStop) return { issue: "The route is missing a pickup, stop, or final drop-off location." };
  if (plan.requestedMultiStop && !plan.stops.length) return { issue: "The customer requested multiple stops but did not list the locations." };
  const points = routeAddresses(plan);
  if (plan.tooManyStops || points.length > 12) return { issue: "More than 10 intermediate stops: review the mileage manually." };
  if (!points.some((point) => point.toLowerCase() !== plan.pickup.toLowerCase())) return { issue: "Add a destination or stop for a trip that returns to pickup." };
  if (!key) return { issue: "Server-side mileage lookup is not configured." };

  let route;
  try {
    route = await lookUpRoute(points, key);
  } catch {
    return { issue: "Google Maps lookup was unavailable. Check the route manually." };
  }
  if (route.issue) return route;

  const stopMinutes = plan.stops.reduce((sum, stop) => sum + (stop.minutes || 0), 0);
  const missingTimes = plan.stops.flatMap((stop, index) => stop.minutes === null ? [index + 1] : []);
  const plannedMinutes = route.drivingMinutes + stopMinutes;
  if (plan.scheduleMinutes !== null && plan.scheduleMinutes <= 0) {
    return { ...route, issue: "Pickup and drop-off times need review." };
  }
  if (plan.durationMinutes !== null && plan.scheduleMinutes !== null && plan.durationMinutes !== plan.scheduleMinutes) {
    return { ...route, issue: "Requested duration and the pickup-to-drop-off schedule differ." };
  }
  const knownMinutes = plan.durationMinutes ?? plan.scheduleMinutes;
  if (knownMinutes === null && missingTimes.length) {
    return { ...route, issue: `Total reserved time is unspecified, and stop duration is missing at stop(s) ${missingTimes.join(", ")}.` };
  }
  const reservedMinutes = knownMinutes ?? plannedMinutes;
  if (reservedMinutes < plannedMinutes || reservedMinutes > 840) {
    return { ...route, issue: "Driving and stop time do not fit the requested duration or the standard estimator's range." };
  }
  const share = pricing.drivingTier(route.drivingMinutes, reservedMinutes);
  const amount = pricing.estimateStandardQuote({
    hours: Math.ceil(reservedMinutes / 60), miles: route.miles, share,
    hasMultiStop: plan.requestedMultiStop || plan.stops.some((stop) => !stop.main),
  });
  return {
    ...route, share, reservedMinutes, standbyMinutes: reservedMinutes - route.drivingMinutes,
    amount, missingTimes, inferredTime: knownMinutes === null,
  };
}

function estimateMessages(plan, result) {
  const range = result.amount ? `${wholeDollars.format(result.amount.low)} to ${wholeDollars.format(result.amount.high)}` : "";
  const itinerary = [
    `Pickup: ${plan.pickup || "Not provided"}`,
    ...plan.stops.map((stop, index) => [
      `Stop ${index + 1}${stop.main ? " (main venue)" : ""}: ${stop.location || "Not provided"}`,
      stop.minutes === null ? "duration not given" : `${stop.minutes} min`,
      ...(stop.startTime !== null ? [`event starts ${displayTime(stop.startTime)}`] : []),
    ].join(" | ")),
    `Final drop-off: ${plan.dropoff || "Not provided"}`,
  ];
  const internal = [
    `${plan.name} <${plan.email}>`, `${plan.event} | ${plan.date}`, "", ...itinerary, "",
    ...(result.miles ? [`Google Maps: ${result.miles} driving miles, ${result.drivingMinutes} min driving (no live traffic).`] : []),
    ...(result.issue ? [`Needs review: ${result.issue}`, "No price or forward-ready quote generated."] : [
      `Suggested range: ${range}`,
      `${result.reservedMinutes} min planned or reserved; ${result.standbyMinutes} min standby; ${result.share}% driving rate.`,
      `Time source: ${result.inferredTime ? "driving time plus stop durations" : "customer's reserved time or schedule"}.`,
      ...(result.missingTimes.length ? ["Some stop durations were unspecified; used the total time provided."] : []),
      `Pricing: ${result.amount.reservedHours} billed hr at ${wholeDollars.format(result.amount.hourlyRate)}/hr, ${result.amount.mileageBand} banded miles, ${result.amount.additionalMiles} charged miles ($${result.amount.mileageCost.toFixed(2)}).`,
      `Additional-stop allowance: $${result.amount.multiStopAllowance}. No pickup-distance surcharge.`,
      "Internal estimate only. Review addresses, availability, and price before forwarding.",
    ]),
  ].join("\n");
  const messages = [{ subject: `${result.issue ? "Estimate needs review" : "Internal estimate"}: ${plan.event} | ${plan.name}`, text: internal }];
  if (range) {
    const firstName = plan.name.split(/\s+/)[0] || "there";
    messages.push({
      subject: `Quote draft: ${plan.event} | ${plan.date} | ${plan.name}`,
      text: [
        `Hi ${firstName},`, "",
        `Thanks for reaching out about transportation for your ${plan.event.toLowerCase()} on ${plan.date}. Based on the itinerary you shared, I'd estimate ${range} for ${result.amount.reservedHours} hours of private transportation for up to 14 passengers in our Mercedes-Benz Sprinter.`,
        "", "Let me know if the timing or route changes. I'll confirm availability and the final price before you book.",
        "", "Thanks,", "Andrew", "Boston Party Van",
      ].join("\n"),
    });
  }
  return messages;
}

export async function sendOwnerQuoteFollowup(receipt, clientIp, env, from) {
  const plan = readPlan(receipt);
  if (!plan || !clientIp || !env.QUOTE_FOLLOWUP_RATE_LIMIT) return;
  const { success } = await env.QUOTE_FOLLOWUP_RATE_LIMIT.limit({ key: clientIp });
  if (!success) return;

  const result = await estimateInquiry(plan, env.GOOGLE_MAPS_SERVER_KEY);
  const messages = estimateMessages(plan, result).map((message) => ({ ...message, from, to: [OWNER] }));
  const response = await fetch(RESEND_BATCH_URL, {
    method: "POST",
    signal: AbortSignal.timeout(6500),
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `bpv-quote-followup/${plan.id}`,
    },
    body: JSON.stringify(messages),
  });
  if (!response.ok) throw new Error(`Quote follow-up email failed (${response.status}).`);
}
