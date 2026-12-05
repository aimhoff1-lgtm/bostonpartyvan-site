(() => {
  document.getElementById("ride-locations")?.remove();
  if (!["http:", "https:"].includes(location.protocol)) return;

  const estimate = document.getElementById("estimateForm");
  const routeControls = estimate?.querySelector("[data-google-route]");
  if (!routeControls) return;
  const selectedPlaces = new WeakMap();

  function within(promise, ms) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Maps request timed out")), ms);
      promise.then(resolve, reject).finally(() => clearTimeout(timer));
    });
  }

  async function configure() {
    const response = await fetch("/api/maps-config", {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return;
    const { enabled, key } = await response.json();
    if (!enabled || typeof key !== "string" || !key) return;

    let mapsPromise;
    let authFailed = false;
    async function library(name) {
      if (authFailed) throw new Error("Maps is unavailable");
      mapsPromise ||= new Promise((resolve, reject) => {
        const url = new URL("https://maps.googleapis.com/maps/api/js");
        url.search = new URLSearchParams({
          key,
          v: "weekly",
          loading: "async",
          callback: "bpvMapsReady",
          auth_referrer_policy: "origin",
          region: "US",
          language: "en",
        });
        window.bpvMapsReady = () => resolve(window.google.maps);
        window.gm_authFailure = () => {
          authFailed = true;
          reject(new Error("Maps could not authenticate"));
        };
        const script = document.createElement("script");
        script.src = url.href;
        script.async = true;
        script.onerror = () => {
          script.remove();
          reject(new Error("Maps could not load"));
        };
        document.head.append(script);
      }).catch((error) => {
        mapsPromise = undefined;
        throw error;
      });
      const maps = await within(mapsPromise, 6500);
      if (authFailed) throw new Error("Maps is unavailable");
      return within(maps.importLibrary(name), 6500);
    }

    routeControls.hidden = false;
    const quoteNotice = document.querySelector("[data-google-quote-notice]");
    if (quoteNotice) quoteNotice.hidden = false;
    setupSuggestions(library);
    setupMileage(library);
  }

  function setupSuggestions(library) {
    const selector = 'input[name="pickup"], input[name="dropoff"], input[name="stopLocation"], input[name="finalDropoff"]';
    const revisions = new WeakMap();
    const popup = document.createElement("div");
    popup.className = "maps-suggestions";
    popup.hidden = true;
    const list = document.createElement("div");
    list.id = "maps-suggestions-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Location suggestions");
    const attribution = document.createElement("span");
    attribution.className = "maps-attribution";
    attribution.setAttribute("translate", "no");
    attribution.textContent = "Google Maps";
    popup.append(list, attribution);
    document.body.append(popup);

    let input;
    let session;
    let choices = [];
    let highlighted = -1;
    let sequence = 0;
    let timer;
    let tap;

    function close() {
      clearTimeout(timer);
      sequence++;
      choices = [];
      highlighted = -1;
      tap = null;
      list.replaceChildren();
      popup.hidden = true;
      input?.setAttribute("aria-expanded", "false");
      input?.removeAttribute("aria-activedescendant");
    }

    function release() {
      close();
      if (!input) return;
      for (const name of ["role", "aria-autocomplete", "aria-controls", "aria-expanded"]) {
        input.removeAttribute(name);
      }
      input = null;
      session = null;
    }

    function position() {
      if (popup.hidden || !input) return;
      const box = input.getBoundingClientRect();
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop || 0;
      const bottom = top + (viewport?.height || innerHeight);
      if (!box.height || box.bottom < top || box.top > bottom) {
        close();
        return;
      }
      const below = bottom - box.bottom - 10;
      const above = box.top - top - 10;
      const opensAbove = below < 165 && above > below;
      list.style.maxHeight = `${Math.max(58, Math.min(220, (opensAbove ? above : below) - 29))}px`;
      popup.style.width = `${box.width}px`;
      popup.style.left = `${box.left}px`;
      popup.style.top = `${opensAbove ? Math.max(top + 4, box.top - popup.offsetHeight - 4) : box.bottom + 4}px`;
    }

    function highlight(index) {
      highlighted = index;
      Array.from(list.children).forEach((option, i) => {
        option.setAttribute("aria-selected", String(i === index));
      });
      const option = list.children[index];
      input?.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }

    async function select(index) {
      const field = input;
      const prediction = choices[index];
      if (!field || !prediction) return;
      const previousText = field.value;
      const revision = revisions.get(field);
      close();
      session = null;

      try {
        const place = prediction.toPlace();
        await within(place.fetchFields({ fields: ["formattedAddress", "addressComponents"] }), 5500);
        if (!field.isConnected || field.value !== previousText || revisions.get(field) !== revision) return;
        // Only a selected street address becomes part of the inquiry; other place data is transient.
        const hasStreetNumber = place.addressComponents?.some((component) => component.types.includes("street_number"));
        if (hasStreetNumber && place.formattedAddress) field.value = place.formattedAddress;
        if (prediction.placeId) selectedPlaces.set(field, { text: field.value.trim(), id: prediction.placeId });
        field.dispatchEvent(new Event("input", { bubbles: true }));
      } catch {
        // The typed address stays in the form when place details are unavailable.
      }
    }

    function activate(target) {
      if (target === input) return;
      release();
      if (!target.matches?.(selector) || target.disabled || target.readOnly) return;
      input = target;
      input.removeAttribute("list");
      input.autocomplete = "off";
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-controls", list.id);
      input.setAttribute("aria-autocomplete", "list");
      input.setAttribute("aria-expanded", "false");
    }
    document.addEventListener("focusin", ({ target }) => activate(target));
    document.addEventListener("focusout", ({ target }) => {
      if (target === input) release();
    });
    function queueLookup(target) {
      if (target !== input && target === document.activeElement && target.matches?.(selector)) activate(target);
      if (target !== input) return;
      selectedPlaces.delete(target);
      revisions.set(target, (revisions.get(target) || 0) + 1);
      close();
      const text = target.value.trim();
      if (text.length < 3 || text.length > 120) return;
      const request = sequence;

      timer = setTimeout(async () => {
        const current = () => request === sequence && input === target && target.isConnected && !target.disabled;
        try {
          const { AutocompleteSessionToken, AutocompleteSuggestion } = await library("places");
          if (!current()) return;
          session ||= new AutocompleteSessionToken();
          const street = text.match(/^(\d+[a-z]?)\s+([a-z])(?:\s+(?:s|st|str|stre|stree|street)\.?)?$/i);
          const localStreet = street ? `${street[1]} ${street[2]} St, South Boston, MA` : null;
          const lookup = (input) => within(AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input,
            sessionToken: session,
            locationBias: { center: { lat: 42.3601, lng: -71.0589 }, radius: 50000 },
            includedRegionCodes: ["us"],
            region: "us",
          }), 5000);
          let { suggestions } = await lookup(localStreet || text);
          if (current() && localStreet && !suggestions.length) {
            ({ suggestions } = await lookup(text));
          }
          if (!current()) return;
          choices = suggestions.map((item) => item.placePrediction).filter(Boolean).slice(0, 5);
          if (!choices.length) return;
          choices.forEach((prediction, index) => {
            const option = document.createElement("div");
            option.id = `maps-option-${index}`;
            option.setAttribute("role", "option");
            option.setAttribute("aria-selected", "false");
            option.dataset.option = String(index);
            option.textContent = prediction.text.toString();
            list.append(option);
          });
          popup.hidden = false;
          target.setAttribute("aria-expanded", "true");
          position();
        } catch {
          if (current()) release();
        }
      }, 300);
    }

    document.addEventListener("input", (event) => {
      if (event.isTrusted) queueLookup(event.target);
    });
    if (document.activeElement?.matches(selector)) queueLookup(document.activeElement);

    // Safari may not synthesize a click after a touch whose pointerdown was canceled.
    list.addEventListener("pointerdown", (event) => {
      const option = event.target.closest("[data-option]");
      if (!option || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      if (event.pointerType === "touch") {
        tap = { id: event.pointerId, x: event.clientX, y: event.clientY, option };
      }
    });
    function isTap(event) {
      return tap?.id === event.pointerId && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 10;
    }
    list.addEventListener("pointermove", (event) => {
      if (tap?.id === event.pointerId && !isTap(event)) tap = null;
    });
    list.addEventListener("pointercancel", (event) => {
      if (tap?.id === event.pointerId) tap = null;
    });
    list.addEventListener("pointerup", (event) => {
      if (tap?.id !== event.pointerId) return;
      const option = isTap(event) && tap.option;
      tap = null;
      if (option && event.target.closest("[data-option]") === option) select(Number(option.dataset.option));
    });
    list.addEventListener("click", (event) => {
      const option = event.target.closest("[data-option]");
      if (option) select(Number(option.dataset.option));
    });
    document.addEventListener("keydown", (event) => {
      if (event.target !== input || popup.hidden || event.isComposing) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const direction = event.key === "ArrowDown" ? 1 : -1;
        highlight(highlighted < 0 && direction < 0 ? choices.length - 1
          : (highlighted + direction + choices.length) % choices.length);
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Enter" && highlighted >= 0) {
        event.preventDefault();
        select(highlighted);
      }
    });
    document.addEventListener("reset", release);
    window.addEventListener("scroll", position, { passive: true });
    window.addEventListener("resize", position);
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
  }

  function setupMileage(library) {
    const button = routeControls.querySelector("[data-google-mileage]");
    const note = routeControls.querySelector("[data-google-route-note]");
    const fingerprint = (data) => JSON.stringify([
      readEstimateWaypoints(data), data.get("miles"), data.get("totalRouteMiles"),
    ]);
    function waypoint(address) {
      for (const field of estimate.elements) {
        const selected = selectedPlaces.get(field);
        if (!field.disabled && selected?.text === address && field.value.trim() === address) {
          return `places/${selected.id}`;
        }
      }
      return address;
    }

    button.addEventListener("click", async () => {
      const data = new FormData(estimate);
      const points = readEstimateWaypoints(data);
      if (points.length < 2) {
        note.textContent = "Add a pickup and destination, or enter mileage manually.";
        return;
      }
      if (points.length > 12) {
        note.textContent = "Enter mileage manually for a route with more than 10 intermediate stops.";
        return;
      }
      const original = fingerprint(data);
      button.disabled = true;
      note.textContent = "Looking up driving miles...";
      try {
        const { Route } = await library("routes");
        const { routes } = await within(Route.computeRoutes({
          origin: waypoint(points[0]),
          destination: waypoint(points.at(-1)),
          intermediates: points.slice(1, -1).map((address) => ({ location: waypoint(address) })),
          travelMode: "DRIVING",
          routingPreference: "TRAFFIC_UNAWARE",
          fields: ["distanceMeters", "durationMillis"],
        }), 7500);
        if (original !== fingerprint(new FormData(estimate))) {
          note.textContent = "The route or mileage changed. Get driving miles again or keep your entry.";
          return;
        }
        const { distanceMeters, durationMillis } = routes[0] || {};
        if (!Number.isFinite(distanceMeters) || !Number.isFinite(durationMillis)) {
          throw new Error("No usable route");
        }
        estimate.dispatchEvent(new CustomEvent("bpv:route-measured", {
          detail: { distanceMeters, durationMillis, signature: JSON.stringify(points) },
        }));
      } catch {
        note.textContent = "Driving miles are unavailable. You can still enter mileage manually.";
      } finally {
        button.disabled = false;
      }
    });
  }

  configure().catch(() => {});
})();
