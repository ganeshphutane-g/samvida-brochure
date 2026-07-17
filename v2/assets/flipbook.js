/* Samvida A4 flipbook engine
   Pages live on a fixed A4 canvas (794 x 1123). Fourteen physical sheets
   (recto/verso) flip in 3D. The whole book scales to the viewport:
   two-page spread in landscape, single page in portrait. */

(function () {
  "use strict";

  var PW = 794;
  var PH = 1123;
  var DOUBLE_MS = 260;   // window to distinguish a page-turn tap from a zoom double-tap

  var stage = document.getElementById("bookStage");
  var scaler = document.getElementById("bookScaler");
  var shifter = document.getElementById("bookShifter");
  var book = document.getElementById("book");
  var sheets = Array.prototype.slice.call(book.querySelectorAll(".sheet"));
  var faces = Array.prototype.slice.call(book.querySelectorAll(".face"));

  var N = sheets.length;            // 14 sheets
  var TOTAL = N * 2;                // 28 pages

  var currentPageEl = document.getElementById("currentPage");
  var totalPagesEl = document.getElementById("totalPages");
  var progressBar = document.getElementById("progressBar");
  var currentTitle = document.getElementById("currentTitle");
  var statusEl = document.getElementById("pageStatus");
  var prevButton = document.getElementById("previousButton");
  var nextButton = document.getElementById("nextButton");
  var fullscreenButton = document.getElementById("fullscreenButton");
  var chapterLinks = Array.prototype.slice.call(document.querySelectorAll(".chapter-link"));

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var FLIP_MS = function () { return reducedMotion.matches ? 1 : 950; };
  var supportsInert = "inert" in HTMLElement.prototype;

  /* stage furniture generated here so the markup stays about content */
  var shadow = document.createElement("div");
  shadow.className = "book-shadow";
  var stackLeft = document.createElement("div");
  stackLeft.className = "stack-edge stack-edge--left";
  var stackRight = document.createElement("div");
  stackRight.className = "stack-edge stack-edge--right";
  /* keep flat decor out of the book's 3D rendering context */
  shifter.insertBefore(stackRight, book);
  shifter.insertBefore(stackLeft, book);
  shifter.insertBefore(shadow, stackLeft);

  /* let keyboard/programmatic focus land on a turned-to page */
  var pageBodies = Array.prototype.map.call(faces, function (face) {
    var body = face.querySelector(".page-body");
    if (body && !body.hasAttribute("tabindex")) body.setAttribute("tabindex", "-1");
    return body;
  });

  /* ---------------------------------------------------------------- state */

  var page = 1;                     // current page 1..TOTAL
  var mode = "spread";              // "spread" | "single"
  var scale = 1;
  var zoom = 1;
  var panX = 0;
  var panY = 0;
  var stageW = 0;
  var stageH = 0;
  var lastHashPage = 0;

  var sheetTimers = [];             // pending staggered flips
  var settleTimers = [];            // pending z-index settles
  var booted = false;               // first measure snaps instead of animating

  function flippedCount() { return Math.floor(page / 2); }
  function clampPage(p) { return Math.max(1, Math.min(TOTAL, p)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function pageFace(p) { return faces[p - 1]; }

  /* ------------------------------------------------------------ transforms */

  function applyScaler() {
    scaler.style.transform =
      "translate(" + panX + "px, " + panY + "px) scale(" + (scale * zoom) + ")";
  }

  function applyShifter() {
    var f = flippedCount();
    var tx = 0;
    if (mode === "single") {
      tx = page % 2 === 0 ? PW / 2 : -PW / 2;
    } else {
      if (f === 0) tx = -PW / 2;
      else if (f === N) tx = PW / 2;
    }
    shifter.style.transform = "translateX(" + tx + "px)";
  }

  function measure() {
    var rect = stage.getBoundingClientRect();
    if (rect.width < 32 || rect.height < 32) {
      /* stylesheet or layout not ready yet — try again next frame */
      window.requestAnimationFrame(measure);
      return;
    }
    stageW = rect.width;
    stageH = rect.height;
    var nextMode = stageW / stageH >= 1.1 ? "spread" : "single";
    /* A spread can afford breathing room; a phone cannot. On a narrow screen the
       page is width-bound, so claim nearly all of it — every percent here is
       real millimetres of type before the reader has to zoom. */
    var pad2 = nextMode === "single" ? 0.985 : 0.94;
    var w = nextMode === "spread" ? PW * 2 : PW;
    var nextScale = Math.min((stageW * pad2) / w, (stageH * pad2) / PH);

    var modeChanged = nextMode !== mode;
    mode = nextMode;
    scale = nextScale;

    if (zoom > 1) {
      /* a resized stage invalidates the zoom focal point */
      zoom = 1;
      panX = 0;
      panY = 0;
      stage.classList.remove("is-zoomed");
    }

    if (modeChanged || !booted) {
      /* snap, do not animate a layout change or the first paint */
      shifter.style.transition = "none";
      scaler.style.transition = "none";
      applyShifter();
      applyScaler();
      void shifter.offsetWidth;
      shifter.style.transition = "";
      scaler.style.transition = "";
    } else {
      applyScaler();
    }
    booted = true;
    render(true);
  }

  /* -------------------------------------------------------------- z-order */

  function normalZ(i) {
    return sheets[i].classList.contains("is-flipped") ? 1 + i : 1 + N - i;
  }

  function settleZ(i) {
    sheets[i].style.zIndex = String(normalZ(i));
    sheets[i].style.willChange = "";
  }

  sheets.forEach(function (sheet, i) {
    sheet.addEventListener("transitionend", function (event) {
      if (event.propertyName === "transform" && event.target === sheet) {
        if (settleTimers[i]) { clearTimeout(settleTimers[i]); settleTimers[i] = null; }
        settleZ(i);
      }
    });
  });

  function flipSheet(i, flipped, elevation, instant) {
    var sheet = sheets[i];
    if (sheet.classList.contains("is-flipped") === flipped) return;
    if (settleTimers[i]) { clearTimeout(settleTimers[i]); settleTimers[i] = null; }
    sheet.style.willChange = "transform";
    sheet.style.zIndex = String(elevation);
    if (instant) {
      sheet.style.transition = "none";
      sheet.classList.toggle("is-flipped", flipped);
      void sheet.offsetWidth;
      sheet.style.transition = "";
      settleZ(i);
    } else {
      sheet.classList.toggle("is-flipped", flipped);
      settleTimers[i] = window.setTimeout(function () {
        settleTimers[i] = null;
        settleZ(i);
      }, FLIP_MS() + 240);
    }
  }

  /* Bring every sheet to the state implied by `page`. When more than one leaf
     must move and motion is allowed, stagger them into a ripple. This is the
     ONLY place sheets are flipped, so the animated jump never races render(). */
  function syncSheets(instant) {
    var f = flippedCount();
    var list = [];
    sheets.forEach(function (sheet, i) {
      if (sheet.classList.contains("is-flipped") !== (i < f)) {
        list.push(i);
      } else if (!sheet.style.willChange) {
        sheet.style.zIndex = String(normalZ(i));
      }
    });
    if (!list.length) return;

    var forward = list[0] < f;                       // sheets are becoming flipped
    list.sort(function (a, b) { return forward ? a - b : b - a; });

    var animate = !instant && !reducedMotion.matches;
    var stagger = animate && list.length > 1 ? Math.max(38, 300 / list.length) : 0;

    list.forEach(function (i, k) {
      var want = i < f;
      var elevation = want ? 60 + i : 60 + (N - i);
      if (sheetTimers[i]) { clearTimeout(sheetTimers[i]); sheetTimers[i] = null; }
      if (stagger) {
        sheetTimers[i] = window.setTimeout(function () {
          sheetTimers[i] = null;
          flipSheet(i, want, elevation, false);
        }, k * stagger);
      } else {
        flipSheet(i, want, elevation, instant);
      }
    });
  }

  /* --------------------------------------------------------------- render */

  function visiblePages() {
    if (mode === "single") return [page];
    var f = flippedCount();
    if (f === 0) return [1];
    if (f === N) return [TOTAL];
    return [f * 2, f * 2 + 1];
  }

  /* aria-hidden + inert (or a tabindex fallback) for off-spread pages */
  function setFaceActive(face, shown) {
    face.setAttribute("aria-hidden", shown ? "false" : "true");
    if (supportsInert) {
      face.inert = !shown;
      return;
    }
    var focusables = face.querySelectorAll("a[href], button, [tabindex]");
    Array.prototype.forEach.call(focusables, function (el) {
      if (shown) {
        if (el.dataset.flipTab !== undefined) {
          if (el.dataset.flipTab === "") el.removeAttribute("tabindex");
          else el.setAttribute("tabindex", el.dataset.flipTab);
          delete el.dataset.flipTab;
        }
      } else if (el.dataset.flipTab === undefined) {
        el.dataset.flipTab = el.getAttribute("tabindex") || "";
        el.setAttribute("tabindex", "-1");
      }
    });
  }

  function render(instant) {
    syncSheets(instant);

    var f = flippedCount();
    applyShifter();

    /* book poses + fore-edge page blocks */
    book.classList.toggle("at-start", f === 0);
    book.classList.toggle("at-end", f === N);
    shifter.classList.toggle("at-start", f === 0);
    shifter.classList.toggle("at-end", f === N);
    stackLeft.style.setProperty("--stack", Math.min(24, f * 2) + "px");
    stackRight.style.setProperty("--stack", Math.min(24, (N - f) * 2) + "px");

    /* chrome */
    var vis = visiblePages();
    currentPageEl.textContent = vis.length === 2 ? pad(vis[0]) + "–" + pad(vis[1]) : pad(vis[0]);
    totalPagesEl.textContent = pad(TOTAL);
    progressBar.style.width = ((page - 1) / (TOTAL - 1)) * 100 + "%";

    var focusPage = mode === "single" ? page : vis[vis.length - 1];
    var face = pageFace(focusPage);
    currentTitle.textContent = face ? face.dataset.title : "";

    /* move focus off a control before it becomes disabled, or it drops to body */
    var wantPrevOff = page <= 1;
    var wantNextOff = page >= TOTAL;
    if (wantPrevOff && document.activeElement === prevButton && !wantNextOff) nextButton.focus();
    if (wantNextOff && document.activeElement === nextButton && !wantPrevOff) prevButton.focus();
    prevButton.disabled = wantPrevOff;
    nextButton.disabled = wantNextOff;

    var active = null;
    chapterLinks.forEach(function (link) {
      link.classList.remove("is-active");
      if (page >= parseInt(link.dataset.go, 10)) active = link;
    });
    if (page < parseInt(chapterLinks[0].dataset.go, 10)) active = null;
    if (active) active.classList.add("is-active");

    /* keep hidden pages out of the tab order and away from readers */
    faces.forEach(function (el, idx) {
      setFaceActive(el, vis.indexOf(idx + 1) !== -1);
    });

    /* hint the browser about the neighbourhood */
    for (var p = Math.max(1, page - 2); p <= Math.min(TOTAL, page + 4); p++) {
      var near = pageFace(p);
      if (!near) continue;
      Array.prototype.forEach.call(near.querySelectorAll("img[loading='lazy']"), function (img) {
        img.loading = "eager";
      });
    }

    if (!instant) {
      var msg = vis.length === 2
        ? "Pages " + vis[0] + " and " + vis[1] + " of " + TOTAL
        : "Page " + vis[0] + " of " + TOTAL;
      statusEl.textContent = msg + ". " + (face ? face.dataset.title : "");
    }
  }

  function updateHash() {
    if (page === lastHashPage) return;
    lastHashPage = page;
    if (history.replaceState) {
      try { history.replaceState(null, "", "#p" + page); } catch (e) { /* about:srcdoc etc. */ }
    }
  }

  function focusVisiblePage() {
    var vis = visiblePages();
    var body = pageBodies[vis[0] - 1];
    if (body && body.focus) {
      try { body.focus({ preventScroll: true }); } catch (e) { body.focus(); }
    }
  }

  /* ----------------------------------------------------------- navigation */

  function goTo(target, opts) {
    opts = opts || {};
    target = clampPage(target);
    if (target === page) return;

    var prevActive = document.activeElement;
    page = target;

    unzoom();
    render(false);
    updateHash();

    /* if the element that had focus just flipped out of view, follow the page */
    if (!opts.noFocus && prevActive && prevActive !== document.body && prevActive.closest) {
      var host = prevActive.closest(".face");
      if (host && host.getAttribute("aria-hidden") === "true") focusVisiblePage();
    }
  }

  function next() {
    if (mode === "single") { goTo(page + 1); return; }
    var f = flippedCount();
    if (f >= N) return;
    goTo(f === N - 1 ? TOTAL : (f + 1) * 2 + 1);
  }

  function prev() {
    if (mode === "single") { goTo(page - 1); return; }
    var f = flippedCount();
    if (f <= 0) return;
    goTo(f === 1 ? 1 : (f - 1) * 2);
  }

  prevButton.addEventListener("click", prev);
  nextButton.addEventListener("click", next);

  /* chapter + contents links (also fires for keyboard activation) */
  document.addEventListener("click", function (event) {
    var go = event.target.closest("[data-go]");
    if (!go) return;
    event.preventDefault();
    goTo(parseInt(go.dataset.go, 10));
  });

  /* ------------------------------------------------------------- keyboard */

  window.addEventListener("keydown", function (event) {
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;   // leave browser shortcuts alone
    var tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || (document.activeElement && document.activeElement.isContentEditable)) return;

    switch (event.key) {
      case "ArrowRight":
      case "PageDown":
        event.preventDefault(); next(); break;
      case "ArrowLeft":
      case "PageUp":
        event.preventDefault(); prev(); break;
      case " ":
      case "Spacebar":
        if (!event.target.closest || !event.target.closest("button, a")) {
          event.preventDefault(); next();
        }
        break;
      case "Home":
        event.preventDefault(); goTo(1); break;
      case "End":
        event.preventDefault(); goTo(TOTAL); break;
      case "Escape":
        if (zoom > 1) { unzoom(); }
        break;
    }
  });

  /* ------------------------------------------ pointer: swipe, tap-turn, zoom */

  var pointer = null;
  var lastTap = { time: 0, x: 0, y: 0 };
  var tapTimer = null;
  var lastPointerType = "mouse";

  function clearTapTurn() {
    if (tapTimer) { clearTimeout(tapTimer); tapTimer = null; }
  }

  stage.addEventListener("pointerdown", function (event) {
    if (event.target.closest("a, button")) { pointer = null; return; }
    pointer = {
      id: event.pointerId,
      type: event.pointerType,
      x: event.clientX,
      y: event.clientY,
      panX: panX,
      panY: panY,
      moved: false,
      /* anywhere on the leaf stack counts: a tap can land on .face, on a bare
         .sheet (where the facing leaf is turned away), or on .book itself */
      inBook: Boolean(event.target.closest(".book"))
    };
    if (zoom > 1) {
      stage.classList.add("is-panning");
      try { stage.setPointerCapture(event.pointerId); } catch (e) {}
    }
  });

  stage.addEventListener("pointermove", function (event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    var dx = event.clientX - pointer.x;
    var dy = event.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) pointer.moved = true;
    if (zoom > 1) {
      panX = clampPan(pointer.panX + dx, maxPanX());
      panY = clampPan(pointer.panY + dy, maxPanY());
      scaler.style.transition = "none";
      applyScaler();
    }
  });

  stage.addEventListener("pointerup", function (event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    var dx = event.clientX - pointer.x;
    var dy = event.clientY - pointer.y;
    var cx = event.clientX;
    var cy = event.clientY;
    var pType = pointer.type;
    var inBook = pointer.inBook;
    var moved = pointer.moved;
    pointer = null;
    lastPointerType = pType;

    stage.classList.remove("is-panning");
    scaler.style.transition = "";

    /* swipe to turn — touch/pen only, so a mouse text-selection drag never flips */
    if (zoom === 1 && pType !== "mouse" &&
        Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next(); else prev();
      return;
    }

    if (moved) return;

    /* preserve an active text selection instead of turning */
    var sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length > 0) return;

    /* touch/pen double-tap zooms; mouse uses the native dblclick handler below */
    var now = Date.now();
    var isDouble = pType !== "mouse" &&
      now - lastTap.time < DOUBLE_MS &&
      Math.abs(cx - lastTap.x) < 34 && Math.abs(cy - lastTap.y) < 34;

    if (isDouble) {
      clearTapTurn();
      lastTap.time = 0;
      toggleZoom(cx, cy);
      return;
    }

    lastTap = { time: now, x: cx, y: cy };

    /* Defer the turn so a double-tap / double-click can promote it to a zoom.
       Direction always comes from which half of the stage was tapped: the book
       is centred, so in a spread the spine sits on the centre line (left half =
       verso = back, right half = recto = forward), and a lone page (cover, back
       cover, or any page in single mode) is centred on that same line. Reading
       position rather than the hit element means a tap that lands on a bare
       .sheet instead of a .face still turns. */
    if (zoom === 1 && inBook) {
      var srect = stage.getBoundingClientRect();
      var dir = cx >= srect.left + srect.width / 2 ? next : prev;
      clearTapTurn();
      tapTimer = window.setTimeout(function () { tapTimer = null; dir(); }, DOUBLE_MS);
    }
  });

  stage.addEventListener("pointercancel", function () {
    pointer = null;
    stage.classList.remove("is-panning");
    scaler.style.transition = "";
  });

  /* mouse double-click zooms (fires reliably where synthetic pointer pairs may not) */
  stage.addEventListener("dblclick", function (event) {
    if (lastPointerType && lastPointerType !== "mouse") return;   // touch handled in pointerup
    if (event.target.closest("a, button")) return;
    clearTapTurn();
    event.preventDefault();
    toggleZoom(event.clientX, event.clientY);
  });

  /* ----------------------------------------------------------------- zoom */

  function baseWidth() { return (mode === "spread" ? PW * 2 : PW) * scale; }
  function maxPanX() { return Math.max(0, (baseWidth() * zoom - stageW) / 2 + 40); }
  function maxPanY() { return Math.max(0, (PH * scale * zoom - stageH) / 2 + 40); }
  function clampPan(v, limit) { return Math.max(-limit, Math.min(limit, v)); }

  function toggleZoom(clientX, clientY) {
    if (zoom > 1) {
      unzoom();
    } else {
      zoom = 2.1;
      var rect = stage.getBoundingClientRect();
      var vx = clientX - (rect.left + rect.width / 2);
      var vy = clientY - (rect.top + rect.height / 2);
      panX = clampPan(-vx * zoom, maxPanX());
      panY = clampPan(-vy * zoom, maxPanY());
      stage.classList.add("is-zoomed");
      applyScaler();
    }
  }

  function unzoom() {
    if (zoom === 1) return;
    zoom = 1;
    panX = 0;
    panY = 0;
    stage.classList.remove("is-zoomed");
    applyScaler();
  }

  /* ------------------------------------------------------------ fullscreen */

  function fsElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  fullscreenButton.addEventListener("click", function () {
    var root = document.documentElement;
    if (fsElement()) {
      (document.exitFullscreen || document.webkitExitFullscreen || function () {}).call(document);
    } else {
      var req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (req) {
        var res = req.call(root);
        if (res && res.catch) res.catch(function () { /* denied — ignore */ });
      }
    }
  });

  function syncFullscreenLabel() {
    var on = Boolean(fsElement());
    fullscreenButton.setAttribute("aria-label", on ? "Exit full screen" : "Enter full screen");
    var text = fullscreenButton.querySelector("span");
    if (text) text.textContent = on ? "Exit" : "Full screen";
  }
  document.addEventListener("fullscreenchange", syncFullscreenLabel);
  document.addEventListener("webkitfullscreenchange", syncFullscreenLabel);

  /* iPhone Safari has no element fullscreen — hide the dead control there */
  if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) {
    fullscreenButton.hidden = true;
  }

  /* ------------------------------------------------------------------ url */

  function pageFromHash() {
    var m = /^#p(?:age-)?0*(\d{1,2})$/.exec(window.location.hash);
    if (!m) return null;
    var p = parseInt(m[1], 10);
    return p >= 1 && p <= TOTAL ? p : null;
  }

  window.addEventListener("hashchange", function () {
    var p = pageFromHash();
    if (p && p !== page) {
      lastHashPage = p;          // hash already reflects this — don't rewrite it
      goTo(p, { noFocus: true });
    }
  });

  /* --------------------------------------------------------------- print */

  /* Print lays every page out at once, but only pages near the reader are
     eager — without this the distant ones snapshot blank. */
  window.addEventListener("beforeprint", function () {
    Array.prototype.forEach.call(document.querySelectorAll('img[loading="lazy"]'), function (img) {
      img.loading = "eager";
    });
  });

  /* ----------------------------------------------------------------- init */

  var initial = pageFromHash();
  if (initial) page = initial;
  lastHashPage = page;

  stage.classList.add("can-flip");

  if ("ResizeObserver" in window) {
    new ResizeObserver(function () { measure(); }).observe(stage);
  }
  /* some embedders resize the viewport without notifying element observers */
  window.addEventListener("resize", measure);
  window.addEventListener("orientationchange", measure);
  window.addEventListener("load", measure);

  measure();

  /* Touch readers meet a scaled-down A4 page, so surface the zoom gesture once.
     Clears itself on the first touch or after a few seconds. */
  var readHint = document.getElementById("readHint");
  if (readHint && window.matchMedia("(pointer: coarse)").matches) {
    var hideHint = function () {
      readHint.classList.remove("is-on");
      stage.removeEventListener("pointerdown", hideHint);
    };
    readHint.classList.add("is-on");
    window.setTimeout(hideHint, 4600);
    stage.addEventListener("pointerdown", hideHint);
  }

  if (!reducedMotion.matches) {
    book.classList.add("is-arriving");
    window.setTimeout(function () { book.classList.remove("is-arriving"); }, 1000);
  }
})();
