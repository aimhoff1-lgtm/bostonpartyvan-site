const fs = require("node:fs/promises");
const path = require("node:path");
const resorts = require("./ski-resorts.cjs");
const dining = require("./ski-resort-dining.cjs");
const trailMaps = require("./ski-resort-trail-maps.cjs");
const guidePhotos = require("./ski-guide-photos.json");
const { miles: mileage, driveMinutes, shortDriveMinutes } = require("./ski-resort-mileage.cjs");
const locations = require("../guides/ski-resorts/resort-locations.json");
const outline = require("../guides/ski-resorts/new-england-outline.json");

const root = path.join(__dirname, "..");
const site = "https://www.bostonpartyvan.com";
const directoryPath = "guides/ski-resorts";
const directoryUrl = `${site}/${directoryPath}/`;
const imagePath = "assets/images/van-2026/sprinter-front-exterior.webp";
const routeUrl = (resort) => `${directoryUrl}${resort.slug}/`;
const discountSectionId = "bpv-exclusive-discounts";

const escape = (value) => String(value).replace(/[&"<>]/g, (char) => ({
  "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;"
})[char]);

const link = (href, text, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${escape(href)}">${escape(text)}</a>`;
const driveFilters = [[90, "Under 1.5 hr"], [150, "Under 2.5 hr"], [210, "Under 3.5 hr"], ["all", "All resorts"]];
const driveTime = (minutes) => [Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)} hr` : "", minutes % 60 ? `${minutes % 60} min` : ""].filter(Boolean).join(" ");

const diningPhotos = {
  "Woodstock Inn Brewery": "woodstock-inn-brewery",
  "Stickney's Restaurant": "mount-washington-hotel"
};

const venueGalleries = {
  "Pickle Barrel Nightclub": "https://www.picklebarrelnightclub.com/gallery-1",
  "The Wobbly Barn": "https://www.wobblybarn.com/nightclub",
  "The Alchemist Brewery": "https://alchemistbeer.com/",
  "Matterhorn Ski Bar": "https://matterhornskibar.com/",
  "ButtonBall Barn": "https://www.buttonballbarn.com/"
};

function guidePhoto(photo, base, className) {
  if (!photo) return "";
  return `<img class="ski-guide-photo ${className}" src="${base}assets/images/ski-guides/${escape(photo.file)}" alt="${escape(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy" decoding="async" />`;
}

function photoCredits(photos) {
  const entries = photos.filter((photo) => photo && photo.license !== "CC0" && photo.license !== "Public domain");
  if (!entries.length) return "";
  return `
      <details class="ski-photo-credits">
        <summary>Photo credits</summary>
        <ul>
${entries.map((photo) => `          <li>${link(photo.source, photo.title.replace(/\.[^.]+$/, ""))} by ${escape(photo.creator)} &middot; ${link(photo.licenseUrl, photo.license)} &middot; Resized</li>`).join("\n")}
        </ul>
      </details>`;
}

const skiFormLink = (base, form, service, resort) => {
  const params = new URLSearchParams({ [form === "quote" ? "trip" : "estimate"]: "ski", service });
  if (resort) params.set("mountain", `${resort.name}, ${resort.town}`);
  return `${base}index.html?${params}#${form}`;
};

function page({ base, title, description, url, graph, content, css, styles = [], scripts = [] }) {
  const home = `${base}index.html`;
  const quote = `${home}?trip=ski#quote`;
  const estimate = `${home}?estimate=ski#pricing`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escape(title)} | Boston Party Van</title>
  <meta name="description" content="${escape(description)}" />
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="${base}assets/images/favicon-32.png" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Boston Party Van" />
  <meta property="og:title" content="${escape(title)}" />
  <meta property="og:description" content="${escape(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${site}/${imagePath}" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c")}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,400..900;1,900&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${base}style.css?v=1.6.5-brand" />${styles.map((href) => `\n  <link rel="stylesheet" href="${href}" />`).join("")}
  <link rel="stylesheet" href="${css}" />
</head>
<body>
  <header class="site-header">
    <div class="top-strip"><p>Sprinter van bookings for Greater Boston and nearby routes</p></div>
    <div class="nav-wrap">
      <a class="brand" href="${home}" aria-label="Boston Party Van home"><span class="brand-lockup"><img class="brand-logo" src="${base}assets/images/bpv-web-lockup.svg" alt="" aria-hidden="true" /><span class="brand-wordmark">Boston Party Van</span></span></a>
      <button class="menu-toggle" aria-label="Toggle menu">Menu</button>
      <nav class="main-nav" aria-label="Main navigation">${link(`${home}#services`, "Trip Menu")}${link(estimate, "Estimate")}${link(`${base}photos.html`, "Photos")}${link(quote, "Request a Quote", "nav-cta")}</nav>
    </div>
  </header>
  <main class="winter-guide-content ski-resorts">
${content}
  </main>
  <footer class="site-footer"><div><h3>Boston Party Van</h3><p>Private transportation for Greater Boston and New England.</p></div><div>${link(home, "Home")}</div><div>${link(quote, "Request a Quote")}</div></footer>${scripts.map((src) => `\n  <script defer src="${src}"></script>`).join("")}
  <script src="${base}script.js?v=1.6.3-inquiries"></script>
</body>
</html>
`;
}

function breadcrumbs(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item }))
  };
}

function directory() {
  const title = `Boston Ski Day Trips: ${resorts.length} Resorts, Map & Overnight Rides`;
  const description = `Compare ${resorts.length} ski day trips from Boston, including ${Object.keys(shortDriveMinutes).length} drives under two hours. Private rides for up to 14 with gear space, apr\u00e8s stops and custom overnight service.`;
  const list = resorts.map((resort) => {
    const position = locations[resort.slug];
    const miles = mileage[resort.slug];
    const minutes = driveMinutes[resort.slug];
    if (position?.length !== 2 || !position.every(Number.isFinite) || !Number.isFinite(miles) || !Number.isInteger(minutes)) {
      throw new Error(`Missing map position, mileage or drive time for ${resort.slug}`);
    }
    return `        <li data-miles="${miles}" data-latitude="${position[0]}" data-longitude="${position[1]}" data-drive-minutes="${minutes}">
          <h3>${link(`./${resort.slug}/index.html`, resort.name)}</h3>
          <p class="resort-location"><span data-resort-town>${escape(resort.town)}</span> &middot; <span data-drive-miles>About ${miles} mi</span> &middot; <span data-drive-time>${driveTime(minutes)}</span>${shortDriveMinutes[resort.slug] ? ' &middot; <strong class="ski-short-drive" data-short-drive>Under 2 hr drive</strong>' : minutes >= 210 ? " &middot; Overnight recommended" : ""}${resort.bpvDiscount ? ` &middot; ${link(`./${resort.slug}/index.html#${discountSectionId}`, "Discounts available", "ski-discount-link")}` : ""}</p>
          <p>${escape(resort.highlight)}.</p>
          <p>${link(resort.booking, resort.channel)}</p>
        </li>`;
  }).join("\n");
  return page({
    base: "../../", title, description, url: directoryUrl, css: "resorts.css?v=map-credits",
    styles: ["vendor/leaflet.css", "vendor/MarkerCluster.css"],
    scripts: ["vendor/leaflet.js", "vendor/leaflet.markercluster.js", "directory.js?v=drive-time"],
    graph: [
      { "@type": "CollectionPage", url: directoryUrl, name: title, description, mainEntity: { "@id": `${directoryUrl}#mountains` } },
      { "@type": "ItemList", "@id": `${directoryUrl}#mountains`, numberOfItems: resorts.length, itemListElement: resorts.map((resort, i) => ({
        "@type": "ListItem", position: i + 1, name: resort.name, url: routeUrl(resort)
      })) },
      breadcrumbs([["Boston Party Van", `${site}/`], ["Ski resort directory", directoryUrl]])
    ],
    content: `    <section class="section winter-guide-intro">
      <nav class="ski-breadcrumbs" aria-label="Breadcrumb">${link("../boston-ski-trip-transportation/index.html", "Boston ski trips")} <span aria-hidden="true">/</span> <span aria-current="page">Ski resort directory</span></nav>
      <h1 class="ski-directory-title">Pick your mountain. <span>We&rsquo;ll drive.</span></h1>
      <p>From Boston to chairlift, stay for apr&egrave;s, and leave the keys at home. Our private Mercedes Sprinter takes up to 14 from Boston to the slopes and back, with room for everyone&rsquo;s skis, boards, and bags.</p>
      <p>Browse any mountain for a day trip, or pack overnight bags and let Boston Party Van be your ride for an unforgettable weekend.</p>
      <div class="hero-actions">${link(skiFormLink("../../", "quote", "day-trip"), "Request a ski day-trip quote", "btn btn-primary")}${link(skiFormLink("../../", "pricing", "day-trip"), "Estimate a day trip", "btn btn-ghost")}${link("#overnight-ski-service", "Overnight service", "btn btn-ghost")}</div>
    </section>
    <section class="section ski-map-section" data-ski-map-section hidden aria-labelledby="ski-map-title">
      <div class="resort-section-head">
        <h2 id="ski-map-title">Resort map</h2>
        <button type="button" class="btn btn-ghost ski-map-reset" data-ski-map-reset>Reset map</button>
      </div>
      <fieldset class="resort-sort ski-drive-filter">
        <legend>Drive time from Boston</legend>
        <div class="resort-sort-options">${driveFilters.map(([value, label]) => `<label><input name="map-drive-time" type="radio" value="${value}"${value === "all" ? " checked" : ""} /><span>${label}</span></label>`).join("")}</div>
        <p class="resort-location" data-map-count aria-live="polite" aria-atomic="true">Showing ${resorts.length} of ${resorts.length} resorts</p>
      </fieldset>
      <div id="ski-resort-map" aria-label="Interactive map of ski resorts near Boston"></div>
      <details class="ski-map-credit">
        <summary>Map credits &middot; &copy; OpenStreetMap contributors</summary>
        <p>Boundaries: <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html">U.S. Census Bureau</a>. Resort locations: <a href="https://snowguide.com/data">SnowGuide</a>, OpenSkiData / OpenSkiMap, <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, Skimap.org, Who's On First and Mapterhorn. <a href="resort-locations.json">Location data</a> under <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>.</p>
      </details>
      <script type="application/json" id="ski-map-outline">${JSON.stringify(outline).replaceAll("<", "\\u003c")}</script>
    </section>
    <section class="section" aria-labelledby="resort-directory-title">
      <div class="resort-section-head">
        <h2 id="resort-directory-title">Browse resorts</h2>
        <div class="resort-filters" data-resort-filters hidden>
        <label for="resort-drive-time">Filter by drive time</label>
        <select id="resort-drive-time" data-resort-time>${driveFilters.map(([value, label]) => `<option value="${value}"${value === "all" ? " selected" : ""}>${label}</option>`).join("")}</select>
        <fieldset class="resort-sort" data-resort-sort>
          <legend class="resort-sr-only">Sort resorts</legend>
          <div class="resort-sort-options">
            <label><input name="resort-order" type="radio" value="alphabetical" checked /><span>A&ndash;Z</span></label>
            <label><input name="resort-order" type="radio" value="distance" /><span>Distance from Boston</span></label>
          </div>
        </fieldset>
        </div>
      </div>
      <p>Approximate driving miles from Boston Common in downtown Boston, MA. Actual mileage depends on your pickup and route.</p>
      <p class="resort-location" data-resort-count>Showing ${resorts.length} of ${resorts.length} resorts</p>
      <ul class="resort-list" data-resort-list>
${list}
      </ul>
      <p class="ski-map-credit">Driving distance references: <a href="https://www.newenglandtravelplanner.com/outdoor-activities/new-england-skiing/distances-from-boston.html">New England Travel Planner</a>, <a href="https://snowway.app/ski-resorts-near/boston">SnowWay</a> and <a href="https://megapass.info/from/boston/">Megapass.info</a>.</p>
    </section>
    <section class="section" id="overnight-ski-service">
      <h2>Overnight ski trips and weekend van service</h2>
      <p>Want two days on the slopes or a weekend in a mountain town? Ask about round-trip transportation to your hotel or rental, mountain shuttles, or having the van available during specific hours of your stay. Overnight service is quoted for your itinerary; lodging and resort bookings are separate.</p>
      <div class="hero-actions">${link(skiFormLink("../../", "quote", "overnight"), "Ask about overnight ski service", "btn btn-primary")}</div>
      <p>${link("../boston-ski-trip-transportation/index.html", "Group ski transportation from Boston")}</p>
    </section>`
  });
}

function route(resort) {
  const base = "../../../";
  const url = routeUrl(resort);
  const destination = resort.short || resort.name;
  const isWachusett = resort.slug === "wachusett-mountain";
  const heading = isWachusett ? "Private ski shuttle to Wachusett" : `Boston to ${destination} Ski Transportation`;
  const title = isWachusett ? "Boston to Wachusett Mountain: Private Ski Shuttle" : `Boston to ${destination} Ski Day Trips & Overnight Rides`;
  const shortDrive = shortDriveMinutes[resort.slug];
  const description = isWachusett
    ? "Looking for a bus to Wachusett from Boston? Book a private Sprinter for up to 14 with a driver, room for skis and boards, and a return ride on your schedule."
    : `Private ski day trips from Boston to ${destination} for up to 14 guests${shortDrive ? ", typically under two hours away" : ""}. Ask about overnight rides and weekend van service.`;
  const spots = dining[resort.slug];
  const trailMap = trailMaps[resort.slug];
  const isArchiveMap = trailMap?.source === "archive";
  const mountainPhoto = guidePhotos[resort.slug];
  const resortPhoto = guidePhoto(mountainPhoto, base, "ski-intro-photo");
  if (!trailMap) throw new Error(`Missing trail map link for ${resort.slug}`);
  if (!spots?.length) throw new Error(`Missing apr\u00e8s-ski picks for ${resort.slug}`);
  const venues = spots.map((spot) => ({ ...spot, photo: guidePhotos[diningPhotos[spot.name]] }));
  const apres = venues.map((spot) => {
    const venuePhoto = guidePhoto(spot.photo, base, "ski-venue-photo");
    const venueGallery = venueGalleries[spot.name];
    return `        <li>
          <h4>${link(spot.url, spot.name)}</h4>
          <p class="resort-location">${escape(spot.location)}</p>
          <p>${escape(spot.notes)}</p>${venuePhoto ? `\n          ${venuePhoto}` : ""}${venueGallery ? `\n          <p class="ski-venue-gallery">${link(venueGallery, "Photos from the venue")}</p>` : ""}
        </li>`;
  }).join("\n");
  return page({
    base, title, description, url, css: "../resorts.css?v=trail-map",
    graph: [
      { "@type": "WebPage", url, name: title, description, mainEntity: { "@id": `${url}#service` },
        about: { "@type": "Place", name: resort.name, url: resort.resort } },
      { "@type": "Service", "@id": `${url}#service`, url, name: title, description,
        serviceType: ["Private ski day-trip transportation", "Custom overnight ski van service"], areaServed: "Greater Boston",
        provider: { "@id": `${site}/#business` }, image: `${site}/${imagePath}` },
      breadcrumbs([["Boston Party Van", `${site}/`], ["Ski resort directory", directoryUrl], [resort.name, url]])
    ],
    content: `    <section class="section winter-guide-intro">
      <nav class="ski-breadcrumbs" aria-label="Breadcrumb">${link("../index.html", "Ski resort directory")} <span aria-hidden="true">/</span> <span aria-current="page">${escape(resort.name)}</span></nav>
      <p class="eyebrow">${escape(resort.town)}${shortDrive ? " &middot; Under 2 hr from Boston" : resort.edge ? " &middot; Longer day trip" : ""}</p>
      <h1>${escape(heading)}</h1>
      <div class="ski-intro-details${resortPhoto ? " has-resort-photo" : ""}">
        <div class="ski-intro-copy">
          ${isWachusett ? '<p>Ride from Greater Boston to Wachusett Mountain and back in your own Mercedes-Benz Sprinter. Your group of up to 14 gets a dedicated driver, separate space for skis and boards, and a pickup and return that work for everyone.</p>\n          ' : ""}<p class="resort-experience">${escape(resort.experience)}</p>
          <p class="resort-location">About ${mileage[resort.slug]} mi &middot; ${driveTime(driveMinutes[resort.slug])} from Boston Common in light traffic${driveMinutes[resort.slug] >= 210 ? " &middot; Overnight recommended" : ""}</p>
          <div class="hero-actions">${link(skiFormLink(base, "quote", "day-trip", resort), "Request a day-trip quote", "btn btn-primary")}${link(skiFormLink(base, "pricing", "day-trip", resort), "Estimate a day trip", "btn btn-ghost")}${link("#overnight-ski-service", "Overnight options", "btn btn-ghost")}</div>
          <div class="ski-trail-map">
            <a class="ski-trail-map-link" href="${escape(trailMap.url)}"><img src="${base}assets/images/trail-map.svg" alt="" width="22" height="22" /> <span>Trail Map</span>${isArchiveMap ? ' <span class="ski-trail-map-archive">(Archive)</span>' : ""}</a>${isArchiveMap ? ` ${link(resort.resort, "Resort website")}` : ""}
          </div>${isArchiveMap ? '\n          <p class="ski-media-credit">SkiMap.org archives may not reflect current terrain or lifts.</p>' : ""}
        </div>${resortPhoto ? `\n        ${resortPhoto}` : ""}
      </div>
    </section>${resort.bpvDiscount ? `
    <section class="section ski-discount" id="${discountSectionId}" aria-labelledby="ski-discount-title">
      <h2 id="ski-discount-title">BPV-Exclusive Discounts</h2>
      <p>${escape(resort.bpvDiscount)}</p>
      <div class="hero-actions">${link(skiFormLink(base, "quote", "day-trip", resort), "Ask about lift-ticket discounts", "btn btn-primary")}</div>
    </section>` : ""}
    <section class="section">
      <h2>${escape(resort.finish)}</h2>
      <p class="resort-finish">${escape(resort.plan)}</p>
      <h3 id="apres-ski">Apr&egrave;s-ski food and drinks</h3>
      <ul class="apres-spots" aria-labelledby="apres-ski">
${apres}
      </ul>
      <p class="resort-location">Kitchen hours may differ from lift hours. For a larger group, check directly with the venue about seating.</p>
      <p>${link(resort.source, `Explore ${destination}`)}</p>
    </section>
    <section class="section">
      ${isWachusett ? `<h2>Looking for a bus to Wachusett?</h2>
      <p>Book the whole van for your ski club, office outing or group of friends. Start at home, the office or a Boston-area meeting spot. Ski under the lights or stick around for a round at the Coppertop before we drive you home.</p>
      <p>We quote the ride for your whole group based on the route, time and stops. There are no individual seats or fixed departures. Traveling solo? See the resort&rsquo;s ${link("https://www.wachusett.com/the-mountain/your-visit/skitrain/", "Ski Train and shuttle information")}.</p>` : `<h2>A ski day trip from Boston</h2>
      <p>Ride from Greater Boston to ${escape(destination)} and back the same day, with a dedicated driver for up to 14 guests. Skis, boards and bags go in the separate rear cargo area. Build dinner or apr&egrave;s into the ride instead of heading home at last chair.</p>`}
      <figure class="resort-photo"><img src="${base}${imagePath}" alt="Boston Party Van's black Mercedes-Benz Sprinter" loading="lazy" decoding="async" /><figcaption>${link(`${base}photos.html`, "See the Boston Party Van and passenger seating")}</figcaption></figure>
    </section>
    <section class="section" id="overnight-ski-service">
      <h2>Stay overnight or make it a ski weekend</h2>
      <p>Ask about transportation to your hotel or rental, scheduled rides to the mountain, or a van and driver for specific hours of your stay. We quote overnight service around your dates, lodging stop, and driving schedule. Lodging and lift tickets are booked separately.</p>
      <div class="hero-actions">${link(skiFormLink(base, "quote", "overnight", resort), "Ask about overnight ski service", "btn btn-primary")}</div>
    </section>
    <section class="section" id="resort-details">
      <h2>Lift tickets and group bookings</h2>
      <p>${escape(resort.visit)}</p>
      <p>${escape(resort.groups)}</p>
      <p>${[link(resort.booking, resort.channel), ...(resort.bookingLinks || []).map(([label, href]) => link(href, label))].join(" &middot; ")}</p>
      <p>${resort.bpvDiscount ? "Buying regular tickets, rentals or lessons? Book those directly with the mountain." : "Lift tickets, rentals and lessons are booked separately through the resort."} ${link(resort.resort, "Resort visitor information")}</p>
      <p>${link("../index.html", "Compare more ski resorts near Boston")}${isWachusett ? ` &middot; ${link("../../boston-ski-trip-transportation/index.html", "Group ski transportation from Boston")}` : ""}</p>${photoCredits([mountainPhoto, ...venues.map((spot) => spot.photo)])}
    </section>${resort.summerOuting ? `
    <section class="section" aria-labelledby="summer-outing-title">
      <h2 id="summer-outing-title">Trade snow for a summer splash</h2>
      <p>${escape(resort.summerOuting.text)} ${link(resort.summerOuting.url, resort.summerOuting.label)}.</p>
    </section>` : ""}`
  });
}

async function main() {
  const output = path.join(root, directoryPath);
  await fs.mkdir(output, { recursive: true });
  await fs.writeFile(path.join(output, "index.html"), directory());
  for (const resort of resorts) {
    const folder = path.join(output, resort.slug);
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(path.join(folder, "index.html"), route(resort));
  }

  const sitemapPath = path.join(root, "sitemap.xml");
  const sitemap = await fs.readFile(sitemapPath, "utf8");
  const entries = [directoryUrl, ...resorts.map(routeUrl)].map((url) => `  <url>\n    <loc>${url}</loc>\n  </url>`).join("\n");
  const start = "<!-- ski-resorts:start -->";
  const end = "<!-- ski-resorts:end -->";
  const block = `  ${start}\n${entries}\n  ${end}`;
  const first = sitemap.indexOf(start);
  const last = sitemap.indexOf(end);
  if ((first < 0) !== (last < 0) || (first >= 0 && first > last)) throw new Error("Invalid ski resort sitemap block");
  const withBlock = first < 0
    ? sitemap.replace("</urlset>", `${block}\n</urlset>`)
    : sitemap.slice(0, first - 2) + block + sitemap.slice(last + end.length);
  await fs.writeFile(sitemapPath, withBlock);
  console.log(`Built ski resort directory and ${resorts.length} Boston-to-mountain guides.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
