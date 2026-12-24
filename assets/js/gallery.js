/* 아이라이크그린앤퍼포먼스미술학원 — 포토 갤러리 + 전체화면 라이트박스
   - photos.html: 카테고리 필터 · 사진 그리드 렌더링
   - 모든 페이지: [data-lightbox] 사진 클릭 시 라이트박스 열기 (좌우 이동 · 키보드 · 터치 스와이프)
*/
(function () {
  "use strict";

  var GALLERY = window.ILIKE_GALLERY || null;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ─────────────────────────────────────────────
     라이트박스
     ───────────────────────────────────────────── */
  var lb = null, lbImg = null, lbCap = null, lbCat = null, lbCount = null;
  var lbPrev = null, lbNext = null, lbClose = null;
  var current = [], index = 0, isOpen = false, lastFocus = null;
  var touchX = 0, touchY = 0;

  function ensureLightbox() {
    if (lb) return;
    lb = document.createElement("div");
    lb.className = "lb";
    lb.id = "ilikeLightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "사진 크게 보기");
    lb.hidden = true;
    lb.innerHTML =
      '<div class="lb-backdrop" data-lb-close></div>' +
      '<div class="lb-top">' +
        '<span class="lb-counter" id="lbCounter" aria-live="polite"></span>' +
        '<button class="lb-close" type="button" aria-label="사진 닫기" data-lb-close>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</div>' +
      '<button class="lb-nav lb-prev" type="button" aria-label="이전 사진">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' +
      '</button>' +
      '<figure class="lb-figure">' +
        '<div class="lb-imgwrap"><img class="lb-img" alt=""></div>' +
        '<figcaption class="lb-cap"><span class="lb-cat"></span><span class="lb-caption"></span></figcaption>' +
      '</figure>' +
      '<button class="lb-nav lb-next" type="button" aria-label="다음 사진">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>' +
      '</button>';
    document.body.appendChild(lb);

    lbImg = $(".lb-img", lb);
    lbCap = $(".lb-caption", lb);
    lbCat = $(".lb-cat", lb);
    lbCount = $("#lbCounter", lb);
    lbPrev = $(".lb-prev", lb);
    lbNext = $(".lb-next", lb);
    lbClose = $(".lb-close", lb);

    lb.addEventListener("click", function (e) {
      if (e.target.closest("[data-lb-close]")) { closeLightbox(); return; }
      if (e.target.closest(".lb-prev")) { show(index - 1); return; }
      if (e.target.closest(".lb-next")) { show(index + 1); return; }
    });

    lbImg.addEventListener("load", function () { lbImg.classList.remove("is-loading"); });
    lbImg.addEventListener("error", function () {
      var item = current[index];
      if (item && item.thumb && lbImg.getAttribute("src") !== item.thumb) {
        lbImg.setAttribute("src", item.thumb);
      }
      lbImg.classList.remove("is-loading");
    });

    /* touch swipe */
    var fig = $(".lb-figure", lb);
    fig.addEventListener("touchstart", function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });
    fig.addEventListener("touchend", function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) show(index + 1); else show(index - 1);
      }
    }, { passive: true });

    document.addEventListener("keydown", onKeydown);
  }

  function onKeydown(e) {
    if (!isOpen) return;
    if (e.key === "Escape") { e.preventDefault(); closeLightbox(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    else if (e.key === "Tab") {
      /* 간단한 포커스 가두기: 닫기 → 이전 → 다음 */
      var focusables = [lbClose, lbPrev, lbNext].filter(function (el) { return el && !el.hidden; });
      if (!focusables.length) return;
      var pos = focusables.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? (pos <= 0 ? focusables.length - 1 : pos - 1) : (pos >= focusables.length - 1 ? 0 : pos + 1);
      focusables[next].focus();
    }
  }

  function preload(i) {
    if (!current.length) return;
    var p = current[(i + current.length) % current.length];
    if (!p) return;
    var im = new Image();
    im.src = p.src;
  }

  function show(i) {
    if (!current.length) return;
    index = (i + current.length) % current.length;
    var p = current[index];
    lbImg.classList.add("is-loading");
    lbImg.setAttribute("src", p.src);
    lbImg.setAttribute("alt", p.alt || p.caption || "아이라이크 수업 사진");
    lbCap.textContent = p.caption || "";
    if (p.cat) { lbCat.textContent = p.cat; lbCat.hidden = false; } else { lbCat.hidden = true; }
    lbCount.textContent = (index + 1) + " / " + current.length;
    var many = current.length > 1;
    lbPrev.hidden = !many;
    lbNext.hidden = !many;
    preload(index + 1);
    preload(index - 1);
  }

  function openLightbox(items, start) {
    if (!items || !items.length) return;
    ensureLightbox();
    current = items;
    isOpen = true;
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.classList.add("lb-open");
    show(start || 0);
    requestAnimationFrame(function () {
      if (lb) lb.classList.add("is-open");
      if (lbClose) lbClose.focus();
    });
  }

  function closeLightbox() {
    if (!lb || !isOpen) return;
    isOpen = false;
    lb.classList.remove("is-open");
    document.body.classList.remove("lb-open");
    window.setTimeout(function () {
      if (!isOpen && lb) lb.hidden = true;
    }, 220);
    if (lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.focus({ preventScroll: true }); } catch (err) { /* noop */ }
    }
  }

  function itemsFromElement(el) {
    var parentGroup = el.parentElement ? el.parentElement.closest("[data-gallery]") : null;
    var scope = parentGroup || el.closest("[data-gallery]") || document;
    var nodes = $$("[data-lightbox]", scope).filter(function (n) {
      return !n.hidden && n.offsetParent !== null && !n.classList.contains("is-hidden");
    });
    var items = nodes.map(function (n) {
      return {
        src: n.getAttribute("data-full") || (n.querySelector("img") ? n.querySelector("img").getAttribute("src") : ""),
        thumb: n.getAttribute("data-thumb") || "",
        caption: n.getAttribute("data-caption") || "",
        cat: n.getAttribute("data-cat-label") || "",
        alt: n.getAttribute("data-alt") || (n.querySelector("img") ? n.querySelector("img").getAttribute("alt") : "")
      };
    });
    var pos = nodes.indexOf(el);
    if (pos < 0) pos = 0;
    return { items: items, index: pos };
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest ? e.target.closest("[data-lightbox]") : null;
    if (!trigger) return;
    e.preventDefault();
    var res = itemsFromElement(trigger);
    openLightbox(res.items, res.index);
  });

  /* ─────────────────────────────────────────────
     photos.html — 필터 + 그리드 렌더링
     ───────────────────────────────────────────── */
  var VALID = {};
  if (GALLERY && GALLERY.cats) GALLERY.cats.forEach(function (c) { VALID[c.id] = c.label; });

  function catLabel(id) { return VALID[id] || id; }

  function initPhotoPage() {
    var grid = $("#photoGrid");
    var filterBox = $("#photoFilters");
    if (!grid || !GALLERY) return;
    var photos = GALLERY.photos || [];
    var total = photos.length;
    var now = $("#photoCountNow");

    /* 필터 버튼 */
    var cats = [{ id: "all", label: "전체", count: total }].concat(GALLERY.cats || []);
    var frag = document.createDocumentFragment();
    cats.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pg-filter";
      b.setAttribute("data-cat", c.id);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="pg-filter-label">' + c.label + '</span><span class="pg-count">' + c.count + '</span>';
      frag.appendChild(b);
    });
    filterBox.appendChild(frag);

    /* 사진 그리드 */
    var pfrag = document.createDocumentFragment();
    photos.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pg-item photo-btn";
      b.setAttribute("data-lightbox", "");
      b.setAttribute("data-cat", p.cat);
      b.setAttribute("data-full", p.src);
      b.setAttribute("data-thumb", p.thumb);
      b.setAttribute("data-caption", p.caption);
      b.setAttribute("data-cat-label", catLabel(p.cat));
      b.setAttribute("data-alt", p.alt || p.caption);
      b.innerHTML =
        '<span class="pg-media"><img src="' + p.thumb + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async" alt="' + (p.alt || p.caption).replace(/"/g, "&quot;") + '"></span>' +
        '<span class="pg-info"><span class="pg-cat">' + catLabel(p.cat) + '</span><span class="pg-cap">' + p.caption + '</span></span>';
      pfrag.appendChild(b);
    });
    grid.appendChild(pfrag);

    function applyFilter(cat, push) {
      if (!VALID[cat]) cat = "all";
      $$(".pg-item", grid).forEach(function (item) {
        var match = cat === "all" || item.getAttribute("data-cat") === cat;
        item.classList.toggle("is-hidden", !match);
      });
      $$(".pg-filter", filterBox).forEach(function (btn) {
        var active = btn.getAttribute("data-cat") === cat;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (now) {
        var count = cat === "all" ? total : photos.filter(function (p) { return p.cat === cat; }).length;
        now.textContent = (cat === "all" ? "전체 " : catLabel(cat) + " ") + count + "장";
      }
      grid.setAttribute("data-filter", cat);
      if (push && window.history && history.replaceState) {
        var url = new URL(window.location.href);
        if (cat === "all") url.searchParams.delete("cat"); else url.searchParams.set("cat", cat);
        history.replaceState(null, "", url.pathname + (url.searchParams.toString() ? "?" + url.searchParams.toString() : "") + url.hash);
      }
    }

    filterBox.addEventListener("click", function (e) {
      var btn = e.target.closest(".pg-filter");
      if (!btn) return;
      applyFilter(btn.getAttribute("data-cat"), true);
    });

    var initial = "all";
    try {
      var param = new URLSearchParams(window.location.search).get("cat");
      if (param && VALID[param]) initial = param;
    } catch (err) { /* noop */ }
    applyFilter(initial, false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPhotoPage);
  } else {
    initPhotoPage();
  }
})();
