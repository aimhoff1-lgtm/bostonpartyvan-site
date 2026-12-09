import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import resorts from "../scripts/ski-resorts.cjs";
import dining from "../scripts/ski-resort-dining.cjs";
import mileageData from "../scripts/ski-resort-mileage.cjs";
import trailMaps from "../scripts/ski-resort-trail-maps.cjs";
import photos from "../scripts/ski-guide-photos.json" with { type: "json" };

const { miles: mileage, driveMinutes, shortDriveMinutes } = mileageData;

const site = "https://www.bostonpartyvan.com";
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const graph = (page) => JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];

test("resort directory links, schema, and sitemap agree in alphabetical order", async () => {
  const directory = await read("guides/ski-resorts/index.html");
  const sitemap = await read("sitemap.xml");
  const crawlerRules = await read("robots.txt");
  const names = resorts.map((resort) => resort.name);
  const slugs = resorts.map((resort) => resort.slug);
  const urls = slugs.map((slug) => `${site}/guides/ski-resorts/${slug}/`);
  assert.deepEqual(names, names.toSorted((a, b) => a.localeCompare(b, "en")));
  assert.match(directory, /<h1 class="ski-directory-title">Pick your mountain\. <span>We&rsquo;ll drive\.<\/span><\/h1>/);
  assert.equal(slugs.length, new Set(slugs).size);
  assert.deepEqual([...directory.matchAll(/<h3><a href="\.\/([^"]+)\/index\.html">/g)].map((m) => m[1]), slugs);
  assert.deepEqual(graph(directory).find((node) => node["@type"] === "ItemList").itemListElement.map((item) => item.url), urls);
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+\/ski-resorts\/[^<]*)<\/loc>/g)].map((m) => m[1]), [
    `${site}/guides/ski-resorts/`, ...urls
  ]);
  assert.match(crawlerRules, /User-agent: OAI-SearchBot\nAllow: \//);
});

test("all directory entries have a sortable road distance and a licensed resort position", async () => {
  const directory = await read("guides/ski-resorts/index.html");
  const locations = JSON.parse(await read("guides/ski-resorts/resort-locations.json"));
  assert.match(locations._license, /ODbL 1\.0/);
  const mapCredits = directory.match(/<details class="ski-map-credit">([\s\S]*?)<\/details>/)?.[1];
  assert.match(mapCredits, /<summary>Map credits &middot; &copy; OpenStreetMap contributors<\/summary>/);
  assert.match(mapCredits, /href="resort-locations\.json"/);
  assert.match(mapCredits, /href="https:\/\/opendatacommons\.org\/licenses\/odbl\/1-0\/"/);
  assert.match(directory, /Approximate driving miles from Boston Common/);
  assert.match(directory, /id="ski-map-outline"/);
  assert.match(directory, /value="alphabetical" checked/);
  assert.match(directory, /value="distance"/);
  assert.match(directory, /Browse any mountain for a day trip, or pack overnight bags and let Boston Party Van be your ride/);
  assert.equal((directory.match(/data-short-drive>/g) || []).length, Object.keys(shortDriveMinutes).length);
  assert.ok(Object.values(shortDriveMinutes).every((minutes) => minutes > 0 && minutes < 120));
  assert.equal(shortDriveMinutes["whaleback-mountain"], undefined);
  const entries = [...directory.matchAll(/<li data-miles="(\d+)" data-latitude="([\d.]+)" data-longitude="(-[\d.]+)" data-drive-minutes="(\d+)">/g)];
  assert.equal(entries.length, resorts.length);
  assert.equal(Object.keys(mileage).length, resorts.length);
  assert.equal(Object.keys(driveMinutes).length, resorts.length);
  assert.equal(Object.keys(locations).filter((key) => !key.startsWith("_")).length, resorts.length);
  for (const [index, resort] of resorts.entries()) {
    const [, miles, latitude, longitude, minutes] = entries[index].map(Number);
    assert.equal(miles, mileage[resort.slug]);
    assert.equal(minutes, driveMinutes[resort.slug]);
    assert.deepEqual([latitude, longitude], locations[resort.slug]);
    assert.ok(miles >= 10 && miles < 275);
    assert.ok(minutes >= 25 && minutes < 270);
    assert.ok(latitude > 41 && latitude < 46 && longitude > -74 && longitude < -70);
  }
});

test("only confirmed BPV lift-ticket offers get a directory badge and details link", async () => {
  const directory = await read("guides/ski-resorts/index.html");
  const featured = resorts.filter((resort) => resort.bpvDiscount).map((resort) => resort.slug);
  assert.ok(featured.includes("pats-peak"));
  const offers = [...directory.matchAll(/href="\.\/([^/]+)\/index\.html#bpv-exclusive-discounts">Discounts available<\/a>/g)].map((match) => match[1]);
  assert.deepEqual(offers, featured);
  for (const resort of resorts) {
    const html = await read(`guides/ski-resorts/${resort.slug}/index.html`);
    const section = html.match(/<section [^>]+id="bpv-exclusive-discounts"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.equal(Boolean(section), Boolean(resort.bpvDiscount), resort.slug);
    if (section) {
      assert.match(section, /BPV-Exclusive Discounts/);
      assert.match(section, /Details on request/);
      assert.match(section, /trip=ski&amp;service=day-trip&amp;mountain=[^"]+#quote/);
      assert.doesNotMatch(section, /\$\s*\d|\d+\s*%/);
    }
  }
});

test("the map and list offer the same drive-time limits and keep longer trips available", async () => {
  const directory = await read("guides/ski-resorts/index.html");
  const values = ["90", "150", "210", "all"];
  assert.deepEqual([...directory.matchAll(/name="map-drive-time" type="radio" value="([^"]+)"/g)].map(([, value]) => value), values);
  const select = directory.match(/<select id="resort-drive-time"[^>]*>(.*?)<\/select>/)?.[1];
  assert.deepEqual([...select.matchAll(/<option value="([^"]+)"/g)].map(([, value]) => value), values);
  assert.ok(driveMinutes.sugarloaf >= 210);
  assert.ok(driveMinutes["jay-peak"] >= 210);
  assert.ok(driveMinutes.attitash < 210);
  assert.ok(driveMinutes["jiminy-peak"] > 150);
  assert.ok(driveMinutes["blue-hills"] < 90);
});

test("each resort leads with a distinct experience before booking information", async () => {
  const experiences = new Set();
  const finishes = new Set();
  for (const resort of resorts) {
    const page = await read(`guides/ski-resorts/${resort.slug}/index.html`);
    const destination = resort.short || resort.name;
    const heading = resort.slug === "wachusett-mountain"
      ? "Private ski shuttle to Wachusett"
      : `Boston to ${destination.replaceAll("&", "&amp;")} Ski Transportation`;
    assert.ok(page.includes(`<h1>${heading}</h1>`), resort.slug);
    const experience = page.match(/<p class="resort-experience">(.*?)<\/p>/)?.[1];
    const finish = page.match(/<p class="resort-finish">(.*?)<\/p>/)?.[1];
    assert.ok(experience && !experiences.has(experience), resort.slug);
    assert.ok(finish && !finishes.has(finish), resort.slug);
    assert.ok(page.indexOf(experience) < page.indexOf(finish), resort.slug);
    assert.ok(page.indexOf(finish) < page.indexOf('id="resort-details"'), resort.slug);
    assert.ok(new URL(resort.source).protocol === "https:" && page.includes(`href="${resort.source}"`), resort.slug);
    experiences.add(experience);
    finishes.add(finish);
    assert.ok(page.includes(`href="${resort.booking}"`), resort.slug);
    assert.match(page, /href="\.\.\/\.\.\/\.\.\/index\.html\?trip=ski&amp;service=day-trip&amp;mountain=[^"]+#quote"/);
    assert.match(page, /href="\.\.\/\.\.\/\.\.\/index\.html\?estimate=ski&amp;service=day-trip&amp;mountain=[^"]+#pricing"/);
    assert.match(page, /href="\.\.\/\.\.\/\.\.\/index\.html\?trip=ski&amp;service=overnight&amp;mountain=[^"]+#quote"/);
    assert.equal(page.includes("Under 2 hr from Boston"), Boolean(shortDriveMinutes[resort.slug]), resort.slug);
    const service = graph(page).find((node) => node["@type"] === "Service");
    assert.equal(service.provider["@id"], `${site}/#business`);
    assert.ok(service.serviceType.includes("Private ski day-trip transportation"));
    assert.ok(service.serviceType.includes("Custom overnight ski van service"));
    assert.ok(page.includes(`rel="canonical" href="${service.url}"`), resort.slug);
  }
});

test("Wachusett and group ski landing pages answer distinct searches and link to each other", async () => {
  const wachusettPath = "guides/ski-resorts/wachusett-mountain/";
  const groupPath = "guides/boston-ski-trip-transportation/";
  const wachusett = await read(`${wachusettPath}index.html`);
  const group = await read(`${groupPath}index.html`);
  const home = await read("index.html");
  const sitemap = await read("sitemap.xml");
  assert.match(wachusett, /<h2>Looking for a bus to Wachusett\?<\/h2>/);
  assert.match(wachusett, /no individual seats or fixed departures/);
  assert.match(wachusett, /href="https:\/\/www\.wachusett\.com\/the-mountain\/your-visit\/skitrain\/"/);
  assert.match(wachusett, /href="\.\.\/\.\.\/boston-ski-trip-transportation\/index\.html">Group ski transportation from Boston/);
  assert.match(group, /href="\.\.\/ski-resorts\/wachusett-mountain\/index\.html">Private ride to Wachusett Mountain/);
  assert.match(group, /<h2>Group transportation to ski resorts<\/h2>/);
  const groupGraph = graph(group);
  const service = groupGraph.find((node) => node["@type"] === "Service");
  assert.ok(service.serviceType.includes("Private group transportation to ski resorts"));
  assert.equal(groupGraph.find((node) => node["@type"] === "WebPage").mainEntity["@id"], service["@id"]);
  for (const [page, routePath] of [[wachusett, wachusettPath], [group, groupPath]]) {
    assert.ok(home.includes(`href="${routePath}index.html"`));
    assert.ok(page.includes(`rel="canonical" href="${site}/${routePath}"`));
    assert.ok(sitemap.includes(`<loc>${site}/${routePath}</loc>`));
    assert.match(page, /name="robots" content="index,follow/);
  }
});

test("every resort page links two or three distinct après-ski picks with locations", async () => {
  assert.deepEqual(Object.keys(dining).sort(), resorts.map((resort) => resort.slug).sort());
  for (const resort of resorts) {
    const picks = dining[resort.slug];
    assert.ok(picks.length >= 2 && picks.length <= 3, resort.slug);
    assert.equal(new Set(picks.map((spot) => spot.url)).size, picks.length, resort.slug);
    const page = await read(`guides/ski-resorts/${resort.slug}/index.html`);
    const section = page.match(/<ul class="apres-spots" aria-labelledby="apres-ski">([\s\S]*?)<\/ul>/)?.[1];
    assert.ok(section, resort.slug);
    assert.equal((section.match(/<p class="resort-location">/g) || []).length, picks.length, resort.slug);
    const links = [...section.matchAll(/<h4><a href="([^"]+)">/g)].map(([, url]) => url);
    assert.deepEqual(links, picks.map((spot) => spot.url.replaceAll("&", "&amp;")), resort.slug);
    for (const spot of picks) assert.equal(new URL(spot.url).protocol, "https:", spot.name);
    assert.ok(page.indexOf('id="apres-ski"') < page.indexOf('id="resort-details"'), resort.slug);
  }
});

test("every mountain links directly to its official map or a clearly labeled archive", async () => {
  assert.deepEqual(Object.keys(trailMaps).sort(), resorts.map((r) => r.slug).sort());
  for (const resort of resorts) {
    const page = await read(`guides/ski-resorts/${resort.slug}/index.html`);
    const map = trailMaps[resort.slug];
    const source = new URL(map.url);
    const media = page.match(/<section class="section winter-guide-intro"[\s\S]*?<\/section>/)?.[0];
    const control = media?.match(/<a class="ski-trail-map-link"[^>]*>[\s\S]*?<\/a>/)?.[0];
    assert.ok(control?.includes(`href="${map.url.replaceAll("&", "&amp;")}"`), resort.slug);
    assert.match(control, /<img src="\.\.\/\.\.\/\.\.\/assets\/images\/trail-map\.svg" alt="" width="22" height="22" \/>/);
    assert.match(control, /<span>Trail Map<\/span>/);
    assert.doesNotMatch(media, /<h2\b|ski-mountain-media/);
    assert.equal(source.protocol, "https:");
    if (map.source === "archive") {
      assert.equal(source.hostname, "skimap.org");
      assert.match(control, /\(Archive\)/);
      assert.match(media, /SkiMap.org archives may not reflect current terrain/);
      assert.ok(media.includes(`href="${resort.resort}"`));
    } else {
      assert.doesNotMatch(control, /\(Archive\)/);
    }
  }
});

test("ski photos load local assets and only required credits appear at the bottom", async () => {
  const allGuides = await Promise.all(resorts.map((r) => read(`guides/ski-resorts/${r.slug}/index.html`)));
  assert.ok(Object.keys(photos).length >= 10);
  for (const [key, photo] of Object.entries(photos)) {
    assert.equal(photo.file, `${key}.webp`);
    const image = await readFile(new URL(`../assets/images/ski-guides/${photo.file}`, import.meta.url));
    assert.equal(image.subarray(8, 12).toString(), "WEBP");
    assert.ok(photo.width > 0 && photo.height > 0 && photo.creator && photo.alt && photo.title);
    assert.equal(new URL(photo.source).hostname, "commons.wikimedia.org");
    assert.match(photo.license, /^(CC BY(-SA)? [234]\.\d|CC0|Public domain)$/);
    if (photo.license !== "Public domain") assert.equal(new URL(photo.licenseUrl).hostname, "creativecommons.org");
    const photoPages = allGuides.filter((html) => html.includes(`ski-guides/${photo.file}"`));
    assert.ok(photoPages.length > 0, key);
    for (const guide of photoPages) {
      assert.doesNotMatch(guide, /<figcaption class="ski-media-credit"/, key);
      if (photo.license === "CC0" || photo.license === "Public domain") {
        assert.ok(!guide.includes(photo.source), key);
        continue;
      }
      const credits = guide.match(/<details class="ski-photo-credits">[\s\S]*?<\/details>/)?.[0];
      assert.ok(credits && guide.indexOf(credits) > guide.indexOf('id="resort-details"'), key);
      const credit = [...credits.matchAll(/<li>[\s\S]*?<\/li>/g)]
        .find(([html]) => html.includes(`href="${photo.source}"`))?.[0];
      assert.ok(credit?.includes(`href="${photo.licenseUrl}"`) && credit.includes(photo.license) && credit.includes("Resized"), key);
    }
  }
});
