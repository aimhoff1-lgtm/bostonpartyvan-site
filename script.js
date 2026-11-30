const SITE_CONFIG = {
  // Restore the archived deal cards and promotion rules together when ready.
  specialOffersEnabled: false,
  // Analytics reporting for estimate and quote demand by trip type.
  ga4MeasurementId: "G-3Q3CBMKWZP",
  // Google Ads tag for the Boston Party Van account.
  googleAdsId: "AW-18371382829",
  googleAdsQuoteConversionLabel: "wuR8CJecitwcEK2clLhE",
  googleAdsEstimateConversionLabel: "2VhmCPb11dwcEK2clLhE",
};

const SPECIAL_OFFERS_ENABLED = SITE_CONFIG.specialOffersEnabled === true;
const archivedSpecialOffers = document.getElementById("archivedSpecialOffers");
if (SPECIAL_OFFERS_ENABLED && archivedSpecialOffers) {
  archivedSpecialOffers.replaceWith(archivedSpecialOffers.content.cloneNode(true));
}

const GA4_MEASUREMENT_ID = (
  window.BPV_GA4_MEASUREMENT_ID ||
  SITE_CONFIG.ga4MeasurementId ||
  ""
)
  .toString()
  .trim();

const GOOGLE_ADS_ID = (
  window.BPV_GOOGLE_ADS_ID ||
  SITE_CONFIG.googleAdsId ||
  ""
)
  .toString()
  .trim();

const GOOGLE_ADS_QUOTE_CONVERSION_LABEL = (
  window.BPV_GOOGLE_ADS_QUOTE_CONVERSION_LABEL ||
  SITE_CONFIG.googleAdsQuoteConversionLabel ||
  ""
)
  .toString()
  .trim();

const GOOGLE_ADS_ESTIMATE_CONVERSION_LABEL = (
  window.BPV_GOOGLE_ADS_ESTIMATE_CONVERSION_LABEL ||
  SITE_CONFIG.googleAdsEstimateConversionLabel ||
  ""
)
  .toString()
  .trim();

const GOOGLE_TAG_ID = GOOGLE_ADS_ID || GA4_MEASUREMENT_ID;
const OWNER_TESTING_STORAGE_KEY = "bpv_owner_testing_v1";

function isOwnerTestingEnabled() {
  if (window.BPV_DISABLE_ANALYTICS === true) return true;

  try {
    return window.localStorage.getItem(OWNER_TESTING_STORAGE_KEY) === "true";
  } catch (error) {
    return false;
  }
}

const isOwnerTestingMode = isOwnerTestingEnabled();

function initGoogleTag() {
  if (isOwnerTestingMode || !GOOGLE_TAG_ID) return false;

  const alreadyInitialized = typeof window.gtag === "function";
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };

  if (!alreadyInitialized) {
    window.gtag("js", new Date());
  }

  const hasGoogleTagScript = document.querySelector(
    'script[src*="googletagmanager.com/gtag/js"]'
  );
  if (!hasGoogleTagScript) {
    const googleTag = document.createElement("script");
    googleTag.async = true;
    googleTag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      GOOGLE_TAG_ID
    )}`;
    document.head.appendChild(googleTag);
  }

  if (GA4_MEASUREMENT_ID) {
    window.gtag("config", GA4_MEASUREMENT_ID, {
      anonymize_ip: true,
    });
  }

  if (GOOGLE_ADS_ID) {
    window.gtag("config", GOOGLE_ADS_ID);
  }

  return true;
}

const isGoogleTagEnabled = initGoogleTag();

function trackGa4Event(eventName, params = {}) {
  if (!isGoogleTagEnabled || typeof window.gtag !== "function") return;
  window.gtag("event", eventName, params);
}

function trackGoogleAdsQuoteConversion() {
  if (
    !isGoogleTagEnabled ||
    !GOOGLE_ADS_ID ||
    !GOOGLE_ADS_QUOTE_CONVERSION_LABEL ||
    typeof window.gtag !== "function"
  ) {
    return;
  }

  window.gtag("event", "conversion", {
    send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_QUOTE_CONVERSION_LABEL}`,
    value: 1,
    currency: "USD",
  });
}

function trackGoogleAdsEstimateConversion() {
  if (
    !isGoogleTagEnabled ||
    !GOOGLE_ADS_ID ||
    !GOOGLE_ADS_ESTIMATE_CONVERSION_LABEL ||
    typeof window.gtag !== "function"
  ) {
    return;
  }

  window.gtag("event", "conversion", {
    send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_ESTIMATE_CONVERSION_LABEL}`,
  });
}

function normalizeTripType(value) {
  const tripType = normalizeValue(value).toLowerCase();
  const tripTypeMap = {
    airport: "airport",
    sports: "sporting_event",
    "sporting-event": "sporting_event",
    wedding: "wedding",
    nightlife: "night_out",
    family: "family_outing",
    golf: "golf_outing",
    holiday: "holiday_party",
    ski: "ski_trip",
    cape: "cape_cod",
    islandferry: "island_ferry",
    "island-ferry": "island_ferry",
    whitemountains: "white_mountains",
    "white-mountains": "white_mountains",
    bach: "bachelor_bachelorette",
    bachelor: "bachelor_bachelorette",
    bachelorette: "bachelor_bachelorette",
    barcrawl: "bar_crawl",
    "bar-crawl": "bar_crawl",
    local: "local_day_route",
    corporate: "corporate_outing",
    shuttlehire: "shuttle_van_hire",
    "shuttle-hire": "shuttle_van_hire",
    concert: "concert",
    birthday: "birthday",
    "multi-day": "multi_day",
    other: "custom_trip",
  };

  return tripTypeMap[tripType] || tripType || "unspecified";
}

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const siteHeader = document.querySelector(".site-header");

if (siteHeader) {
  const syncHeaderCompactState = () => {
    siteHeader.classList.toggle("is-compact", window.scrollY > 24);
  };

  syncHeaderCompactState();
  window.addEventListener("scroll", syncHeaderCompactState, { passive: true });
}

if (menuToggle && mainNav) {
  if (!mainNav.id) mainNav.id = "mainNavigation";
  menuToggle.setAttribute("aria-controls", mainNav.id);
  const setMenuOpen = (open) => {
    mainNav.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  };
  setMenuOpen(false);
  menuToggle.addEventListener("click", () => {
    setMenuOpen(!mainNav.classList.contains("open"));
  });

  document.addEventListener("click", (event) => {
    const clickedInside =
      mainNav.contains(event.target) || menuToggle.contains(event.target);
    if (!clickedInside) {
      setMenuOpen(false);
    }
  });
  mainNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainNav.classList.contains("open")) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

const fleetSection = document.querySelector("#fleet");
const bookingMapSection = document.querySelector(".process");
const whyUsSection = document.querySelector("#why-us");
const reviewsSection = document.querySelector("#reviews");
const coverageSection = document.querySelector("#coverage");
const faqSection = document.querySelector("#faq");
const quoteSection = document.querySelector("#quote");

if (fleetSection && whyUsSection) {
  if (reviewsSection) {
    fleetSection.before(reviewsSection);
  }
  fleetSection.after(whyUsSection);
}

if (quoteSection && bookingMapSection && coverageSection && faqSection) {
  quoteSection.after(bookingMapSection, coverageSection, faqSection);
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => io.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("in-view"));
}

const packageCards = document.querySelectorAll("[data-package-card]");

const estimateHelpPanels = document.querySelectorAll(".estimate-help");

function closeEstimateHelpPanel(panel, returnFocus = false) {
  if (!panel?.open) return;
  panel.open = false;
  if (returnFocus) {
    panel.querySelector("summary")?.focus();
  }
}

estimateHelpPanels.forEach((panel) => {
  panel.querySelector(".estimate-help-close")?.addEventListener("click", () => {
    closeEstimateHelpPanel(panel, true);
  });

  panel.addEventListener("toggle", () => {
    if (!panel.open) return;
    estimateHelpPanels.forEach((otherPanel) => {
      if (otherPanel !== panel) closeEstimateHelpPanel(otherPanel);
    });
  });
});

document.addEventListener("pointerdown", (event) => {
  estimateHelpPanels.forEach((panel) => {
    if (panel.open && !panel.contains(event.target)) {
      closeEstimateHelpPanel(panel);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openPanel = Array.from(estimateHelpPanels).find((panel) => panel.open);
  estimateHelpPanels.forEach((panel) => closeEstimateHelpPanel(panel));
  openPanel?.querySelector("summary")?.focus();
});

function setPackageCardExpanded(card, expanded) {
  const toggle = card.querySelector("[data-package-toggle]");
  const cta = card.querySelector("[data-package-cta]");
  card.classList.toggle("is-active", expanded);
  if (toggle) {
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
  }
  if (cta) {
    cta.textContent = expanded
      ? cta.dataset.expandedCta || "Click to collapse"
      : cta.dataset.collapsedCta || "Click for route details";
  }
}

if (packageCards.length) {
  const compactTripMenu = window.matchMedia("(max-width: 620px)");
  const packageCardGroups = new Map();

  packageCards.forEach((card) => {
    const group = card.closest("[data-card-group]") || document.body;
    const cardsInGroup = packageCardGroups.get(group) || [];
    cardsInGroup.push(card);
    packageCardGroups.set(group, cardsInGroup);
  });

  const togglePackageCard = (card) => {
    const isExpanded = card.classList.contains("is-active");
    const group = card.closest("[data-card-group]") || document.body;
    const cardsInGroup = packageCardGroups.get(group) || [];
    cardsInGroup.forEach((eachCard) => setPackageCardExpanded(eachCard, false));
    setPackageCardExpanded(card, !isExpanded);
  };

  packageCards.forEach((card) => {
    const toggle = card.querySelector("[data-package-toggle]");
    card.addEventListener("click", (event) => {
      if (event.target.closest(".package-guide-link")) return;
      togglePackageCard(card);
    });

    if (toggle) {
      toggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        togglePackageCard(card);
      });
    }
  });

  const resetPackageCardsForViewport = () => {
    packageCardGroups.forEach((cardsInGroup, group) => {
      const shouldOpenFirstCard =
        !compactTripMenu.matches && group.dataset.cardGroup !== "offers";
      const firstCard = cardsInGroup[0];
      const activeCard =
        shouldOpenFirstCard && !firstCard?.hasAttribute("data-default-collapsed")
          ? firstCard
          : null;
      cardsInGroup.forEach((card) => setPackageCardExpanded(card, card === activeCard));
    });
  };

  resetPackageCardsForViewport();
  if (compactTripMenu.addEventListener) {
    compactTripMenu.addEventListener("change", resetPackageCardsForViewport);
  } else {
    compactTripMenu.addListener(resetPackageCardsForViewport);
  }
}

const estimateForm = document.getElementById("estimateForm");
const estimateResult = document.getElementById("estimateResult");
const WINTER_TRIP_LABELS = { holiday: "Holiday Party", ski: "Ski Trip" };

function formatUsd(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

const SPORTS_VENUE_LABELS = {
  "td-garden": "TD Garden",
  "fenway-park": "Fenway Park",
  "gillette-stadium": "Gillette Stadium",
  "white-stadium": "White Stadium",
  other: "Other",
};

const SPORTS_SPECIAL_VENUES = new Set([
  "td-garden",
  "fenway-park",
  "white-stadium",
]);

const SPORTS_PLAN_LABELS = {
  dropoff: "$400 game-day drop-off special",
  roundTrip: "$600 game-day drop + pickup special",
  custom: "Custom sporting-event route",
};

const DURATION_TRIP_TYPES = new Set([
  "birthday",
  "nightlife",
  "bach",
  "barcrawl",
  "local",
]);

function isDurationTrip(type) {
  return DURATION_TRIP_TYPES.has(type);
}

function hasQuoteDuration(type) {
  return isDurationTrip(type) || type === "wedding";
}

function isSportsSpecialVenue(venue) {
  return SPECIAL_OFFERS_ENABLED && SPORTS_SPECIAL_VENUES.has(venue);
}

function getSportsPlanHint(venue) {
  if (!SPECIAL_OFFERS_ENABLED) {
    return "Pricing is based on your pickup, venue, route, and timing.";
  }
  return isSportsSpecialVenue(venue)
    ? "TD Garden, Fenway Park, and White Stadium are eligible for the game-day specials when the selected plan fits."
    : "Game-day specials are available for TD Garden, Fenway Park, and White Stadium. We will build a custom route for this venue.";
}

function getSportsPlanOptions(venue, tripDirection = "") {
  if (isSportsSpecialVenue(venue)) {
    const options = [{ value: "", label: "Select one" }];
    if (!tripDirection || tripDirection === "oneWay") {
      options.push({ value: "dropoff", label: SPORTS_PLAN_LABELS.dropoff });
    }
    if (!tripDirection || tripDirection === "roundTrip") {
      options.push({ value: "roundTrip", label: SPORTS_PLAN_LABELS.roundTrip });
    }
    options.push({ value: "custom", label: SPORTS_PLAN_LABELS.custom });
    return options;
  }

  return [
    { value: "", label: "Select one" },
    { value: "custom", label: SPORTS_PLAN_LABELS.custom },
  ];
}

function setSelectOptions(select, options) {
  if (!select) return;
  select.replaceChildren(
    ...options.map((option) => {
      const element = document.createElement("option");
      element.value = option.value;
      element.textContent = option.label;
      return element;
    })
  );
}

function getDurationHourOptions(type) {
  const maximumHours = type === "barcrawl" ? 7 : 14;
  return [
    { value: "", label: "Select hours" },
    ...Array.from({ length: maximumHours - 2 }, (_, index) => {
      const hours = index + 3;
      return { value: String(hours), label: `${hours} hours` };
    }),
  ];
}

function formatTimeOption(value) {
  const [hour, minute] = value.split(":").map(Number);
  const period = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${period}`;
}

function populateTimeSelects(form) {
  if (!form) return;

  const timeOptions = Array.from({ length: 96 }, (_, index) => {
    const hour = Math.floor(index / 4);
    const minute = String((index % 4) * 15).padStart(2, "0");
    const value = `${String(hour).padStart(2, "0")}:${minute}`;
    return { value, label: formatTimeOption(value) };
  });

  form.querySelectorAll("[data-time-select]").forEach((select) => {
    const selectedValue = select.value;
    setSelectOptions(select, [
      { value: "", label: "Select a time" },
      ...timeOptions,
    ]);
    if (timeOptions.some((option) => option.value === selectedValue)) {
      select.value = selectedValue;
    }
  });
}

function readTripStops(data) {
  const arrivals = data.getAll("stopArrival");
  const stays = data.getAll("stopStay");
  const flags = data.getAll("stopMain");
  const stops = data.getAll("stopLocation").map((value, index) => ({
    location: String(value).trim(),
    arrival: arrivals[index] || "",
    stay: Number(stays[index]) > 0 ? Number(stays[index]) : 0,
    main: flags[index] === "1",
  })).filter((stop) => stop.location);
  const mainIndex = stops.findIndex((stop) => stop.main);
  return stops.map((stop, index) => ({
    ...stop,
    main: index === mainIndex,
  }));
}

function formatTripStay(minutes) {
  return `${Math.floor(minutes / 60)} hr ${String(minutes % 60).padStart(2, "0")} min`;
}

function updateStayStepper(stepper, minutes, disabled = false) {
  const stay = Math.max(0, Math.round((Number(minutes) || 0) / 15) * 15);
  stepper.querySelector("input").value = stay;
  const output = stepper.querySelector("output");
  const text = formatTripStay(stay);
  if (output.value !== text) output.value = text;
  stepper.querySelector('[data-stay-step="-15"]').disabled = disabled || stay === 0;
  stepper.querySelector('[data-stay-step="15"]').disabled = disabled;
}

function setupTripStops(form, isRoundTrip, requiresDestination) {
  const group = form.querySelector("[data-trip-stops]");
  const planner = document.getElementById("tripStopsTemplate");
  const template = document.getElementById("tripStopTemplate");
  if (!group || !planner || !template) return null;
  group.append(planner.content.cloneNode(true));

  const list = group.querySelector("[data-stop-list]");
  const addButton = group.querySelector("[data-add-stop]");
  const eventStay = group.querySelector("[data-destination-stay]");
  const eventStayInput = eventStay.querySelector("input");
  const itinerary = group.closest("[data-quote-itinerary]");
  const mainSummary = itinerary?.querySelector("[data-itinerary-main]");
  const optionalLabel = itinerary?.querySelector("[data-itinerary-optional]");
  const destination = form.elements.namedItem("dropoff");
  let mainRow = null;

  function syncMainSummary() {
    if (!mainSummary) return;
    mainSummary.hidden = !mainRow;
    optionalLabel.hidden = Boolean(mainRow);
    mainSummary.textContent = mainRow
      ? `Main event: ${mainRow.querySelector('[name="stopLocation"]').value.trim() || "Add a location"}`
      : "";
  }

  function sync() {
    const disabled = Boolean(group.closest("[hidden]"));
    const needsDestination = requiresDestination?.() ?? false;
    const useSimple = !mainRow && (!requiresDestination || needsDestination);
    destination.closest("label").hidden = !useSimple;
    destination.disabled = !useSimple || disabled;
    destination.required = needsDestination && useSimple;
    eventStay.hidden = disabled || !isRoundTrip() || Boolean(mainRow);
    eventStayInput.disabled = eventStay.hidden;
    updateStayStepper(eventStay, eventStayInput.value, eventStay.hidden);

    Array.from(list.children).forEach((row, index) => {
      const main = row === mainRow;
      row.querySelector("[data-stop-name]").textContent = `Stop ${index + 1}`;
      row.querySelector("[data-remove-stop]").setAttribute("aria-label", `Remove stop ${index + 1}`);
      row.querySelector("[data-main-stop]").setAttribute("aria-pressed", String(main));
      row.querySelector('[name="stopMain"]').value = main ? "1" : "0";
      row.querySelector('[name="stopLocation"]').required = Boolean(requiresDestination) && main;
      updateStayStepper(row.querySelector("[data-stay-stepper]"), row.querySelector('[name="stopStay"]').value, disabled);
    });
    syncMainSummary();
  }

  function add(stop = {}, focus = false) {
    const row = template.content.firstElementChild.cloneNode(true);
    const location = row.querySelector('[name="stopLocation"]');
    location.value = stop.location || "";
    row.querySelector('[name="stopArrival"]').value = stop.arrival || "";
    row.querySelector('[name="stopStay"]').value = stop.stay || 0;
    row.querySelector("[data-main-stop]").addEventListener("click", () => {
      mainRow = mainRow === row ? null : row;
      sync();
      form.dispatchEvent(new Event("bpv:main-stop-changed"));
      form.dispatchEvent(new Event("input", { bubbles: true }));
    });
    row.querySelector("[data-remove-stop]").addEventListener("click", () => {
      const wasMain = mainRow === row;
      if (wasMain) mainRow = null;
      row.remove();
      sync();
      if (wasMain) form.dispatchEvent(new Event("bpv:main-stop-changed"));
      addButton.focus({ preventScroll: true });
      form.dispatchEvent(new Event("input", { bubbles: true }));
    });
    list.append(row);
    if (stop.main) mainRow = row;
    if (itinerary) itinerary.open = true;
    sync();
    if (focus) location.focus();
  }

  group.addEventListener("click", (event) => {
    const button = event.target.closest("[data-stay-step]");
    if (!button) return;
    const stepper = button.closest("[data-stay-stepper]");
    const input = stepper.querySelector("input");
    updateStayStepper(stepper, Number(input.value) + Number(button.dataset.stayStep));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  group.addEventListener("input", (event) => {
    if (event.target.name === "stopLocation" && mainRow?.contains(event.target)) syncMainSummary();
  });
  group.addEventListener("invalid", () => {
    if (itinerary) itinerary.open = true;
  }, true);
  addButton.addEventListener("click", () => add({}, true));
  itinerary?.addEventListener("toggle", () => {
    if (itinerary.open && !list.children.length) add();
  });
  form.addEventListener("reset", () => {
    if (itinerary) itinerary.open = false;
    mainRow = null;
    list.replaceChildren();
    updateStayStepper(eventStay, 0, eventStay.hidden);
    sync();
  });
  return {
    add,
    sync,
    hasMain: () => Boolean(mainRow),
    setEventStay: (minutes) => updateStayStepper(eventStay, minutes, eventStay.hidden),
  };
}

function readEstimateMileage(data) {
  const miles = Number(data.get("miles"));
  return data.get("tripDirection") === "roundTrip" && data.get("totalRouteMiles") !== "on"
    ? miles * 2
    : miles;
}

function readEstimateWaypoints(data) {
  const pickup = String(data.get("pickup") || "").trim();
  const destination = String(data.get("dropoff") || "").trim();
  if (!pickup || data.get("tripType") === "shuttlehire") return [];
  const roundTrip = data.get("tripDirection") === "roundTrip";
  const stops = readTripStops(data);
  const hasMain = stops.some((stop) => stop.main);
  if (!hasMain && !destination) return [];
  const points = [pickup, ...stops.map((stop) => stop.location)];
  if (!hasMain) points.push(destination);
  if (roundTrip) {
    points.push(String(data.get("finalDropoff") || "").trim() || pickup);
  }
  return points;
}

function suggestedDriveShare(data, mappedMinutes) {
  const roundTrip = data.get("tripDirection") === "roundTrip";
  const stops = readTripStops(data);
  const simpleEventStay = roundTrip && !stops.some((stop) => stop.main)
    ? Math.max(0, Number(data.get("destinationStay")) || 0)
    : 0;
  const stopMinutes = stops.reduce((sum, stop) => sum + stop.stay, simpleEventStay);
  const miles = readEstimateMileage(data);
  const hasMappedTime = Number.isFinite(mappedMinutes) && mappedMinutes > 0;
  if (!hasMappedTime && !(stopMinutes > 0 && miles > 0)) return null;

  // Without live routing, use a rough 25 mph assumption and keep the result optional.
  const drivingMinutes = hasMappedTime ? mappedMinutes : Math.max(1, Math.round(miles * 60 / 25));
  const totalMinutes = Math.max(Number(data.get("hours")) * 60, drivingMinutes + stopMinutes);
  const share = Math.min(100, Math.max(25, 25 * Math.round(4 * drivingMinutes / totalMinutes)));
  return { share, drivingMinutes, stopMinutes, hasMappedTime };
}

if (estimateForm && estimateResult) {
  const tripTypeInput = estimateForm.querySelector('[name="tripType"]');
  const quoteLink = estimateResult.querySelector(".estimate-quote-link");
  const hoursInput = estimateForm.querySelector('[name="hours"]');
  const hoursLabel = estimateForm.querySelector("[data-estimate-hours-label]");
  const hourSteps = estimateForm.querySelectorAll("[data-hour-step]");
  const milesInput = estimateForm.querySelector('[name="miles"]');
  const mileageLabel = estimateForm.querySelector("[data-mileage-label]");
  const mileageMode = estimateForm.querySelector("[data-mileage-mode]");
  const totalMilesInput = estimateForm.querySelector('[name="totalRouteMiles"]');
  const routePlanner = estimateForm.querySelector("[data-estimate-route]");
  const estimateReturnFields = estimateForm.querySelectorAll("[data-estimate-return]");
  const paceSuggestion = estimateForm.querySelector("[data-pace-suggestion]");
  const paceSuggestionText = estimateForm.querySelector("[data-pace-suggestion-text]");
  const applyPaceButton = estimateForm.querySelector("[data-apply-pace]");
  const inlineEstimate = estimateForm.querySelector("[data-estimate-inline]");
  const mappedNote = estimateForm.querySelector("[data-google-route-note]");
  const mappedAttribution = estimateForm.querySelector("[data-google-route-attribution]");
  const estimateStops = setupTripStops(estimateForm, () => tripTypeInput?.value !== "shuttlehire" && getTripDirection() === "roundTrip");
  let hasCalculatedEstimate = false;
  let mappedRoute = null;
  const shuttleHireTermField = estimateForm.querySelector(
    "[data-estimate-shuttle-term]"
  );
  const shuttleHireTermInput = estimateForm.querySelector(
    '[name="shuttleHireTerm"]'
  );
  const estimateDirectionField = estimateForm.querySelector(
    "[data-estimate-direction-field]"
  );
  const estimateMilesField = estimateForm.querySelector(
    "[data-estimate-miles-field]"
  );
  const estimatePaceField = estimateForm.querySelector(
    "[data-estimate-pace-field]"
  );
  const estimateMultiDayOption = estimateForm.querySelector(
    "[data-estimate-multi-day-option]"
  );
  const tripDirectionInputs = estimateForm.querySelectorAll(
    '[name="tripDirection"]'
  );
  const activityLevelInput = estimateForm.querySelector(
    '[name="activityLevel"]'
  );
  const paceValue = estimateForm.querySelector("[data-pace-value]");
  const stayOnIslandInput = estimateForm.querySelector('[name="stayOnIsland"]');
  const multiDayInput = estimateForm.querySelector('[name="multiDay"]');
  const stayOnIslandLabel = estimateForm.querySelector("[data-stay-on-island]");
  const estimateSpecial = document.getElementById("estimateSpecial");
  const estimateSpecialLabel = estimateResult.querySelector(
    "[data-estimate-special-label]"
  );
  const estimateSpecialTitle = estimateResult.querySelector(
    "[data-estimate-special-title]"
  );
  const estimateSpecialCopy = estimateResult.querySelector(
    "[data-estimate-special-copy]"
  );
  const estimateSportsPlanField = estimateForm.querySelector(
    "[data-estimate-sports-plan]"
  );
  const estimateSportsPlanInput = estimateForm.querySelector(
    '[name="sportsPlan"]'
  );
  const estimateSportsVenueField = estimateForm.querySelector(
    "[data-estimate-sports-venue]"
  );
  const estimateSportsVenueInput = estimateForm.querySelector(
    '[name="sportsVenue"]'
  );
  const estimateOtherSportsVenueField = estimateForm.querySelector(
    "[data-estimate-other-sports-venue]"
  );
  const estimateOtherSportsVenueInput = estimateForm.querySelector(
    '[name="otherSportsVenue"]'
  );
  const estimateSportsPlanHint = estimateForm.querySelector(
    "[data-estimate-sports-plan-hint]"
  );

  const paceLabels = {
    25: "Mostly idle: 25% driving",
    50: "Balanced: 50% driving",
    75: "On the move: 75% driving",
    100: "Long leg / shuttle: 100% driving",
  };

  const tripTypePaceDefaults = {
    airport: { oneWay: 100, roundTrip: 75 },
    bach: { oneWay: 75, roundTrip: 50 },
    barcrawl: { oneWay: 75, roundTrip: 50 },
    birthday: { oneWay: 75, roundTrip: 50 },
    cape: { oneWay: 100, roundTrip: 75 },
    concert: { oneWay: 75, roundTrip: 25 },
    corporate: { oneWay: 75, roundTrip: 50 },
    shuttlehire: { oneWay: 100, roundTrip: 100 },
    family: { oneWay: 75, roundTrip: 50 },
    golf: { oneWay: 75, roundTrip: 50 },
    holiday: { oneWay: 75, roundTrip: 50 },
    ski: { oneWay: 100, roundTrip: 50 },
    islandferry: { oneWay: 100, roundTrip: 75 },
    local: { oneWay: 75, roundTrip: 50 },
    nightlife: { oneWay: 75, roundTrip: 50 },
    sports: { oneWay: 100, roundTrip: 25 },
    wedding: { oneWay: 75, roundTrip: 25 },
    whitemountains: { oneWay: 100, roundTrip: 75 },
    other: { oneWay: 75, roundTrip: 50 },
  };

  function getTripDirection() {
    return (
      Array.from(tripDirectionInputs).find((input) => input.checked)?.value ||
      "oneWay"
    );
  }

  function syncRouteFields() {
    const isShuttle = tripTypeInput?.value === "shuttlehire";
    const isRoundTrip = !isShuttle && getTripDirection() === "roundTrip";
    const useTotal = isRoundTrip && totalMilesInput?.checked;
    if (routePlanner) {
      routePlanner.hidden = isShuttle;
      routePlanner.querySelectorAll("input, select, button").forEach((input) => {
        input.disabled = isShuttle;
      });
    }
    if (mileageMode) mileageMode.hidden = !isRoundTrip;
    if (totalMilesInput) totalMilesInput.disabled = !isRoundTrip;
    if (milesInput) {
      milesInput.disabled = isShuttle;
      milesInput.max = useTotal ? "600" : "300";
    }
    if (mileageLabel) mileageLabel.textContent = useTotal
      ? "Estimated total trip mileage"
      : isRoundTrip ? "Estimated one-way mileage" : "Estimated mileage";
    estimateReturnFields.forEach((field) => {
      field.hidden = !isRoundTrip;
      field.querySelector("input").disabled = !isRoundTrip;
    });
    estimateStops?.sync();
  }

  function syncEstimateInputs(valid = estimateForm.matches(":valid")) {
    if (hoursInput) {
      hourSteps.forEach((button) => {
        const current = hoursInput.valueAsNumber;
        button.disabled = button.dataset.hourStep === "-1"
          ? current <= Number(hoursInput.min)
          : Boolean(hoursInput.max && current >= Number(hoursInput.max));
      });
    }
    const suggestion = valid && tripTypeInput?.value !== "shuttlehire"
      ? suggestedDriveShare(new FormData(estimateForm), mappedRoute?.minutes)
      : null;
    if (paceSuggestion) paceSuggestion.hidden = !suggestion;
    if (suggestion && paceSuggestionText && applyPaceButton) {
      const { share, drivingMinutes, stopMinutes, hasMappedTime } = suggestion;
      const source = hasMappedTime ? "Google Maps" : "based on mileage";
      const stopsText = stopMinutes ? ` plus ${stopMinutes} min at stops` : "";
      paceSuggestionText.textContent = `Suggested: ${share}% driving. About ${drivingMinutes} min on the road (${source})${stopsText}.`;
      applyPaceButton.textContent = `Use ${share}% driving`;
    }
  }

  function syncPaceValue() {
    if (!activityLevelInput || !paceValue) return;
    const level = Number(activityLevelInput.value);
    paceValue.textContent = paceLabels[level] || paceLabels[50];
  }

  function applyTripTypePaceDefault() {
    if (!tripTypeInput || !activityLevelInput) return;
    const tripDefaults = tripTypePaceDefaults[tripTypeInput.value];
    activityLevelInput.value = String(
      tripDefaults?.[getTripDirection()] || tripDefaults?.oneWay || 50
    );
    syncPaceValue();
  }

  function syncEstimateHoursLimit() {
    if (!hoursInput) return;

    const isShuttleHire = tripTypeInput?.value === "shuttlehire";
    const isLongTermShuttle =
      isShuttleHire && shuttleHireTermInput?.value !== "single_day";
    const maximumHours =
      tripTypeInput?.value === "barcrawl" ? 7 : isLongTermShuttle ? null : 14;
    if (maximumHours) {
      hoursInput.max = String(maximumHours);
      if (Number(hoursInput.value) > maximumHours) {
        hoursInput.value = String(maximumHours);
      }
    } else {
      hoursInput.removeAttribute("max");
    }
    if (hoursLabel) {
      hoursLabel.textContent = isLongTermShuttle
        ? "Total reserved service hours"
        : "Hours needed";
    }
  }

  function syncShuttleHireFields() {
    if (!tripTypeInput) return;

    const isShuttleHire = tripTypeInput.value === "shuttlehire";
    if (shuttleHireTermField) shuttleHireTermField.hidden = !isShuttleHire;
    if (shuttleHireTermInput) shuttleHireTermInput.required = isShuttleHire;
    if (estimateDirectionField) estimateDirectionField.hidden = isShuttleHire;
    if (estimateMilesField) estimateMilesField.hidden = isShuttleHire;
    if (estimatePaceField) estimatePaceField.hidden = isShuttleHire;
    if (estimateMultiDayOption) estimateMultiDayOption.hidden = isShuttleHire;
    if (multiDayInput && isShuttleHire) multiDayInput.checked = false;
    if (isShuttleHire && activityLevelInput) {
      activityLevelInput.value = "100";
      syncPaceValue();
    }
    syncEstimateHoursLimit();
    syncRouteFields();
  }

  function applyAirportTransferDefault() {
    if (tripTypeInput?.value !== "airport" || !hoursInput) return;
    selectTripDirection("oneWay");
    hoursInput.value = "3";
  }

  function clearEstimateSpecial() {
    if (!estimateSpecial) return;
    estimateSpecial.hidden = true;
  }

  function showEstimateSpecial({ label, title, copy }) {
    if (!estimateSpecial || !estimateSpecialLabel || !estimateSpecialTitle || !estimateSpecialCopy) {
      return;
    }

    estimateSpecialLabel.textContent = label;
    estimateSpecialTitle.textContent = title;
    estimateSpecialCopy.textContent = copy;
    estimateSpecial.hidden = false;
  }

  function syncSportsPlanAvailability() {
    if (
      !tripTypeInput ||
      !estimateSportsPlanField ||
      !estimateSportsPlanInput ||
      !estimateSportsVenueField ||
      !estimateSportsVenueInput ||
      !estimateOtherSportsVenueField ||
      !estimateOtherSportsVenueInput
    ) {
      return;
    }

    const isSportsTrip = tripTypeInput.value === "sports";
    const sportsVenue = estimateSportsVenueInput.value;
    estimateSportsVenueField.hidden = !isSportsTrip;
    estimateSportsPlanField.hidden = !isSportsTrip || !sportsVenue;
    estimateOtherSportsVenueField.hidden = !isSportsTrip || sportsVenue !== "other";
    estimateSportsVenueInput.required = isSportsTrip;
    estimateSportsPlanInput.required = isSportsTrip && Boolean(sportsVenue);
    if (!isSportsTrip) {
      estimateSportsPlanInput.value = "";
      estimateSportsVenueInput.value = "";
      estimateOtherSportsVenueInput.value = "";
      estimateOtherSportsVenueInput.required = false;
      setSelectOptions(estimateSportsPlanInput, [
        { value: "", label: "Select a venue first" },
      ]);
      return;
    }

    if (sportsVenue === "other") {
      estimateOtherSportsVenueInput.required = true;
    } else {
      estimateOtherSportsVenueInput.required = false;
      estimateOtherSportsVenueInput.value = "";
    }

    if (!sportsVenue) {
      setSelectOptions(estimateSportsPlanInput, [
        { value: "", label: "Select a venue first" },
      ]);
      return;
    }

    const selectedPlan = estimateSportsPlanInput.value;
    setSelectOptions(
      estimateSportsPlanInput,
      getSportsPlanOptions(sportsVenue, getTripDirection())
    );
    if (
      [...estimateSportsPlanInput.options].some(
        (option) => option.value === selectedPlan
      )
    ) {
      estimateSportsPlanInput.value = selectedPlan;
    }
    if (estimateSportsPlanHint) {
      estimateSportsPlanHint.textContent = getSportsPlanHint(sportsVenue);
    }
  }

  function selectTripDirection(value) {
    const option = Array.from(tripDirectionInputs).find(
      (input) => input.value === value
    );
    if (option) {
      option.checked = true;
    }
  }

  function syncSportsPlanDefaults() {
    if (!estimateSportsPlanInput) return;

    if (estimateSportsPlanInput.value === "dropoff") {
      selectTripDirection("oneWay");
      const hoursInput = estimateForm.querySelector('[name="hours"]');
      if (hoursInput) hoursInput.value = "3";
      applyTripTypePaceDefault();
    }

    if (estimateSportsPlanInput.value === "roundTrip") {
      selectTripDirection("roundTrip");
      applyTripTypePaceDefault();
    }
  }

  function syncStayOnIslandAvailability() {
    if (!tripTypeInput || !stayOnIslandInput || !stayOnIslandLabel) return;

    const isIslandFerryTransfer = tripTypeInput.value === "islandferry";
    stayOnIslandInput.disabled = !isIslandFerryTransfer;
    if (!isIslandFerryTransfer) {
      stayOnIslandInput.checked = false;
    }
    stayOnIslandLabel.classList.toggle("is-disabled", !isIslandFerryTransfer);
    stayOnIslandLabel.setAttribute("aria-disabled", String(!isIslandFerryTransfer));
  }

  tripTypeInput?.addEventListener("change", () => {
    if (quoteLink && Object.hasOwn(WINTER_TRIP_LABELS, quoteLink.dataset.quoteEventType)) {
      quoteLink.hidden = true;
      delete quoteLink.dataset.quoteEventType;
    }
    if (tripTypeInput.value === "airport") {
      applyAirportTransferDefault();
    }
    syncStayOnIslandAvailability();
    syncShuttleHireFields();
    syncSportsPlanAvailability();
    applyTripTypePaceDefault();
    if (tripTypeInput.value === "shuttlehire" && activityLevelInput) {
      activityLevelInput.value = "100";
      syncPaceValue();
    }
    clearEstimateSpecial();
  });
  shuttleHireTermInput?.addEventListener("change", () => {
    const defaultHoursByTerm = {
      single_day: 4,
      multi_day: 16,
      weekly: 40,
      monthly: 80,
    };
    if (hoursInput) {
      hoursInput.value = String(
        defaultHoursByTerm[shuttleHireTermInput.value] || 4
      );
    }
    syncEstimateHoursLimit();
    clearEstimateSpecial();
  });
  tripDirectionInputs.forEach((input) => {
    input.addEventListener("change", () => {
      syncRouteFields();
      syncSportsPlanAvailability();
      applyTripTypePaceDefault();
      clearEstimateSpecial();
    });
  });
  activityLevelInput?.addEventListener("input", () => {
    syncPaceValue();
    clearEstimateSpecial();
  });
  estimateSportsPlanInput?.addEventListener("change", () => {
    syncSportsPlanDefaults();
    clearEstimateSpecial();
  });
  estimateSportsVenueInput?.addEventListener("change", () => {
    estimateSportsPlanInput.value = "";
    syncSportsPlanAvailability();
    clearEstimateSpecial();
  });
  totalMilesInput?.addEventListener("change", syncRouteFields);
  hourSteps.forEach((button) => {
    button.addEventListener("click", () => {
      const step = Number(button.dataset.hourStep);
      const current = hoursInput.valueAsNumber;
      const next = Number.isFinite(current) ? current + step : Number(hoursInput.min);
      hoursInput.value = String(Math.max(Number(hoursInput.min), Math.min(next, Number(hoursInput.max) || Infinity)));
      hoursInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
  applyPaceButton?.addEventListener("click", () => {
    const suggestion = suggestedDriveShare(new FormData(estimateForm), mappedRoute?.minutes);
    if (!suggestion || !activityLevelInput) return;
    activityLevelInput.value = String(suggestion.share);
    activityLevelInput.dispatchEvent(new Event("input", { bubbles: true }));
  });
  estimateForm.addEventListener("bpv:route-measured", ({ detail }) => {
    const data = new FormData(estimateForm);
    const signature = JSON.stringify(readEstimateWaypoints(data));
    if (detail.signature !== signature || !milesInput || !totalMilesInput) return;
    const miles = Math.ceil(detail.distanceMeters / 1609.344);
    const minutes = Math.max(1, Math.round(detail.durationMillis / 60000));
    const roundTrip = getTripDirection() === "roundTrip";
    if (!Number.isFinite(miles) || !Number.isFinite(minutes) || miles < 0 || miles > (roundTrip ? 600 : 300)) {
      if (mappedNote) mappedNote.textContent = "This route is outside the estimator's range. Request a detailed quote for your itinerary.";
      return;
    }
    totalMilesInput.checked = roundTrip;
    milesInput.value = String(miles);
    syncRouteFields();
    mappedRoute = { signature, minutes };
    if (mappedNote) mappedNote.textContent = `About ${miles} ${miles === 1 ? "mile" : "miles"} and ${minutes} min driving.`;
    if (mappedAttribution) mappedAttribution.hidden = false;
    refreshEstimate();
  });

  function refreshEstimate(event) {
    if (mappedRoute) {
      const routeChanged = JSON.stringify(readEstimateWaypoints(new FormData(estimateForm))) !== mappedRoute.signature;
      const manualMiles = event?.target === milesInput || event?.target === totalMilesInput;
      if (routeChanged || manualMiles) {
        mappedRoute = null;
        if (routeChanged && !manualMiles) milesInput.value = "";
        if (mappedAttribution) mappedAttribution.hidden = true;
        if (mappedNote) mappedNote.textContent = routeChanged && !manualMiles
          ? "Route changed. Get driving miles again or enter mileage manually."
          : "";
      }
    }
    const valid = estimateForm.matches(":valid");
    syncEstimateInputs(valid);
    if (hasCalculatedEstimate) {
      if (valid) {
        renderEstimate(false);
      } else {
        clearEstimateSpecial();
        setEstimatePrice(estimateResult.querySelector(".estimate-price"), "Check your trip details");
        estimateResult.querySelector("#estimateBreakdown").textContent = "Check your hours, mileage, and any optional stop times to update the estimate.";
        estimateResult.querySelector(".estimate-note").textContent = "";
        estimateResult.querySelector("[data-estimate-guest-cap]").hidden = true;
        if (quoteLink) quoteLink.hidden = true;
      }
    }
  }
  estimateForm.addEventListener("input", refreshEstimate);
  estimateForm.addEventListener("change", refreshEstimate);
  syncStayOnIslandAvailability();
  syncShuttleHireFields();
  syncSportsPlanAvailability();
  applyAirportTransferDefault();
  applyTripTypePaceDefault();
  syncPaceValue();
  clearEstimateSpecial();
  syncEstimateInputs();

  function selectEstimateTrip(tripType) {
    if (!tripTypeInput || !Array.from(tripTypeInput.options).some((option) => option.value === tripType)) return;
    tripTypeInput.value = tripType;
    tripTypeInput.dispatchEvent(new Event("change", { bubbles: true }));
  }

  selectEstimateTrip(new URLSearchParams(window.location.search).get("estimate"));
  document.querySelectorAll("[data-estimate-trip]").forEach((link) => {
    link.addEventListener("click", () => selectEstimateTrip(link.dataset.estimateTrip));
  });

  function setEstimatePrice(price, text) {
    if (price.textContent !== text) price.textContent = text;
    if (inlineEstimate) {
      inlineEstimate.hidden = false;
      const inlineText = text.startsWith("$") ? `Estimate: ${text}` : text;
      if (inlineEstimate.textContent !== inlineText) inlineEstimate.textContent = inlineText;
    }
  }

  estimateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    hasCalculatedEstimate = true;
    renderEstimate(true);
    if (window.matchMedia("(max-width: 960px)").matches) {
      estimateResult.scrollIntoView({ block: "nearest" });
    }
  });

  function renderEstimate(track) {
    const data = new FormData(estimateForm);
    const tripType = data.get("tripType");
    const isWinterTrip = Object.hasOwn(WINTER_TRIP_LABELS, tripType);
    const analyticsTripType = normalizeTripType(tripType);
    const hours = Number(data.get("hours"));
    const miles = Number(data.get("miles"));
    const tripDirection = data.get("tripDirection") || "oneWay";
    const enteredTotalMiles = readEstimateMileage(data);
    const estimatedMileageBand = Math.ceil(enteredTotalMiles / 5) * 5;
    const activityLevel = Number(data.get("activityLevel")) || 50;
    const shuttleHireTerm = data.get("shuttleHireTerm") || "single_day";
    const isShuttleHire = tripType === "shuttlehire";
    const isMultiDay =
      data.get("multiDay") === "on" ||
      (isShuttleHire && shuttleHireTerm !== "single_day");
    const hasStayOnIsland = data.get("stayOnIsland") === "on";
    const routeStops = readTripStops(data);
    const extraStops = routeStops.filter((stop) => !stop.main);
    const hasMultiStop = data.get("multiStop") === "on" || (!isShuttleHire && extraStops.length > 0);
    const hasRoute = hasMultiStop || routeStops.length > 0 || ["pickup", "dropoff", "finalDropoff"].some((name) => String(data.get(name) || "").trim());
    const sportsPlan = data.get("sportsPlan") || "";
    const sportsVenue = data.get("sportsVenue") || "";

    const price = estimateResult.querySelector(".estimate-price");
    const breakdown = estimateResult.querySelector("#estimateBreakdown");
    const note = estimateResult.querySelector(".estimate-note");
    const guestCap = estimateResult.querySelector("[data-estimate-guest-cap]");
    const needsCustomQuote =
      (isMultiDay && !isShuttleHire) ||
      (tripType === "islandferry" && hasStayOnIsland);

    if (needsCustomQuote && price && breakdown && note && quoteLink) {
      clearEstimateSpecial();
      setEstimatePrice(price, "Custom quote");
      breakdown.textContent = "This service deserves a tailored route and availability review.";
      note.textContent = isMultiDay
        ? "Tell us your travel dates, overnight location, stops, and the times you would like the van available."
        : "Tell us your ferry schedule, on-island plans, accommodations, and return timing for a tailored service plan.";
      if (guestCap) guestCap.hidden = true;
      quoteLink.dataset.quoteService = isMultiDay ? "multi_day" : "stay_on_island";
      if (hasStayOnIsland) {
        quoteLink.dataset.quoteEventType = "islandferry";
      } else if (isWinterTrip || hasRoute) {
        quoteLink.dataset.quoteEventType = tripType;
      } else {
        delete quoteLink.dataset.quoteEventType;
      }
      quoteLink.hidden = false;
      if (!track) return;
      trackGa4Event("estimate_calculated", {
        trip_type: analyticsTripType,
        hours,
        miles,
        estimated_mileage_band: estimatedMileageBand,
        multi_stop: hasMultiStop ? "true" : "false",
        trip_direction: tripDirection,
        activity_level: activityLevel,
        sports_plan: sportsPlan || "n/a",
        sports_venue: sportsVenue || "n/a",
        multi_day: isMultiDay ? "true" : "false",
        stay_on_island: hasStayOnIsland ? "true" : "false",
        estimate_outcome: "custom_quote",
        page_path: window.location.pathname,
      });
      trackGoogleAdsEstimateConversion();
      return;
    }

    if (isShuttleHire && price && breakdown && note && quoteLink) {
      const reservedHours = Math.max(hours, 3);
      const shuttleBaseRate = 175;
      const shuttleGross = reservedHours * shuttleBaseRate;
      const shuttleDiscountRate =
        reservedHours >= 40 ? 0.2 : reservedHours >= 20 ? 0.15 : reservedHours >= 16 ? 0.1 : 0;
      const shuttleDiscount = shuttleGross * shuttleDiscountRate;
      const shuttleBase = shuttleGross - shuttleDiscount;
      const shuttleDiscountPercent = Math.round(shuttleDiscountRate * 100);
      const termLabels = {
        single_day: "single-day",
        multi_day: "multi-day",
        weekly: "weekly",
        monthly: "monthly or ongoing",
      };

      setEstimatePrice(price, `${formatUsd(shuttleBase)} base`);
      breakdown.textContent = shuttleDiscountRate
        ? `${reservedHours} reserved service hours × $175/hour = ${formatUsd(shuttleGross)}. ${shuttleDiscountPercent}% multi-hour discount: -${formatUsd(shuttleDiscount)}.`
        : `${reservedHours} reserved service hours × $175/hour for the shuttle van and dedicated driver, for up to 14 passengers at a time.`;
      note.textContent = `This is the base for a ${termLabels[shuttleHireTerm] || "custom"} shuttle plan. Mileage, tolls, parking, overnight requirements, driver relief, and route-specific operating costs are confirmed in the final quote.`;
      if (guestCap) guestCap.hidden = false;
      quoteLink.dataset.quoteService = isMultiDay ? "multi_day" : "";
      quoteLink.dataset.quoteEventType = "shuttlehire";
      quoteLink.hidden = false;
      showEstimateSpecial({
        label: shuttleDiscountRate ? "Multi-hour shuttle discount" : "Shuttle service base rate",
        title: shuttleDiscountRate
          ? `${shuttleDiscountPercent}% discount applied`
          : "$175 per reserved hour",
        copy: "Automatic base-rate discounts apply at 16 hours (10%), 20 hours (15%), and 40 or more hours (20%). Send the schedule and route for a final operating quote.",
      });
      if (!track) return;
      trackGa4Event("estimate_calculated", {
        trip_type: analyticsTripType,
        hours: reservedHours,
        shuttle_hire_term: shuttleHireTerm,
        multi_stop: hasMultiStop ? "true" : "false",
        estimate_outcome: "shuttle_hire_base",
        estimated_gross: shuttleGross,
        discount_percent: shuttleDiscountPercent,
        estimated_low: shuttleBase,
        estimated_high: shuttleBase,
        page_path: window.location.pathname,
      });
      trackGoogleAdsEstimateConversion();
      return;
    }

    const activityHourlyRates = {
      25: 110,
      50: 125,
      75: 150,
      100: 175,
    };
    const hourlyRate = activityHourlyRates[activityLevel] || 125;
    const includedMiles = 40;
    const additionalMileRate = 2.25;
    const reservedHours = Math.max(hours, 3);
    const totalMiles = estimatedMileageBand;
    const additionalMiles = Math.max(totalMiles - includedMiles, 0);
    const hourlyCost = reservedHours * hourlyRate;
    const mileageCost = additionalMiles * additionalMileRate;
    const multiStopAllowance = hasMultiStop ? 35 : 0;
    const subtotal = Math.max(375, hourlyCost + mileageCost + multiStopAllowance);
    const low = subtotal * 0.94;
    const high = subtotal * 1.04;
    const qualifiesForSportsDropoff =
      tripType === "sports" &&
      isSportsSpecialVenue(sportsVenue) &&
      sportsPlan === "dropoff" &&
      tripDirection === "oneWay" &&
      reservedHours === 3;
    const qualifiesForSportsRoundTrip =
      tripType === "sports" &&
      isSportsSpecialVenue(sportsVenue) &&
      sportsPlan === "roundTrip" &&
      tripDirection === "roundTrip";
    const qualifiesForAirportTransfer =
      SPECIAL_OFFERS_ENABLED &&
      tripType === "airport" &&
      tripDirection === "oneWay" &&
      reservedHours === 3 &&
      miles <= 50 &&
      !hasMultiStop;

    if (price && breakdown && note && quoteLink) {
      if (guestCap) guestCap.hidden = false;
      if (qualifiesForSportsDropoff) {
        setEstimatePrice(price, "$400 flat");
        breakdown.textContent =
          "Three hours for up to 14 guests: one local pickup, one predetermined bar stop, and a timed Boston sporting-event drop-off.";
        note.textContent =
          "Available for pickups within 40 miles of Boston. Final route and availability are confirmed before booking.";
      } else if (qualifiesForSportsRoundTrip) {
        setEstimatePrice(price, "$600 flat");
        breakdown.textContent =
          "For up to 14 guests: one group pickup, Boston sporting-event drop-off, and a coordinated post-event return.";
        note.textContent =
          "This special is built for a fixed event route. Final timing and availability are confirmed before booking.";
      } else if (qualifiesForAirportTransfer) {
        setEstimatePrice(price, "$300 flat");
        breakdown.textContent =
          "Three hours for one direct, no-stop transfer between Logan Airport and one destination, for up to 14 guests.";
        note.textContent =
          "Available within 50 estimated miles of Logan. Add time or stops to see a standard planning range.";
      } else {
        setEstimatePrice(price, `${formatUsd(low)} - ${formatUsd(high)}`);
        breakdown.textContent =
          activityLevel <= 25
            ? "Your planning range reflects a route with substantial standby time between driving."
            : activityLevel <= 50
              ? "Your planning range reflects a balanced mix of driving and standby time."
              : "Your planning range reflects a more active, shuttle-style ride.";
        note.textContent =
          SPECIAL_OFFERS_ENABLED && tripType === "sports" && sportsPlan === "dropoff"
            ? "The $400 special applies to a three-hour, one-way local game-day drop-off. This range reflects the route details entered."
            : "This is a planning estimate for a single-day route. Final pricing is confirmed after your exact itinerary and availability are reviewed.";
      }
      if (isWinterTrip || hasRoute) {
        quoteLink.dataset.quoteService = "";
        quoteLink.dataset.quoteEventType = tripType;
      } else {
        delete quoteLink.dataset.quoteService;
        delete quoteLink.dataset.quoteEventType;
      }
      quoteLink.hidden = !(isWinterTrip || hasRoute);
    }

    if (qualifiesForSportsDropoff) {
      showEstimateSpecial({
        label: "Eligible special",
        title: "Your game-day drop-off plan qualifies.",
        copy: "Your estimate includes the $400 flat special. We will confirm the local pickup, bar stop, and venue timing with you before booking.",
      });
    } else if (qualifiesForSportsRoundTrip) {
      showEstimateSpecial({
        label: "Eligible special",
        title: "Your game-day plan qualifies.",
        copy: "Your estimate includes the $600 flat drop + pickup special. We will confirm the fixed event route and timing with you before booking.",
      });
    } else if (qualifiesForAirportTransfer) {
      showEstimateSpecial({
        label: "Eligible special",
        title: "Your Logan airport transfer qualifies.",
        copy: "Your estimate includes the $300 flat three-hour, one-way airport transfer with no stops between Logan and one destination. We will confirm flight timing and availability before booking.",
      });
    } else if (SPECIAL_OFFERS_ENABLED && tripType === "wedding" && reservedHours >= 5) {
      showEstimateSpecial({
        label: "Eligible special",
        title: "Congratulations, your wedding plan qualifies.",
        copy: "Book 5+ hours and get an extra hour free. We will include it in your personalized quote.",
      });
    } else {
      clearEstimateSpecial();
    }

    if (!track) return;
    trackGa4Event("estimate_calculated", {
      trip_type: analyticsTripType,
      hours,
      miles,
      estimated_mileage_band: estimatedMileageBand,
      multi_stop: hasMultiStop ? "true" : "false",
      trip_direction: tripDirection,
      activity_level: activityLevel,
      sports_plan: sportsPlan || "n/a",
      sports_venue: sportsVenue || "n/a",
      multi_day: isMultiDay ? "true" : "false",
      stay_on_island: hasStayOnIsland ? "true" : "false",
      estimate_outcome: qualifiesForSportsDropoff
        ? "sports_dropoff_special"
        : qualifiesForSportsRoundTrip
          ? "sports_roundtrip_special"
          : qualifiesForAirportTransfer
            ? "airport_transfer_special"
          : "planning_range",
      estimated_low: qualifiesForSportsDropoff
        ? 400
        : qualifiesForSportsRoundTrip
          ? 600
          : qualifiesForAirportTransfer
            ? 300
          : Math.round(low),
      estimated_high: qualifiesForSportsDropoff
        ? 400
        : qualifiesForSportsRoundTrip
          ? 600
          : qualifiesForAirportTransfer
            ? 300
          : Math.round(high),
      page_path: window.location.pathname,
    });
    trackGoogleAdsEstimateConversion();
  }
}

const quoteForm = document.getElementById("quoteForm");
const quoteSuccess = document.getElementById("quoteSuccess");
const mobileQuoteBar = document.querySelector(".mobile-callbar");
if (quoteForm && mobileQuoteBar && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    mobileQuoteBar.classList.toggle("is-hidden", entry.isIntersecting);
  }).observe(quoteForm);
}
const INTAKE_ENDPOINT =
  "https://formsubmit.co/ajax/902c76a22ec98900ac487ed64bc69c35";
const QUOTE_RECEIPT_ENDPOINT = "/api/quote-receipt";
const ATTRIBUTION_STORAGE_KEY = "bpv_attribution_v1";
const TRACKED_ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "gbraid",
  "wbraid",
];

function toTitleCase(value) {
  if (!value || typeof value !== "string") return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function normalizeValue(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function setupContactClickTracking() {
  const links = document.querySelectorAll("a[href]");
  links.forEach((link) => {
    const href = (link.getAttribute("href") || "").trim().toLowerCase();
    const isQuoteLink = href.includes("#quote");
    const isPhoneLink = href.startsWith("tel:");
    if (!isQuoteLink && !isPhoneLink) return;

    link.addEventListener("click", () => {
      const label = normalizeValue(link.textContent).replace(/\s+/g, " ");
      trackGa4Event("contact_click", {
        contact_type: isPhoneLink ? "phone" : "quote",
        link_url: href,
        link_label: label || "n/a",
        page_path: window.location.pathname,
      });
    });
  });
}

setupContactClickTracking();

function readAttributionStorage() {
  try {
    const raw = localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (error) {
    return {};
  }
}

function writeAttributionStorage(data) {
  try {
    localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    // Non-blocking: if storage fails, we still submit lead data.
  }
}

function buildLeadSourceSummary(attribution) {
  const source = normalizeValue(attribution.utm_source) || "direct";
  const medium = normalizeValue(attribution.utm_medium) || "none";
  const campaign = normalizeValue(attribution.utm_campaign);
  return campaign ? `${source} / ${medium} | ${campaign}` : `${source} / ${medium}`;
}

function getExternalTrafficSource(referrer) {
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    const currentHost = window.location.hostname.replace(/^www\./, "");
    if (!host || host === currentHost) return null;
    const searchEngines = [
      [/^(?:[^.]+\.)?google\.[a-z.]+$/, "google"],
      [/(^|\.)bing\.com$/, "bing"],
      [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
      [/(^|\.)search\.yahoo\.com$/, "yahoo"],
    ];
    const searchEngine = searchEngines.find(([pattern]) => pattern.test(host));
    return {
      utm_source: searchEngine ? searchEngine[1] : host,
      utm_medium: searchEngine ? "organic" : "referral",
    };
  } catch {
    return null;
  }
}

function buildAttributionSnapshot() {
  const now = new Date().toISOString();
  const params = new URLSearchParams(window.location.search);
  const stored = readAttributionStorage();
  const currentPath = `${window.location.pathname}${window.location.search}`;
  const snapshot = { ...stored };

  if (!normalizeValue(snapshot.first_landing_page)) {
    snapshot.first_landing_page = currentPath;
    snapshot.first_seen_at = now;
    snapshot.first_referrer = document.referrer || "";
  }

  const incoming = {};
  TRACKED_ATTRIBUTION_KEYS.forEach((key) => {
    const value = normalizeValue(params.get(key));
    if (value) incoming[key] = value;
  });
  const externalSource = getExternalTrafficSource(document.referrer);
  const isCampaignVisit = Object.keys(incoming).length > 0;
  const isNewTouch = isCampaignVisit || externalSource || !snapshot.last_touch_at;
  if (isNewTouch) {
    // Replace a campaign as a unit so old ad IDs cannot label a new visit.
    TRACKED_ATTRIBUTION_KEYS.forEach((key) => { delete snapshot[key]; });
    const hasGoogleAdsClickId = Boolean(incoming.gclid || incoming.gbraid || incoming.wbraid);
    Object.assign(snapshot, {
      utm_source: incoming.utm_source || (hasGoogleAdsClickId ? "google" : externalSource?.utm_source || "direct"),
      utm_medium: incoming.utm_medium || (hasGoogleAdsClickId ? "cpc" : externalSource?.utm_medium || "none"),
      ...incoming,
    });
    snapshot.last_touch_at = now;
    snapshot.last_referrer = document.referrer || "";
    snapshot.last_landing_page = currentPath;
  }
  snapshot.last_submit_page = currentPath;
  snapshot.lead_source_summary = buildLeadSourceSummary(snapshot);

  writeAttributionStorage(snapshot);
  return snapshot;
}

function populateAttributionFields(form, attribution) {
  if (!form) return;
  const fieldMap = {
    utm_source: attribution.utm_source,
    utm_medium: attribution.utm_medium,
    utm_campaign: attribution.utm_campaign,
    utm_term: attribution.utm_term,
    utm_content: attribution.utm_content,
    gclid: attribution.gclid,
    gbraid: attribution.gbraid,
    wbraid: attribution.wbraid,
    lead_landing_page: attribution.first_landing_page,
    lead_referrer: attribution.last_referrer || attribution.first_referrer,
    lead_submit_page: attribution.last_submit_page,
    lead_first_seen_at: attribution.first_seen_at,
    lead_last_touch_at: attribution.last_touch_at,
    lead_last_landing_page: attribution.last_landing_page,
    lead_source_summary: attribution.lead_source_summary,
  };

  Object.entries(fieldMap).forEach(([name, value]) => {
    const input = form.querySelector(`input[name="${name}"]`);
    if (input) {
      input.value = normalizeValue(value);
    }
  });
}

// Capture the original entry on every guide, not only pages with an inquiry form.
const initialAttribution = buildAttributionSnapshot();

function buildIntakePayload(data) {
  const name = data.get("name") || "New Lead";
  const eventType = data.get("eventType") || "";
  const eventTypeLabels = {
    ...WINTER_TRIP_LABELS,
    airport: "Airport Transfer",
    sports: "Sporting Event / Game Day",
    wedding: "Wedding",
    birthday: "Birthday Celebration",
    nightlife: "Night Out",
    family: "Family Outing / Field Trip",
    golf: "Golf Outing",
    cape: "Cape Cod Trip",
    islandferry: "Island Ferry Transfer",
    whitemountains: "New England Mountain / Fall Foliage",
    bach: "Bachelor/Bachelorette",
    barcrawl: "Boston Bar Crawl",
    local: "Local Day Route",
    concert: "Concert Night",
    corporate: "Corporate Outing",
    shuttlehire: "Shuttle Van Service / Hire",
    other: "Custom Trip",
  };
  const directionLabels = {
    oneWay: "One way",
    roundTrip: "Round trip",
  };
  const addIfPresent = (payload, label, value) => {
    const normalizedValue = (value || "").toString().trim();
    if (normalizedValue) payload[label] = normalizedValue;
  };
  const formatDateForEmail = (value) => {
    const dateParts = (value || "").toString().split("-").map(Number);
    if (dateParts.length !== 3 || dateParts.some((part) => !Number.isFinite(part))) {
      return value || "";
    }

    const [year, month, day] = dateParts;
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(new Date(year, month - 1, day));
  };
  const formatTimeForEmail = (value) => {
    const timeParts = (value || "").toString().split(":").map(Number);
    if (timeParts.length < 2 || timeParts.some((part) => !Number.isFinite(part))) {
      return value || "";
    }

    const [hours, minutes] = timeParts;
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
  };
  const eventTypeLabel = eventTypeLabels[eventType] || toTitleCase(eventType);
  const source = normalizeValue(data.get("utm_source")).toLowerCase();
  const medium = normalizeValue(data.get("utm_medium")).toLowerCase();
  const campaign = normalizeValue(data.get("utm_campaign"));
  const leadSource =
    source === "google" && medium === "cpc"
      ? campaign
        ? `Google Ads (${campaign})`
        : "Google Ads"
      : data.get("lead_source_summary") || "Direct website visit";
  const usesDurationOnly = isDurationTrip(eventType);
  const isRoundTrip = !usesDurationOnly && data.get("tripDirection") === "roundTrip";
  const includesDuration = hasQuoteDuration(eventType);
  const stops = readTripStops(data);
  const hasMain = stops.some((stop) => stop.main);
  const payload = {
    Name: data.get("name") || "",
    Email: data.get("email") || "",
    Phone: data.get("phone") || "",
    "Preferred contact method": toTitleCase(data.get("contactPreference") || ""),
    "Best time to reach them": toTitleCase(data.get("contactTime") || ""),
    "Trip type": eventTypeLabel,
    "Guest count": data.get("guestCount") || "",
    "Event date": formatDateForEmail(data.get("pickupDate")),
    "Pickup time": formatTimeForEmail(data.get("pickupTime")),
    "Pickup location": data.get("pickup") || "",
  };

  if (includesDuration) {
    addIfPresent(
      payload,
      "Duration",
      data.get("durationHours") && `${data.get("durationHours")} hours`
    );
  }

  if (!usesDurationOnly) {
    addIfPresent(
      payload,
      "Direction",
      directionLabels[data.get("tripDirection")] || ""
    );
    addIfPresent(
      payload,
      isRoundTrip ? "Event drop-off time" : "Destination drop-off time",
      formatTimeForEmail(data.get("destinationDropoffTime"))
    );
    addIfPresent(
      payload,
      isRoundTrip ? "Event location" : "Destination location",
      !hasMain && data.get("dropoff")
    );
  }

  if (isRoundTrip) {
    addIfPresent(
      payload,
      "Return pickup time",
      formatTimeForEmail(data.get("destinationPickupTime"))
    );
    addIfPresent(
      payload,
      "Final drop-off location",
      String(data.get("finalDropoff") || "").trim() || "Same as pickup location"
    );
    const destinationStay = Number(data.get("destinationStay"));
    if (!hasMain && destinationStay > 0) addIfPresent(payload, "Time at destination", formatTripStay(destinationStay));
  }

  stops.forEach(({ location, main, arrival, stay }, index) => {
    const label = `Stop ${index + 1}${main ? " (main event)" : ""}`;
    payload[label] = [
      location,
      arrival && `Arrive ${formatTimeForEmail(arrival)}`,
      stay > 0 && `${formatTripStay(stay)} at stop`,
    ].filter(Boolean).join(" | ");
  });

  if (eventType === "shuttlehire") {
    const shuttleTermLabels = {
      single_day: "Single day",
      multi_day: "Multi-day",
      weekly: "Weekly hire",
      monthly: "Monthly / ongoing",
    };
    addIfPresent(
      payload,
      "Shuttle service term",
      shuttleTermLabels[data.get("shuttleHireTerm")] || data.get("shuttleHireTerm")
    );
    addIfPresent(payload, "Expected shuttle schedule", data.get("shuttleSchedule"));
  }

  addIfPresent(payload, "Trip menu selection", data.get("tripPackage"));
  const customServiceLabels = {
    multi_day: "Multi-day or overnight service",
    on_demand: "On-demand or on-call service",
    stay_on_island: "Stay-on-island service",
    multi_stop: "Multi-stop itinerary",
  };
  const customServices = data
    .getAll("customServices")
    .map((service) => customServiceLabels[service] || service)
    .filter(Boolean);
  addIfPresent(payload, "Custom service requests", customServices.join(", "));
  addIfPresent(payload, "Service end date", formatDateForEmail(data.get("serviceEndDate")));
  addIfPresent(payload, "Island", data.get("islandDestination"));
  addIfPresent(payload, "On-call availability window", data.get("onDemandWindow"));
  if (eventType === "sports") {
    addIfPresent(
      payload,
      "Game-day plan",
      SPORTS_PLAN_LABELS[data.get("sportsPlan")] || data.get("sportsPlan")
    );
    addIfPresent(
      payload,
      "Sports venue",
      SPORTS_VENUE_LABELS[data.get("sportsVenue")] || data.get("sportsVenue")
    );
    if (data.get("sportsVenue") === "other") {
      addIfPresent(payload, "Other venue", data.get("otherSportsVenue"));
    }
  }
  addIfPresent(payload, "Route and service details", data.get("notes"));
  addIfPresent(payload, "Lead source", leadSource);
  addIfPresent(payload, "First landing page", data.get("lead_landing_page"));
  addIfPresent(payload, "Latest landing page", data.get("lead_last_landing_page"));
  addIfPresent(payload, "Referring page", data.get("lead_referrer"));
  addIfPresent(
    payload,
    "Google Ads click ID",
    data.get("gclid") || data.get("gbraid") || data.get("wbraid")
  );

  return {
    ...payload,
    _subject: `New Quote Request - ${name} - ${eventTypeLabel}`,
    _template: "table",
    _captcha: "false",
    _cc: "bostonpartyvan@gmail.com",
    _replyto: data.get("email") || "",
  };
}

function buildQuoteReceiptData(data) {
  const eventType = normalizeValue(data.get("eventType"));
  const eventTypeLabels = {
    ...WINTER_TRIP_LABELS,
    airport: "Airport Transfer",
    sports: "Sporting Event / Game Day",
    wedding: "Wedding",
    birthday: "Birthday Celebration",
    nightlife: "Night Out",
    family: "Family Outing / Field Trip",
    golf: "Golf Outing",
    cape: "Cape Cod Trip",
    islandferry: "Island Ferry Transfer",
    whitemountains: "New England Mountain / Fall Foliage",
    bach: "Bachelor/Bachelorette",
    barcrawl: "Boston Bar Crawl",
    local: "Local Day Route",
    concert: "Concert Night",
    corporate: "Corporate Outing",
    shuttlehire: "Shuttle Van Service / Hire",
    other: "Custom Trip",
  };

  return {
    name: normalizeValue(data.get("name")),
    email: normalizeValue(data.get("email")),
    eventType,
    eventTypeLabel: eventTypeLabels[eventType] || "Custom Trip",
    tripDirection: normalizeValue(data.get("tripDirection")),
    sportsVenue: normalizeValue(data.get("sportsVenue")),
    contactPreference: normalizeValue(data.get("contactPreference")),
  };
}

async function sendQuoteReceipt(receipt) {
  if (window.location.protocol === "file:") return;

  const response = await fetch(QUOTE_RECEIPT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(receipt),
  });

  if (!response.ok) {
    throw new Error("Quote confirmation could not be sent.");
  }
}

function buildLeadEventParams(data) {
  const passengerCount = Number(data.get("guestCount"));
  const eventType = data.get("eventType");
  const isDurationOnly = isDurationTrip(eventType);
  const includesDuration = hasQuoteDuration(eventType);
  const eventParams = {
    form_name: "quote_form",
    lead_type: "quote_request",
    contact_preference: normalizeValue(data.get("contactPreference")),
    trip_type: normalizeTripType(eventType),
    trip_direction: isDurationOnly
      ? "duration"
      : data.get("tripDirection") || "unspecified",
    page_path: window.location.pathname,
  };

  if (Number.isFinite(passengerCount) && passengerCount > 0) {
    eventParams.passenger_count = passengerCount;
  }

  const durationHours = Number(data.get("durationHours"));
  if (includesDuration && Number.isFinite(durationHours) && durationHours > 0) {
    eventParams.duration_hours = durationHours;
  }

  const sportsPlan = normalizeValue(data.get("sportsPlan"));
  if (sportsPlan) {
    eventParams.sports_plan = sportsPlan;
  }

  const tripPackage = normalizeValue(data.get("tripPackage"));
  if (tripPackage) {
    eventParams.trip_package = tripPackage;
  }

  const sportsVenue = normalizeValue(data.get("sportsVenue"));
  if (sportsVenue) {
    eventParams.sports_venue = sportsVenue;
  }

  const customServices = data.getAll("customServices").filter(Boolean);
  if (customServices.length) {
    eventParams.custom_services = customServices.join("|");
  }

  const shuttleHireTerm = normalizeValue(data.get("shuttleHireTerm"));
  if (shuttleHireTerm) {
    eventParams.shuttle_hire_term = shuttleHireTerm;
  }

  return eventParams;
}

function getQuoteDateAvailability(pickupDate, now = new Date(), serviceEndDate = "") {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type) => Number(parts.find((entry) => entry.type === type).value);
  // Use Boston's calendar date, including when a visitor is in another timezone.
  const today = new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
  const minimumDate = today.toISOString().slice(0, 10);
  const lastServiceDate = serviceEndDate > pickupDate ? serviceEndDate : pickupDate;
  const unavailable = Boolean(
    pickupDate && pickupDate <= "2027-01-04" && lastServiceDate >= "2026-12-25"
  );
  return {
    minimumDate,
    unavailable,
  };
}

if (quoteForm && quoteSuccess) {
  const pickupDateInput = quoteForm.querySelector('[name="pickupDate"]');
  const unavailableNotice = document.getElementById("quoteUnavailableNotice");
  const quoteSubmitButton = quoteForm.querySelector('button[type="submit"]');
  const pickupTimeInput = quoteForm.querySelector('[name="pickupTime"]');
  const routeNotesInput = quoteForm.querySelector('[name="notes"]');
  const customServiceInputs = quoteForm.querySelectorAll('[name="customServices"]');
  const customServiceOptions = quoteForm.querySelector("[data-custom-service-options]");
  const customServiceFields = quoteForm.querySelectorAll("[data-custom-service-field]");
  const serviceEndDateInput = quoteForm.querySelector('[name="serviceEndDate"]');
  const customServiceNotesHint = quoteForm.querySelector(
    "[data-custom-service-notes-hint]"
  );
  const destinationDropoffTimeInput = quoteForm.querySelector(
    '[name="destinationDropoffTime"]'
  );
  const destinationPickupTimeInput = quoteForm.querySelector(
    '[name="destinationPickupTime"]'
  );
  const quoteRoundTripTimeFields = quoteForm.querySelectorAll(
    "[data-quote-roundtrip-time]"
  );
  const destinationLocationLabel = quoteForm.querySelector(
    "[data-destination-location-label]"
  );
  const dropoffTimeLabel = quoteForm.querySelector("[data-dropoff-time-label]");
  const quoteFinalDropoffField = quoteForm.querySelector("[data-quote-final-dropoff]");
  const finalDropoffInput = quoteForm.querySelector('[name="finalDropoff"]');
  const quoteDirectionField = quoteForm.querySelector(
    "[data-quote-direction-field]"
  );
  const quoteScheduledFields = quoteForm.querySelectorAll(
    "[data-quote-scheduled-field]"
  );
  const quoteDurationField = quoteForm.querySelector(
    "[data-quote-duration-field]"
  );
  const durationHoursInput = quoteForm.querySelector('[name="durationHours"]');
  const pickupLocationInput = quoteForm.querySelector('[name="pickup"]');
  const quoteDirectionInputs = quoteForm.querySelectorAll('[name="tripDirection"]');
  const contactPreferenceInput = quoteForm.querySelector(
    'select[name="contactPreference"]'
  );
  const phoneInput = quoteForm.querySelector('input[name="phone"]');
  const phoneHint = quoteForm.querySelector("[data-phone-hint]");
  const eventTypeInput = quoteForm.querySelector('select[name="eventType"]');
  const quoteStops = setupTripStops(
    quoteForm,
    () => !isDurationTrip(eventTypeInput?.value) &&
      Array.from(quoteDirectionInputs).some((input) => input.checked && input.value === "roundTrip"),
    () => !isDurationTrip(eventTypeInput?.value),
  );
  const quoteShuttleTermField = quoteForm.querySelector(
    "[data-quote-shuttle-term]"
  );
  const quoteShuttleTermInput = quoteForm.querySelector(
    'select[name="shuttleHireTerm"]'
  );
  const quoteShuttleScheduleField = quoteForm.querySelector(
    "[data-quote-shuttle-schedule]"
  );
  const quoteShuttleScheduleInput = quoteForm.querySelector(
    '[name="shuttleSchedule"]'
  );
  const quoteSportsPlanField = quoteForm.querySelector(
    "[data-quote-sports-plan]"
  );
  const quoteSportsPlanInput = quoteForm.querySelector('[name="sportsPlan"]');
  const quoteSportsVenueField = quoteForm.querySelector(
    "[data-quote-sports-venue]"
  );
  const quoteSportsVenueInput = quoteForm.querySelector('[name="sportsVenue"]');
  const quoteOtherVenueField = quoteForm.querySelector(
    "[data-quote-other-venue]"
  );
  const quoteOtherVenueInput = quoteForm.querySelector(
    '[name="otherSportsVenue"]'
  );
  const quoteSportsPlanHint = quoteForm.querySelector(
    "[data-quote-sports-plan-hint]"
  );
  const quoteTripPackageInput = quoteForm.querySelector('[name="tripPackage"]');
  const quoteTripSelection = quoteForm.querySelector("[data-quote-trip-selection]");
  const quoteTripName = quoteForm.querySelector("[data-quote-trip-name]");
  const quoteDetails = quoteForm.querySelector("[data-quote-details]");
  let isApplyingQuoteTripPrefill = false;
  let previousEventType = eventTypeInput?.value || "";
  let hasTrackedQuoteFormStart = false;
  let isSubmittingQuote = false;
  const quoteTripPrefills = {
    "early-booking": { packageName: "Early booking offer", specialOffer: true },
    "airport-transfer": {
      specialOffer: true,
      packageName: "$300 Logan Airport Transfer",
      eventType: "airport",
      tripDirection: "oneWay",
    },
    "sports-dropoff": {
      specialOffer: true,
      packageName: "$400 Game-Day Drop-Off",
      eventType: "sports",
      tripDirection: "oneWay",
    },
    "sports-roundtrip": {
      specialOffer: true,
      packageName: "$600 Game-Day Drop + Pickup",
      eventType: "sports",
      tripDirection: "roundTrip",
    },
    sports: {
      packageName: "Game Night Express",
      eventType: "sports",
    },
    family: { packageName: "Family Day Out", eventType: "family" },
    golf: { packageName: "Tee Time Takeoff", eventType: "golf" },
    holiday: { packageName: WINTER_TRIP_LABELS.holiday, eventType: "holiday" },
    ski: { packageName: WINTER_TRIP_LABELS.ski, eventType: "ski" },
    cape: { packageName: "Cape Escape Route", eventType: "cape" },
    "island-ferry": {
      packageName: "Martha's Vineyard + Nantucket",
      eventType: "islandferry",
    },
    "white-mountains": {
      packageName: "New England Mountain Run",
      eventType: "whitemountains",
    },
    wedding: {
      packageName: "Ceremony + Reception Shuttle",
      eventType: "wedding",
    },
    "wedding-offer": {
      specialOffer: true,
      packageName: "Wedding 5+ Hour Special",
      eventType: "wedding",
    },
    corporate: { packageName: "Team Offsite Transit", eventType: "corporate" },
    shuttlehire: {
      packageName: "Shuttle Van for Hire",
      eventType: "shuttlehire",
      tripDirection: "roundTrip",
    },
    bach: { packageName: "Weekend Party Circuit", eventType: "bach" },
    "bar-crawl": { packageName: "Boston Bar Crawl", eventType: "barcrawl" },
    concert: { packageName: "Showtime Shuttle", eventType: "concert" },
    local: { packageName: "Boston Night Loop", eventType: "local" },
  };
  const setQuoteMessage = (message, stateClass = "") => {
    quoteSuccess.classList.remove("error", "success", "sending");
    if (stateClass) {
      quoteSuccess.classList.add(stateClass);
    }
    quoteSuccess.textContent = message;
    const fallback = document.querySelector(".quote-email-fallback");
    if (fallback) fallback.hidden = stateClass !== "error";
  };

  function trackQuoteFormStart(source) {
    const eventType = eventTypeInput?.value || "";
    if (hasTrackedQuoteFormStart || !eventType) return;

    hasTrackedQuoteFormStart = true;
    trackGa4Event("quote_form_started", {
      form_name: "quote_form",
      trip_type: normalizeTripType(eventType),
      quote_start_source: source,
      page_path: window.location.pathname,
    });
  }

  populateAttributionFields(quoteForm, initialAttribution);

  function syncPhoneRequirement() {
    if (!contactPreferenceInput || !phoneInput) return;
    const requiresPhone = ["text", "call"].includes(contactPreferenceInput.value);
    phoneInput.required = requiresPhone;
    phoneInput.setAttribute("aria-required", requiresPhone ? "true" : "false");
    if (phoneHint) {
      phoneHint.textContent = requiresPhone
        ? " (required for your contact preference)"
        : " (optional)";
    }
    phoneInput.setCustomValidity("");
  }

  function syncCustomServiceDetails() {
    const selectedCustomServices = Array.from(customServiceInputs)
      .filter((input) => input.checked)
      .map((input) => input.value);
    const hasCustomService = selectedCustomServices.length > 0;
    if (hasCustomService && quoteDetails) {
      quoteDetails.open = true;
    }
    if (customServiceOptions) {
      customServiceOptions.open = hasCustomService;
    }
    customServiceFields.forEach((field) => {
      const service = field.dataset.customServiceField;
      const input = field.querySelector("input, select");
      const isRelevant = selectedCustomServices.includes(service);
      field.hidden = !isRelevant;
      if (input) {
        input.required = isRelevant;
        input.disabled = !isRelevant;
      }
    });
    if (serviceEndDateInput) {
      serviceEndDateInput.min = pickupDateInput?.value || "";
    }
    const hasDetailedRouteService = selectedCustomServices.some(
      (service) => ["multi_day", "on_demand", "stay_on_island"].includes(service)
    );
    if (routeNotesInput) {
      routeNotesInput.required = hasDetailedRouteService;
      routeNotesInput.setAttribute("aria-required", hasDetailedRouteService ? "true" : "false");
      routeNotesInput.placeholder = hasDetailedRouteService
        ? "Include dates, route stops, service windows, overnight or ferry details, and when you would like the van on call..."
        : "Include your stop list, timing, special requests, ferry or overnight details, and any times you would like the van on call...";
    }
    if (customServiceNotesHint) {
      customServiceNotesHint.hidden = !hasCustomService;
    }
    syncQuoteDateLimits();
  }

  function syncQuoteSportsPlanAvailability() {
    if (
      !eventTypeInput ||
      !quoteSportsPlanField ||
      !quoteSportsPlanInput ||
      !quoteSportsVenueField ||
      !quoteSportsVenueInput ||
      !quoteOtherVenueField ||
      !quoteOtherVenueInput
    ) {
      return;
    }

    const isSportsTrip = eventTypeInput.value === "sports";
    const sportsVenue = quoteSportsVenueInput.value;
    const tripDirection = Array.from(quoteDirectionInputs).find(
      (input) => input.checked
    )?.value;
    quoteSportsVenueField.hidden = !isSportsTrip;
    quoteSportsVenueInput.required = isSportsTrip;
    quoteSportsPlanField.hidden = !isSportsTrip || !sportsVenue || !tripDirection;
    quoteSportsPlanInput.required =
      isSportsTrip && Boolean(sportsVenue) && Boolean(tripDirection);
    if (!isSportsTrip) {
      quoteSportsPlanInput.value = "";
      quoteSportsVenueInput.value = "";
      quoteOtherVenueField.hidden = true;
      quoteOtherVenueInput.required = false;
      quoteOtherVenueInput.value = "";
      setSelectOptions(quoteSportsPlanInput, [
        { value: "", label: "Select a venue first" },
      ]);
      if (quoteSportsPlanHint) quoteSportsPlanHint.textContent = "";
      return;
    }

    syncQuoteOtherVenueAvailability();
    if (!sportsVenue || !tripDirection) {
      quoteSportsPlanInput.value = "";
      setSelectOptions(quoteSportsPlanInput, [
        {
          value: "",
          label: sportsVenue ? "Select trip direction first" : "Select a venue first",
        },
      ]);
      if (quoteSportsPlanHint) quoteSportsPlanHint.textContent = "";
      return;
    }

    const selectedPlan = quoteSportsPlanInput.value;
    setSelectOptions(
      quoteSportsPlanInput,
      getSportsPlanOptions(sportsVenue, tripDirection)
    );
    if (
      [...quoteSportsPlanInput.options].some(
        (option) => option.value === selectedPlan
      )
    ) {
      quoteSportsPlanInput.value = selectedPlan;
    }
    if (quoteSportsPlanHint) {
      quoteSportsPlanHint.textContent = getSportsPlanHint(sportsVenue);
    }
  }

  function syncQuoteOtherVenueAvailability() {
    if (!quoteSportsVenueInput || !quoteOtherVenueField || !quoteOtherVenueInput) {
      return;
    }

    const isOtherVenue =
      eventTypeInput?.value === "sports" && quoteSportsVenueInput.value === "other";
    quoteOtherVenueField.hidden = !isOtherVenue;
    quoteOtherVenueInput.required = isOtherVenue;
    if (!isOtherVenue) {
      quoteOtherVenueInput.value = "";
    }
  }

  function syncQuoteDateLimits() {
    const endDate = serviceEndDateInput && !serviceEndDateInput.disabled
      ? serviceEndDateInput.value
      : "";
    const { minimumDate, unavailable } = getQuoteDateAvailability(
      pickupDateInput?.value, new Date(), endDate
    );
    const unavailableMessage = unavailable
      ? "We are unavailable December 25, 2026 through January 4, 2027. Please choose dates outside this period."
      : "";
    if (pickupDateInput) {
      pickupDateInput.min = minimumDate;
      pickupDateInput.setCustomValidity(unavailableMessage);
    }
    serviceEndDateInput?.setCustomValidity(endDate ? unavailableMessage : "");
    if (unavailableNotice) {
      unavailableNotice.hidden = !unavailable;
    }
    if (quoteSubmitButton) {
      quoteSubmitButton.disabled = unavailable || isSubmittingQuote;
    }
  }

  function syncQuoteTimingValidity() {
    if (!pickupTimeInput || !destinationDropoffTimeInput) {
      return;
    }

    destinationDropoffTimeInput.setCustomValidity("");
    destinationPickupTimeInput?.setCustomValidity("");
    if (isDurationTrip(eventTypeInput?.value || "") || destinationDropoffTimeInput.disabled) {
      return;
    }
    if (
      pickupTimeInput.value &&
      destinationDropoffTimeInput.value &&
      destinationDropoffTimeInput.value <= pickupTimeInput.value
    ) {
      destinationDropoffTimeInput.setCustomValidity(
        "Destination drop-off time must be after pickup time."
      );
      return;
    }

    const isRoundTrip =
      Array.from(quoteDirectionInputs).find((input) => input.checked)?.value ===
      "roundTrip";
    if (!isRoundTrip || !destinationPickupTimeInput) {
      return;
    }

    if (
      destinationDropoffTimeInput.value &&
      destinationPickupTimeInput.value &&
      destinationPickupTimeInput.value <= destinationDropoffTimeInput.value
    ) {
      destinationPickupTimeInput.setCustomValidity(
        "Destination pickup time must be after the destination drop-off time."
      );
      return;
    }

  }

  function syncQuoteDirectionFields() {
    const isRoundTrip =
      Array.from(quoteDirectionInputs).find((input) => input.checked)?.value ===
      "roundTrip";
    const usesDuration = isDurationTrip(eventTypeInput?.value || "");
    const usesStopAsEvent = quoteStops?.hasMain();
    if (destinationDropoffTimeInput) {
      destinationDropoffTimeInput.disabled = usesDuration || usesStopAsEvent;
      destinationDropoffTimeInput.closest("label").hidden = destinationDropoffTimeInput.disabled;
    }
    quoteDirectionInputs.forEach((input) => {
      input.required = !usesDuration && input.value === "oneWay";
    });
    quoteRoundTripTimeFields.forEach((field) => {
      field.hidden = usesDuration || !isRoundTrip;
      field.querySelector("input, select").disabled = field.hidden;
    });
    if (destinationLocationLabel) {
      destinationLocationLabel.textContent = isRoundTrip
        ? "Event location"
        : "Destination location";
    }
    if (dropoffTimeLabel) {
      dropoffTimeLabel.textContent = isRoundTrip
        ? "Event drop-off time"
        : "Destination drop-off time";
    }
    if (quoteFinalDropoffField) quoteFinalDropoffField.hidden = usesDuration || !isRoundTrip;
    if (finalDropoffInput) finalDropoffInput.disabled = usesDuration || !isRoundTrip;
    quoteStops?.sync();
    if (destinationPickupTimeInput) {
      destinationPickupTimeInput.required = false;
    }
    syncQuoteSportsPlanAvailability();
    syncQuoteTimingValidity();
  }

  function syncQuoteTripFields() {
    const eventType = eventTypeInput?.value || "";
    const usesDurationOnly = isDurationTrip(eventType);
    const includesDuration = hasQuoteDuration(eventType);
    const isShuttleHire = eventType === "shuttlehire";
    if (quoteShuttleTermField) quoteShuttleTermField.hidden = !isShuttleHire;
    if (quoteShuttleTermInput) {
      quoteShuttleTermInput.required = isShuttleHire;
      if (isShuttleHire && !quoteShuttleTermInput.value) {
        quoteShuttleTermInput.value = "single_day";
      } else if (!isShuttleHire) {
        quoteShuttleTermInput.value = "";
      }
    }
    if (quoteShuttleScheduleField) {
      quoteShuttleScheduleField.hidden = !isShuttleHire;
    }
    if (quoteShuttleScheduleInput) {
      quoteShuttleScheduleInput.required = false;
      if (!isShuttleHire) quoteShuttleScheduleInput.value = "";
    }

    if (quoteDirectionField) quoteDirectionField.hidden = usesDurationOnly;
    quoteScheduledFields.forEach((field) => {
      field.hidden = usesDurationOnly;
    });
    if (destinationDropoffTimeInput) {
      destinationDropoffTimeInput.required = false;
    }
    if (quoteDurationField) quoteDurationField.hidden = !includesDuration;
    if (durationHoursInput) {
      const selectedDuration = durationHoursInput.value;
      setSelectOptions(
        durationHoursInput,
        getDurationHourOptions(eventType)
      );
      if (
        Array.from(durationHoursInput.options).some(
          (option) => option.value === selectedDuration
        )
      ) {
        durationHoursInput.value = selectedDuration;
      }
      durationHoursInput.required = includesDuration;
      durationHoursInput.disabled = !includesDuration;
    }
    syncQuoteDirectionFields();
  }

  function clearQuoteTripPrefill() {
    if (quoteTripPackageInput) quoteTripPackageInput.value = "";
    if (quoteTripSelection) quoteTripSelection.hidden = true;
    if (quoteTripName) quoteTripName.textContent = "";
  }

  function applyQuoteTripPrefill(tripKey) {
    const trip = quoteTripPrefills[tripKey];
    if (!trip || (trip.specialOffer && !SPECIAL_OFFERS_ENABLED)) return;

    isApplyingQuoteTripPrefill = true;
    if (eventTypeInput && trip.eventType) {
      eventTypeInput.value = trip.eventType;
      previousEventType = trip.eventType;
    }
    syncQuoteTripFields();
    syncQuoteSportsPlanAvailability();
    if (trip.tripDirection) {
      const directionInput = Array.from(quoteDirectionInputs).find(
        (input) => input.value === trip.tripDirection
      );
      if (directionInput) directionInput.checked = true;
    }
    syncQuoteDirectionFields();
    if (quoteTripPackageInput) quoteTripPackageInput.value = trip.packageName;
    if (quoteTripName) quoteTripName.textContent = trip.packageName;
    if (quoteTripSelection) quoteTripSelection.hidden = false;
    trackQuoteFormStart("trip_menu");
    isApplyingQuoteTripPrefill = false;
  }

  if (contactPreferenceInput) {
    contactPreferenceInput.addEventListener("change", syncPhoneRequirement);
  }

    if (eventTypeInput) {
    eventTypeInput.addEventListener("change", () => {
      if (eventTypeInput.value === "airport") {
        const oneWayInput = Array.from(quoteDirectionInputs).find(
          (input) => input.value === "oneWay"
        );
        if (oneWayInput) oneWayInput.checked = true;
        if (pickupLocationInput && !pickupLocationInput.value.trim()) {
          pickupLocationInput.value = "Logan Airport";
        }
      } else if (previousEventType === "airport" && pickupLocationInput) {
        pickupLocationInput.value = "";
      }
      syncQuoteTripFields();
      syncQuoteSportsPlanAvailability();
      trackQuoteFormStart("form");
      if (!isApplyingQuoteTripPrefill) clearQuoteTripPrefill();
      previousEventType = eventTypeInput.value;
    });
  }

  if (quoteSportsVenueInput) {
    quoteSportsVenueInput.addEventListener("change", () => {
      if (quoteSportsPlanInput) quoteSportsPlanInput.value = "";
      syncQuoteSportsPlanAvailability();
      if (!isApplyingQuoteTripPrefill) clearQuoteTripPrefill();
    });
  }

  quoteDirectionInputs.forEach((input) => {
    input.addEventListener("change", () => {
      syncQuoteDirectionFields();
      if (!isApplyingQuoteTripPrefill) clearQuoteTripPrefill();
    });
  });

  customServiceInputs.forEach((input) => {
    input.addEventListener("change", syncCustomServiceDetails);
  });

  document.querySelectorAll("[data-quote-service]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const helpPanel = link.closest(".estimate-help");
      if (helpPanel) closeEstimateHelpPanel(helpPanel);
      const serviceInput = quoteForm.querySelector(
        `[name="customServices"][value="${link.dataset.quoteService}"]`
      );
      if (serviceInput) serviceInput.checked = true;

      const eventType = link.dataset.quoteEventType;
      if (eventType && eventTypeInput) {
        if (eventTypeInput.value !== eventType) clearQuoteTripPrefill();
        eventTypeInput.value = eventType;
        previousEventType = eventType;
        syncQuoteTripFields();
        syncQuoteSportsPlanAvailability();
        trackQuoteFormStart("custom_service");
      }
      if (estimateForm && estimateResult?.contains(link)) copyEstimateItinerary();
      syncCustomServiceDetails();
      window.requestAnimationFrame(() => {
        quoteForm.scrollIntoView({ behavior: "smooth", block: "start" });
        eventTypeInput?.focus({ preventScroll: true });
      });
    });
  });

  function copyEstimateItinerary() {
    const current = new FormData(quoteForm);
    if (["pickup", "dropoff", "finalDropoff"].some((name) => String(current.get(name) || "").trim())
        || readTripStops(current).length) return;

    const source = new FormData(estimateForm);
    const direction = source.get("tripDirection");
    const roundTrip = direction === "roundTrip";
    const stops = readTripStops(source);
    if (!["pickup", "dropoff", "finalDropoff"].some((name) => String(source.get(name) || "").trim())
        && !stops.length) return;

    if (pickupLocationInput) pickupLocationInput.value = source.get("pickup") || "";
    const usesDuration = isDurationTrip(eventTypeInput?.value);
    if (usesDuration) {
      stops.forEach((stop) => quoteStops?.add(stop));
      if (source.get("dropoff")) quoteStops?.add({
        location: source.get("dropoff"), stay: source.get("destinationStay"), main: true,
      });
      if (source.get("finalDropoff")) quoteStops?.add({ location: source.get("finalDropoff") });
      syncQuoteDirectionFields();
      return;
    }

    const directionInput = Array.from(quoteDirectionInputs).find((input) => input.value === direction);
    if (directionInput) directionInput.checked = true;
    quoteForm.elements.namedItem("dropoff").value = source.get("dropoff") || "";
    if (finalDropoffInput && roundTrip) finalDropoffInput.value = source.get("finalDropoff") || "";
    if (roundTrip) quoteStops?.setEventStay(source.get("destinationStay"));
    stops.forEach((stop) => quoteStops?.add(stop));
    syncQuoteDirectionFields();
  }

  quoteForm.addEventListener("bpv:main-stop-changed", syncQuoteDirectionFields);
  pickupDateInput?.addEventListener("input", syncQuoteDateLimits);
  pickupDateInput?.addEventListener("change", () => {
    syncQuoteDateLimits();
    syncCustomServiceDetails();
  });
  serviceEndDateInput?.addEventListener("input", syncQuoteDateLimits);
  serviceEndDateInput?.addEventListener("change", syncQuoteDateLimits);
  window.addEventListener("pageshow", syncQuoteDateLimits);
  window.addEventListener("focus", syncQuoteDateLimits);

  [
    pickupTimeInput,
    destinationDropoffTimeInput,
    destinationPickupTimeInput,
  ].forEach((input) => {
    input?.addEventListener("change", syncQuoteTimingValidity);
  });

  document.querySelectorAll("[data-quote-trip]").forEach((link) => {
    link.addEventListener("click", () => {
      applyQuoteTripPrefill(link.dataset.quoteTrip);
    });
  });

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      phoneInput.setCustomValidity("");
    });
  }

  syncPhoneRequirement();
  syncCustomServiceDetails();
  populateTimeSelects(quoteForm);
  syncQuoteTripFields();
  syncQuoteSportsPlanAvailability();
  syncQuoteDirectionFields();
  syncQuoteDateLimits();
  syncQuoteTimingValidity();

  const quoteTripFromUrl = new URLSearchParams(window.location.search).get(
    "trip"
  );
  if (quoteTripFromUrl) {
    applyQuoteTripPrefill(quoteTripFromUrl);
  }

  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmittingQuote) return;

    const latestAttribution = buildAttributionSnapshot();
    populateAttributionFields(quoteForm, latestAttribution);
    const data = new FormData(quoteForm);
    const name = data.get("name");
    const requiresPhone = ["text", "call"].includes(data.get("contactPreference"));
    const phoneValue = (data.get("phone") || "").toString().trim();
    const submitButton = quoteForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton ? submitButton.textContent : "";

    syncQuoteDateLimits();
    syncQuoteTimingValidity();
    if (!quoteForm.checkValidity()) {
      quoteForm.reportValidity();
      return;
    }

    if (requiresPhone && !phoneValue) {
      if (phoneInput) {
        phoneInput.setCustomValidity("Please enter a phone number for your preferred contact method.");
        phoneInput.reportValidity();
      }
      setQuoteMessage(
        "Please enter a phone number if you prefer a text or phone call.",
        "error"
      );
      return;
    }

    // Honeypot trap: silently ignore likely bot submissions.
    if ((data.get("_honey") || "").toString().trim() !== "") {
      setQuoteMessage("Thanks! Your request has been received.", "success");
      quoteForm.reset();
      hasTrackedQuoteFormStart = false;
      populateAttributionFields(quoteForm, buildAttributionSnapshot());
      syncPhoneRequirement();
      syncCustomServiceDetails();
      syncQuoteTripFields();
      syncQuoteSportsPlanAvailability();
      syncQuoteDirectionFields();
      syncQuoteDateLimits();
      syncQuoteTimingValidity();
      clearQuoteTripPrefill();
      return;
    }

    try {
      isSubmittingQuote = true;
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
      }

      setQuoteMessage("Sending your request...", "sending");

      const payload = buildIntakePayload(data);
      const receipt = buildQuoteReceiptData(data);
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 20000);
      let response;
      let result;
      try {
        response = await fetch(INTAKE_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        result = await response.json().catch((error) => {
          if (error.name === "AbortError") throw error;
          return {};
        });
      } finally {
        window.clearTimeout(timeout);
      }
      const message = (result.message || "").toString();
      const isSuccess = result.success === true || result.success === "true";

      if (!response.ok || !isSuccess) {
        if (message.toLowerCase().includes("activation")) {
          setQuoteMessage(
            "Our inquiry form is temporarily unavailable. Your details are still here. Please email bostonpartyvan@gmail.com with your trip details.",
            "error"
          );
          trackGa4Event("quote_form_error", { form_name: "quote_form", error_type: "intake_unavailable" });
          return;
        }
        throw new Error(result.message || "Submission failed");
      }

      sendQuoteReceipt(receipt).catch((error) => {
        console.error("Quote confirmation email failed", error);
      });

      setQuoteMessage(
        `Thanks ${name || "there"}! Your inquiry has been received. Andrew will follow up${receipt.contactPreference ? ` by ${{ text: "text", call: "phone", email: "email" }[receipt.contactPreference] || "your preferred contact method"}` : " personally"} after reviewing your trip. Your reservation is not confirmed yet.`,
        "success"
      );
      trackGa4Event("generate_lead", buildLeadEventParams(data));
      trackGoogleAdsQuoteConversion();
      quoteForm.reset();
      hasTrackedQuoteFormStart = false;
      populateAttributionFields(quoteForm, buildAttributionSnapshot());
      syncPhoneRequirement();
      syncCustomServiceDetails();
      syncQuoteTripFields();
      syncQuoteSportsPlanAvailability();
      syncQuoteDirectionFields();
      syncQuoteDateLimits();
      syncQuoteTimingValidity();
      clearQuoteTripPrefill();
    } catch (error) {
      const timedOut = error.name === "AbortError";
      setQuoteMessage(
        timedOut
          ? "We couldn't confirm delivery in time. Your details are still here. Please email bostonpartyvan@gmail.com before resending so we can check for your inquiry."
          : "We couldn't submit your request. Your details are still here. Please try again or email bostonpartyvan@gmail.com with your trip details.",
        "error"
      );
      trackGa4Event("quote_form_error", { form_name: "quote_form", error_type: timedOut ? "timeout" : "submission_failed" });
    } finally {
      isSubmittingQuote = false;
      syncQuoteDateLimits();
      if (submitButton) {
        submitButton.textContent = originalButtonText || "Send Quote Request";
      }
    }
  });
}
