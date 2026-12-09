import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
const photos = await readFile(new URL("photos.html", root), "utf8");
const script = await readFile(new URL("script.js", root), "utf8");

test("homepage accepts inquiries without promising availability and states the seating capacity", () => {
  assert.match(html, /Now accepting inquiries/);
  assert.doesNotMatch(html, /Available now/);
  assert.match(html, /confirm availability and transportation arrangements before you book/);
  assert.match(html, /14 passenger seats plus a separate driver seat/);
  assert.match(html, /December 25, 2026 through January 4, 2027/);
  assert.doesNotMatch(html, /2500|MBenzSprinter14PAX|van-interior-rear\.jpg/);
});

test("seasonal promotion preserves the normal brand, cover, and inquiry flow", () => {
  assert.match(html, /<title>Boston Party Van \| Private Group Transportation for Up to 14<\/title>/);
  assert.match(html, /<h1 id="home-heading"><span>Boston<\/span> <span>Party Van<\/span><\/h1>/);
  assert.match(html, /class="seasonal-banner" href="#quote">Holiday parties and ski trips are booking now!/);
  assert.match(html, /<a href="#services">Trip Menu<\/a>/);
  assert.equal((html.match(/class="quick-action-card"/g) || []).length, 3);
  assert.equal((html.match(/class="winter-trip"/g) || []).length, 2);
  assert.doesNotMatch(html, /hero-van-photo|holiday-hero|seasonal-card|data-quote-trip="(?:christmas-party|winter)"/);
  assert.doesNotMatch(script, /packageName: "(?:Holiday Transportation|Office Holiday Party|Christmas Party Transportation|Ski and Snowboard Trip|Winter Group Outing)"/);
  assert.match(photos, /href="index\.html#quote">Request a Quote/);
});

test("the gallery retains the first four van photos without visible captions", async () => {
  const sources = [...photos.matchAll(/<img src="(assets\/images\/van-2026\/[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(sources, [
    "sprinter-front-exterior.webp",
    "sprinter-side-entry.webp",
    "cabin-original.webp",
    "rear-original.webp",
  ].map((name) => `assets/images/van-2026/${name}`));
  for (const source of sources) assert.ok((await stat(new URL(source, root))).size > 1000);
  assert.doesNotMatch(photos, /<figcaption\b/);
  assert.doesNotMatch(photos, /Coming soon|coming soon/);
});

test("the van section describes the cargo space once and keeps the photo gallery", () => {
  const fleet = html.match(/<section id="fleet"[\s\S]*?<\/section>/)?.[0];
  assert.ok(fleet);
  assert.match(html, /href="#fleet">See the Van<\/a>/);
  assert.equal((fleet.match(/Separate rear cargo/g) || []).length, 1);
  assert.doesNotMatch(fleet, /Room for the whole plan/);
  assert.match(fleet, /data-photo-gallery="van"/);
  assert.match(fleet, /href="photos\.html">View all van photos/);
});

test("winter cards lead the trip menu without the homepage holiday calendar", () => {
  assert.match(html, /<section id="services"[^>]*>\s*[\s\S]*?<div class="trip-menu-wrap"[^>]*>\s*<section id="winter"[\s\S]*?<\/section>\s*<div class="package-grid">/);
  const section = html.match(/<section id="winter"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.match(section, /assets\/images\/nightlife\.jpg/);
  assert.match(section, /assets\/images\/mountain-apres-ski-party\.jpg/);
  assert.doesNotMatch(section, /van-2026|Christmas parties/);
  assert.doesNotMatch(html, /2026 holiday calendar|SoWa Christmas Market|La Salette Festival of Lights|winter-event-list/);
});

test("golf, Cape Cod, and island trips appear at the end of the trip menu", () => {
  const tripMenu = html.match(/<section id="services"[\s\S]*?(?=<section id="fleet")/)?.[0];
  assert.ok(tripMenu);
  const packages = [...tripMenu.matchAll(/<article class="package-card package-([a-z-]+)"/g)].map(([, name]) => name);
  assert.deepEqual(packages.slice(0, 2), ["sports", "family"]);
  assert.deepEqual(packages.slice(-3), ["golf", "cape", "island-ferry"]);
});

test("both forms and both winter estimate links offer Holiday Party and Ski Trip", () => {
  const winterSection = html.match(/<section id="winter"[\s\S]*?<\/section>/)?.[0];
  for (const [value, label] of [["holiday", "Holiday Party"], ["ski", "Ski Trip"]]) {
    for (const field of ["tripType", "eventType"]) {
      const select = html.match(new RegExp(`<select name="${field}"[^>]*>[\\s\\S]*?</select>`))?.[0];
      assert.ok(select?.includes(`<option value="${value}">${label}</option>`), field);
    }
    assert.ok(winterSection?.includes(`href="#pricing" data-estimate-trip="${value}"`));
  }
  assert.ok(winterSection?.includes('href="#quote" data-quote-trip="holiday"'));
});

test("the ski card and ski guide link to the resort directory", async () => {
  const skiGuide = await readFile(new URL("guides/boston-ski-trip-transportation/index.html", root), "utf8");
  const skiCard = html.match(/<h3><a[^>]*>Ski trips<\/a><\/h3>[\s\S]*?<\/article>/)?.[0];
  assert.ok(skiCard);
  assert.match(skiCard, /href="guides\/ski-resorts\/index\.html">Ski trips<\/a>/);
  assert.match(skiCard, /href="guides\/ski-resorts\/index\.html">Plan your ski trip<\/a>/);
  assert.doesNotMatch(skiCard, /Browse ski mountains/);
  assert.match(skiGuide, /<section class="section" id="mountains">/);
  for (const mountain of ["Wachusett", "Gunstock", "Loon", "Waterville Valley"]) {
    assert.ok(skiCard.includes(mountain));
  }
  assert.match(skiGuide, /href="\.\.\/ski-resorts\/index\.html"/);
  assert.match(skiGuide, /Book the whole van for your ski club, office outing, or weekend with friends/);
  assert.match(skiGuide, /<h2>Stay for apr\u00e8s-ski<\/h2>/);
});

test("the estimate result uses the inquiry invitation and links to the existing form", () => {
  assert.match(html, /data-estimate-inquiry hidden>\s*Everything looking good\?/);
  assert.match(html, /href="#quote" data-quote-service>Fill out our inquiry form<\/a>/);
  assert.doesNotMatch(html, /Build a detailed quote/);
});

test("homepage structured data remains valid", () => {
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    assert.ok(JSON.parse(json));
  }
});

test("seasonal pages have canonical URLs, matching FAQ schema, and sitemap entries", async () => {
  const sitemap = await readFile(new URL("sitemap.xml", root), "utf8");
  for (const [slug, trip] of [
    ["boston-holiday-party-transportation", "holiday"],
    ["boston-ski-trip-transportation", "ski"],
    ["boston-winter-group-transportation", ""],
  ]) {
    const page = await readFile(new URL(`guides/${slug}/index.html`, root), "utf8");
    const url = `https://www.bostonpartyvan.com/guides/${slug}/`;
    assert.ok(page.includes(`<link rel="canonical" href="${url}"`));
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    assert.equal((page.match(/<h1>/g) || []).length, 1);
    const schema = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const faq = schema["@graph"].find((node) => node["@type"] === "FAQPage");
    assert.ok(faq.mainEntity.length >= 5);
    for (const item of faq.mainEntity) {
      const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      assert.ok(page.includes(`<summary>${escape(item.name)}</summary>`));
      assert.ok(page.includes(`<p>${escape(item.acceptedAnswer.text)}</p>`));
    }
    assert.match(page, /December 25, 2026 through January 4, 2027/);
    assert.ok(page.includes(`href="../../index.html${trip ? `?trip=${trip}` : ""}#quote">Request a Quote`));
    assert.ok(page.includes(`href="../../index.html${trip ? `?estimate=${trip}` : ""}#pricing">Estimate your ride`));
    assert.doesNotMatch(page, /hero-van-photo|holiday-hero/);
  }
});
