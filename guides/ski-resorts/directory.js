(() => {
  const list = document.querySelector("[data-resort-list]");
  const options = document.querySelector("[data-resort-sort]");
  const timeSelect = document.querySelector("[data-resort-time]");
  const listFilters = document.querySelector("[data-resort-filters]");
  const count = document.querySelector("[data-resort-count]");
  const mapCount = document.querySelector("[data-map-count]");
  if (!list || !options || !timeSelect || !listFilters || !count) return;

  const mapTimes = Array.from(document.querySelectorAll('input[name="map-drive-time"]'));
  let applyMapFilter = () => {};

  const resorts = Array.from(list.children, (row, order) => ({
    row,
    order,
    name: row.querySelector("h3 a").textContent,
    link: row.querySelector("h3 a").href,
    miles: Number(row.dataset.miles),
    minutes: Number(row.dataset.driveMinutes),
    coordinates: [Number(row.dataset.latitude), Number(row.dataset.longitude)],
    location: row.querySelector("[data-resort-town]").textContent.trim(),
    driveTime: row.querySelector("[data-drive-time]").textContent.trim()
  }));

  function sortResorts() {
    const selected = options.querySelector('input[name="resort-order"]:checked');
    const sorted = selected?.value === "distance"
      ? resorts.slice().sort((a, b) => a.miles - b.miles || a.order - b.order)
      : resorts;
    list.append(...sorted.map((resort) => resort.row));
  }

  options.addEventListener("change", sortResorts);
  sortResorts();

  function filterResorts(value) {
    const visible = [];
    const limit = value === "all" ? Infinity : Number(value);
    for (const resort of resorts) {
      resort.row.hidden = resort.minutes >= limit;
      if (!resort.row.hidden) visible.push(resort);
    }
    timeSelect.value = value;
    for (const input of mapTimes) input.checked = input.value === value;
    count.textContent = `Showing ${visible.length} of ${resorts.length} resorts`;
    if (mapCount) mapCount.textContent = count.textContent;
    applyMapFilter(visible);
  }

  for (const input of mapTimes) input.addEventListener("change", () => filterResorts(input.value));
  timeSelect.addEventListener("change", () => filterResorts(timeSelect.value));
  listFilters.hidden = false;
  filterResorts(timeSelect.value);

  const L = window.L;
  const section = document.querySelector("[data-ski-map-section]");
  const outline = document.getElementById("ski-map-outline");
  if (!L?.markerClusterGroup || !section || !outline) return;

  const boston = [42.3551, -71.0657];
  const element = document.getElementById("ski-resort-map");
  const reset = section.querySelector("[data-ski-map-reset]");
  let map;
  try {
    const geography = JSON.parse(outline.textContent);
    section.hidden = false;
    map = L.map(element, {
      attributionControl: false,
      scrollWheelZoom: false,
      minZoom: 6,
      maxZoom: 12,
      maxBounds: [[40, -76], [46.5, -67]],
      // Keep reset and cluster navigation synchronous, especially on touch devices.
      zoomAnimation: false
    });
    map.getContainer().setAttribute("role", "region");
    L.geoJSON(geography, {
      interactive: false,
      style: { color: "#879f9b", weight: 1.25, opacity: 1, fillColor: "#e4eee6", fillOpacity: 1 }
    }).addTo(map);

    const labels = map.createPane("sitemapPlaceLabels");
    labels.style.zIndex = "410";
    labels.style.pointerEvents = "none";
    const mapLabels = [
      ["VT", 44.09, -72.74], ["NH", 43.60, -71.73], ["ME", 44.58, -70.20],
      ["NY", 42.73, -73.96], ["MA", 42.31, -72.37], ["CT", 41.77, -72.33],
      ["RI", 41.67, -71.52]
    ];
    for (const [name, lat, lng] of mapLabels) {
      L.marker([lat, lng], {
        pane: "sitemapPlaceLabels", interactive: false, keyboard: false,
        icon: L.divIcon({ className: "ski-map-state", html: name, iconSize: [28, 16] })
      }).addTo(map);
    }
    L.marker(boston, {
      keyboard: false,
      interactive: false,
      icon: L.divIcon({
        className: "ski-map-origin",
        html: '<span aria-hidden="true"></span><strong>Boston</strong>',
        iconSize: [62, 18],
        iconAnchor: [6, 9]
      })
    }).addTo(map);

    const pins = L.markerClusterGroup({
      maxClusterRadius: 31,
      showCoverageOnHover: false,
      animate: false,
      iconCreateFunction(cluster) {
        const count = document.createElement("span");
        count.textContent = cluster.getChildCount();
        count.setAttribute("aria-label", `${count.textContent} nearby resorts`);
        return L.divIcon({ className: "ski-map-cluster", html: count, iconSize: [30, 30] });
      }
    });
    const icon = L.divIcon({ className: "ski-map-pin", html: '<span aria-hidden="true"></span>', iconSize: [24, 24] });
    const markers = new Map();
    let keyboardInput = false;
    element.addEventListener("keydown", () => { keyboardInput = true; });
    element.addEventListener("pointerdown", () => { keyboardInput = false; });

    for (const resort of resorts) {
      const marker = L.marker(resort.coordinates, { icon, title: resort.name, riseOnHover: true });
      const popup = document.createElement("div");
      const name = document.createElement("h3");
      name.textContent = resort.name;
      const distance = document.createElement("p");
      distance.textContent = `${resort.location} · About ${resort.miles} mi · ${resort.driveTime} from Boston`;
      const guide = document.createElement("a");
      guide.href = resort.link;
      guide.className = "ski-map-guide-link";
      guide.textContent = "View Boston Party Van guide";

      const directions = document.createElement("a");
      const google = new URL("https://www.google.com/maps/dir/");
      google.search = new URLSearchParams({
        api: "1", origin: "Boston Common, Boston, MA", destination: `${resort.name}, ${resort.location}`, travelmode: "driving"
      });
      directions.href = google;
      directions.textContent = "Google Maps directions";
      directions.className = "ski-map-directions";

      popup.append(name, distance, guide, directions);
      marker.bindPopup(popup, { minWidth: 150, maxWidth: 225, autoPanPadding: [16, 16] });
      marker.on("add", () => marker.getElement()?.setAttribute("aria-label", resort.name));
      marker.on("popupopen", () => {
        if (keyboardInput) requestAnimationFrame(() => guide.focus({ preventScroll: true }));
      });
      markers.set(resort, marker);
    }
    pins.addTo(map);
    applyMapFilter = (visible) => {
      map.stop();
      map.closePopup();
      pins.clearLayers();
      const bounds = L.latLngBounds([boston, ...visible.map((resort) => resort.coordinates)]);
      map.fitBounds(bounds, { padding: [12, 22], maxZoom: 9, animate: false });
      pins.addLayers(visible.map((resort) => markers.get(resort)));
    };
    filterResorts(timeSelect.value);
    reset.addEventListener("click", () => filterResorts("all"));
  } catch (error) {
    applyMapFilter = () => {};
    map?.remove();
    section.hidden = true;
    console.warn("Could not show the ski resort map", error);
  }
})();
