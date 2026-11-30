(() => {
  const PhotoSwipe = window.PhotoSwipe;
  if (typeof PhotoSwipe !== "function") return;

  const historyKey = "bpvPhotoViewer";
  const galleries = new Map();
  const coarsePointer = window.matchMedia("(pointer: coarse)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeViewer;
  let returningToPage = false;

  function openGallery(galleryId, index, fromHistory = false) {
    const photos = galleries.get(galleryId);
    if (activeViewer || returningToPage || !photos?.[index]) return;

    const trigger = photos[index].link;
    const viewer = new PhotoSwipe({
      dataSource: photos.map(({ src, width, height, alt }) => ({ src, width, height, alt })),
      index,
      mainClass: "photo-viewer",
      bgOpacity: 0.98,
      loop: false,
      tapAction: false,
      pinchToClose: false,
      clickToCloseNonZoomable: false,
      returnFocus: false,
      showHideAnimationType: "none",
      zoomAnimationDuration: reducedMotion.matches ? 0 : 220,
      closeTitle: "Close photo viewer",
      zoomTitle: "Zoom in or out",
      arrowPrevTitle: "Previous photo",
      arrowNextTitle: "Next photo",
      indexIndicatorSep: " of ",
      paddingFn: ({ x }) => {
        const compact = x <= 620 || coarsePointer.matches;
        return { top: 72, bottom: compact ? 72 : 24, left: compact ? 12 : 64, right: compact ? 12 : 64 };
      },
    });
    activeViewer = viewer;
    document.documentElement.classList.add("photo-viewer-open");

    // Give the viewer its own Back entry without changing the page URL or scroll target.
    if (!fromHistory) {
      try {
        window.history.pushState({ ...window.history.state, [historyKey]: { galleryId, index } }, "");
      } catch {
        // The close control still works in embedded previews that disallow history changes.
      }
    }

    viewer.on("afterInit", () => {
      viewer.element.setAttribute("aria-label", "Photo viewer");
      viewer.element.setAttribute("aria-modal", "true");
      viewer.element.querySelector(".pswp__counter")?.setAttribute("aria-live", "polite");
    });

    viewer.on("destroy", () => {
      activeViewer = null;
      document.documentElement.classList.remove("photo-viewer-open");
      if (window.history.state?.[historyKey]?.galleryId === galleryId) {
        returningToPage = true;
        window.history.back();
      }
      queueMicrotask(() => trigger.focus({ preventScroll: true }));
    });
    viewer.init();
  }

  document.querySelectorAll("[data-photo-gallery]").forEach((group) => {
    const galleryId = group.dataset.photoGallery;
    if (!galleryId || galleries.has(galleryId)) return;

    const photos = Array.from(group.querySelectorAll("a[data-gallery-image][href]")).flatMap((link) => {
      if (link.closest("[data-photo-gallery]") !== group) return [];
      const image = link.querySelector("img");
      const width = Number(link.dataset.photoWidth || image?.getAttribute("width"));
      const height = Number(link.dataset.photoHeight || image?.getAttribute("height"));
      if (!image || !(width > 0 && height > 0)) return [];
      return [{ link, src: link.href, width, height, alt: image.alt }];
    });
    if (!photos.length) return;

    galleries.set(galleryId, photos);
    photos.forEach(({ link }, index) => {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openGallery(galleryId, index);
      });
    });
  });

  function restoreGallery(state) {
    const entry = state?.[historyKey];
    if (entry) {
      openGallery(entry.galleryId, entry.index, true);
    } else {
      activeViewer?.close();
    }
  }

  window.addEventListener("popstate", (event) => {
    returningToPage = false;
    restoreGallery(event.state);
  });
  restoreGallery(window.history.state);
})();
