const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, devices } = require("playwright");

const root = path.resolve(__dirname, "..");
const origin = process.env.BPV_TEST_ORIGIN;
const url = (file) => origin ? new URL(file, origin).href : pathToFileURL(path.join(root, file)).href;
const screenshots = process.env.BPV_GALLERY_SCREENSHOTS;

async function swipeOrPinch(page, from, to) {
  const client = await page.context().newCDPSession(page);
  try {
    const send = (type, positions) => client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: positions.map(([x, y], id) => ({ x, y, id })),
    });
    await send("touchStart", from);
    for (let step = 1; step <= 8; step++) {
      await send("touchMove", from.map(([x, y], index) => [
        x + (to[index][0] - x) * step / 8,
        y + (to[index][1] - y) * step / 8,
      ]));
    }
    await send("touchEnd", []);
  } finally {
    await client.detach();
  }
}

async function checkGallery(browser, options, mobile) {
  const context = await browser.newContext(options);
  const issues = [];
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const tap = (locator) => mobile ? locator.tap() : locator.click();
    page.on("pageerror", (error) => issues.push(error.message));
    await page.route(/^https?:\/\//, (route) => (
      origin && route.request().url().startsWith(new URL(origin).origin + "/")
        ? route.continue()
        : route.abort()
    ));

    await page.goto(url("index.html"));
    await page.goto(url("photos.html"));
    const galleryUrl = page.url();
    const photos = page.locator(".van-gallery [data-gallery-image]");
    const trigger = photos.nth(1);
    const viewer = page.getByRole("dialog", { name: "Photo viewer" });
    const close = viewer.getByRole("button", { name: "Close photo viewer" });
    const activePhoto = viewer.locator('.pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)');
    const verifyPhoto = async (position, filename, total = 4) => {
      await page.waitForFunction(({ counter, filename }) => {
        const image = document.querySelector('.photo-viewer .pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)');
        return (
          document.querySelector(".photo-viewer .pswp__counter")?.textContent === counter &&
          image?.naturalWidth > 0 &&
          image.src.endsWith(filename)
        );
      }, { counter: `${position} of ${total}`, filename });
    };

    assert.equal(await photos.count(), 4);
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; } .site-header *, .site-header { transition: none !important; }" });
    await page.evaluate(() => window.scrollTo(0, 200));
    await page.locator(".site-header.is-compact").waitFor();
    await trigger.scrollIntoViewIfNeeded();
    const scrollY = await page.evaluate(() => window.scrollY);
    if (mobile) {
      await trigger.tap();
    } else {
      await trigger.focus();
      await page.keyboard.press("Enter");
    }
    await viewer.waitFor();
    assert.equal(page.url(), galleryUrl);
    assert.equal(context.pages().length, 1);
    await verifyPhoto(2, "sprinter-side-entry.webp");
    const closeBox = await close.boundingBox();
    assert.ok(closeBox.width >= 44 && closeBox.height >= 44 && closeBox.y >= 0);
    if (screenshots) {
      await page.screenshot({ path: path.join(screenshots, `gallery-viewer-${options.viewport.width}.png`) });
    }

    if (mobile) {
      await swipeOrPinch(page, [[316, 390]], [[80, 390]]);
    } else {
      await page.keyboard.press("ArrowRight");
    }
    await verifyPhoto(3, "cabin-original.webp");
    await tap(viewer.getByRole("button", { name: "Previous photo" }));
    await verifyPhoto(2, "sprinter-side-entry.webp");

    const fitted = (await activePhoto.boundingBox()).width;
    await tap(viewer.getByRole("button", { name: "Zoom in or out" }));
    await page.waitForFunction((width) => (
      document.querySelector('.photo-viewer .pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)')
        ?.getBoundingClientRect().width > width * 1.2
    ), fitted);
    await tap(viewer.getByRole("button", { name: "Zoom in or out" }));
    await page.waitForFunction((width) => (
      Math.abs(document.querySelector('.photo-viewer .pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)')
        ?.getBoundingClientRect().width - width) < 2
    ), fitted);
    if (mobile) {
      await swipeOrPinch(page, [[140, 375], [245, 435]], [[74, 325], [310, 485]]);
      assert.ok((await activePhoto.boundingBox()).width > fitted * 1.2, "pinch zooms the photo");
    }

    await page.goBack();
    await viewer.waitFor({ state: "detached" });
    assert.equal(page.url(), galleryUrl);
    assert.ok(Math.abs(await page.evaluate(() => window.scrollY) - scrollY) < 2);
    assert.ok(await trigger.evaluate((el) => document.activeElement === el));
    await page.goForward();
    await viewer.waitFor();
    await verifyPhoto(2, "sprinter-side-entry.webp");
    if (mobile) {
      await close.tap();
    } else {
      await page.keyboard.press("Escape");
    }
    await viewer.waitFor({ state: "detached" });
    await page.waitForFunction(() => !window.history.state?.bpvPhotoViewer);
    assert.equal(page.url(), galleryUrl);
    assert.ok(Math.abs(await page.evaluate(() => window.scrollY) - scrollY) < 2);

    await page.goto(url("index.html"));
    await tap(page.locator(".fleet-interior summary"));
    await tap(page.locator(".fleet-interior [data-gallery-image]").first());
    await viewer.waitFor();
    await verifyPhoto(2, "cabin-original.webp", 3);
    await tap(close);
    await viewer.waitFor({ state: "detached" });
    assert.equal(await page.locator(".fleet-interior").getAttribute("open"), "");
    assert.deepEqual(issues, []);
    console.log(`${options.viewport.width}px ${mobile ? "touch" : "desktop"}: both galleries, zoom, navigation, Back/Forward, and focus/scroll restoration passed`);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await checkGallery(browser, { viewport: { width: 1440, height: 900 } }, false);
    await checkGallery(browser, devices["iPhone 13"], true);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
