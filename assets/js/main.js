/* 아이라이크그린앤퍼포먼스미술학원 — homepage script */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     문의 폼 전송 설정
     무료 메일 연동 키(Web3Forms access key)를 발급받으면
     아래 FORM_ACCESS_KEY 에 붙여 넣기만 하면 실제 메일로 전송됩니다.
     비어 있으면 메일 앱(mailto)으로 내용을 넘겨 전송합니다.
     --------------------------------------------------------- */
  var FORM_ACCESS_KEY = "";                 // 예: "a1b2c3d4-...."
  var FORM_ENDPOINT = "https://api.web3forms.com/submit";
  var CONTACT_EMAIL = "ilikemisul@naver.com";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- header ---------- */
  var head = document.getElementById("siteHead");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var onScroll = function () {
    if (head) head.classList.toggle("is-stuck", window.scrollY > 6);
    // 페이지 맨 위에서는 현재 섹션 강조를 해제
    if (window.scrollY < window.innerHeight * 0.55) {
      navLinks.forEach(function (a) { a.classList.remove("is-current"); });
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- quick nav: 스크롤을 내릴 때는 잠시 접어 히어로 마스코트 머리를 가리지 않게 ---------- */
  var qnav = document.getElementById("quickNav");
  if (qnav) {
    var qnavMq = window.matchMedia("(max-width: 940px)");
    var mascotStage = document.querySelector(".mascot-stage");
    var qnavLastY = window.scrollY;
    var qnavBase = 0;
    var qnavCoversMascot = function () {
      if (!mascotStage) return false;
      var bandTop = parseFloat(getComputedStyle(qnav).top);
      if (isNaN(bandTop)) bandTop = 0;
      var bandBottom = bandTop + qnav.offsetHeight;
      var sr = mascotStage.getBoundingClientRect();
      return sr.top < bandBottom && sr.bottom > bandTop;
    };
    var updateQnav = function () {
      var y = window.scrollY;
      if (!qnavMq.matches) {
        qnav.classList.remove("is-tucked");
        qnavLastY = y;
        return;
      }
      if (!qnavBase) qnavBase = qnav.offsetTop + qnav.offsetHeight;
      var dy = y - qnavLastY;
      if (y <= qnavBase) {
        qnav.classList.remove("is-tucked");
      } else if (dy > 1) {
        qnav.classList.add("is-tucked");
      } else if (dy < -8 && !qnavCoversMascot()) {
        qnav.classList.remove("is-tucked");
      }
      qnavLastY = y;
    };
    window.addEventListener("scroll", updateQnav, { passive: true });
    window.addEventListener("resize", function () { qnavBase = 0; updateQnav(); }, { passive: true });
    updateQnav();
  }

  /* ---------- mobile nav ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "메뉴 닫기");
  }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { revealObs.observe(el); });
  }

  /* ---------- scroll spy ---------- */
  var spyTargets = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  if (spyTargets.length && "IntersectionObserver" in window) {
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-current", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -48% 0px", threshold: 0 });
    spyTargets.forEach(function (t) { spyObs.observe(t); });
  }

  /* ---------- instagram embed: iframe 접근성 제목 보강 ---------- */
  var instaCard = document.querySelector(".insta-card");
  if (instaCard && "MutationObserver" in window) {
    var labelInstaFrame = function () {
      var frame = instaCard.querySelector("iframe.instagram-media");
      if (frame && !frame.getAttribute("title")) {
        frame.setAttribute("title", "인스타그램 @ilikemisul 최신 게시물");
      }
    };
    new MutationObserver(labelInstaFrame).observe(instaCard, { childList: true, subtree: true });
    labelInstaFrame();
  }

  /* ---------- hero slider (3.5초 자동 크로스페이드) ---------- */
  var heroSlider = document.getElementById("heroSlider");
  if (heroSlider) {
    var heroSlides = Array.prototype.slice.call(heroSlider.querySelectorAll(".hero-slide"));
    var heroDots = Array.prototype.slice.call(heroSlider.querySelectorAll(".hero-dot"));
    var heroJumps = Array.prototype.slice.call(document.querySelectorAll("[data-hero-jump]"));
    var heroChipText = heroSlider.querySelector(".hero-chip-text");
    var heroLabels = heroSlides.map(function (el) {
      return (el.getAttribute("aria-label") || "").replace(/^\d+\s*\/\s*\d+\s*·\s*/, "");
    });
    var HERO_INTERVAL = 3500;
    var heroIndex = 0;
    var heroTimer = null;
    var heroPaused = false;
    var heroTouchPaused = false;
    var heroInView = true;
    var heroStartX = null;
    var heroStartY = null;
    var heroDragging = false;

    var loadHeroSlide = function (i) {
      var slide = heroSlides[i];
      if (!slide) return;
      var img = slide.querySelector("img");
      if (!img) return;
      var src = img.getAttribute("data-src");
      if (src) {
        img.setAttribute("src", src);
        img.removeAttribute("data-src");
      }
    };

    /* 1번(hero.jpg)만 HTML에 바로 싣고, 2~8번은 첫 화면이 그린 뒤 순차 로드 */
    var warmHeroSlides = function () {
      var i = 1;
      (function next() {
        if (i >= heroSlides.length) return;
        loadHeroSlide(i++);
        window.setTimeout(next, 350);
      })();
    };
    if (document.readyState === "complete") {
      window.setTimeout(warmHeroSlides, 150);
    } else {
      window.addEventListener("load", function () { window.setTimeout(warmHeroSlides, 150); }, { once: true });
    }

    var renderHero = function (index) {
      heroIndex = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (slide, i) {
        var on = i === heroIndex;
        slide.classList.toggle("is-active", on);
        slide.setAttribute("aria-hidden", on ? "false" : "true");
      });
      heroDots.forEach(function (dot, i) {
        var on = i === heroIndex;
        dot.classList.toggle("is-active", on);
        if (on) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      heroJumps.forEach(function (btn) {
        var on = Number(btn.getAttribute("data-hero-jump")) === heroIndex;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (heroChipText) heroChipText.textContent = heroLabels[heroIndex] || "";
      if (heroIndex > 0) loadHeroSlide(heroIndex);
    };

    var heroIsPaused = function () {
      return heroPaused || heroTouchPaused || !heroInView || document.hidden;
    };

    var scheduleHero = function () {
      window.clearTimeout(heroTimer);
      if (reduceMotion || heroIsPaused()) return;
      heroTimer = window.setTimeout(function () {
        renderHero(heroIndex + 1);
        scheduleHero();
      }, HERO_INTERVAL);
    };

    /* 점 클릭·스와이프·탭 이동 후에는 3.5초 타이머를 처음부터 다시 센다 */
    var goHero = function (index) {
      renderHero(index);
      scheduleHero();
    };

    heroDots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { goHero(i); });
    });
    heroJumps.forEach(function (btn) {
      btn.addEventListener("click", function () { goHero(Number(btn.getAttribute("data-hero-jump")) || 0); });
    });

    heroSlider.addEventListener("mouseenter", function () { heroPaused = true; scheduleHero(); });
    heroSlider.addEventListener("mouseleave", function () { heroPaused = false; scheduleHero(); });
    heroSlider.addEventListener("focusin", function (e) {
      var target = e.target;
      var keyboardFocus = false;
      try { keyboardFocus = !!(target && target.matches && target.matches(":focus-visible")); } catch (err) { keyboardFocus = false; }
      if (keyboardFocus) { heroPaused = true; scheduleHero(); }
    });
    heroSlider.addEventListener("focusout", function () { heroPaused = false; scheduleHero(); });
    heroSlider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { goHero(heroIndex - 1); e.preventDefault(); }
      else if (e.key === "ArrowRight") { goHero(heroIndex + 1); e.preventDefault(); }
    });

    heroSlider.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      heroStartX = e.touches[0].clientX;
      heroStartY = e.touches[0].clientY;
      heroDragging = true;
      heroTouchPaused = true;
      scheduleHero();
    }, { passive: true });
    heroSlider.addEventListener("touchend", function (e) {
      if (heroDragging) {
        heroDragging = false;
        var t = e.changedTouches && e.changedTouches[0];
        if (t && heroStartX !== null) {
          var dx = t.clientX - heroStartX;
          var dy = t.clientY - heroStartY;
          if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            heroTouchPaused = false;
            goHero(dx < 0 ? heroIndex + 1 : heroIndex - 1);
            heroStartX = null; heroStartY = null;
            return;
          }
        }
      }
      heroDragging = false;
      heroTouchPaused = false;
      heroStartX = null;
      heroStartY = null;
      scheduleHero();
    }, { passive: true });
    heroSlider.addEventListener("touchcancel", function () {
      heroDragging = false;
      heroTouchPaused = false;
      scheduleHero();
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { heroInView = entry.isIntersecting; });
        scheduleHero();
      }, { threshold: 0.05 }).observe(heroSlider);
    }
    document.addEventListener("visibilitychange", function () { scheduleHero(); });

    renderHero(0);
    scheduleHero();
  }

  /* ---------- inquiry form ---------- */
  var form = document.getElementById("inquiry");
  if (!form) return;

  var nameEl = document.getElementById("f-name");
  var phoneEl = document.getElementById("f-phone");
  var msgEl = document.getElementById("f-msg");
  var agreeEl = document.getElementById("f-agree");
  var errorEl = document.getElementById("formError");
  var statusEl = document.getElementById("formStatus");
  var submitBtn = form.querySelector('button[type="submit"]');

  function topicValue() {
    var checked = form.querySelector('input[name="topic"]:checked');
    return checked ? checked.value : "수업 체험";
  }

  function setError(text) {
    if (!errorEl) return;
    if (text) {
      errorEl.textContent = text;
      errorEl.hidden = false;
    } else {
      errorEl.hidden = true;
      errorEl.textContent = "";
    }
  }

  function setStatus(text, ok) {
    if (!statusEl) return;
    if (!text) {
      statusEl.hidden = true;
      statusEl.textContent = "";
      return;
    }
    statusEl.hidden = false;
    statusEl.textContent = text;
    statusEl.style.background = ok ? "#EAF0E4" : "#F7EDE6";
    statusEl.style.color = ok ? "#1B4332" : "#8C3A2B";
  }

  function validate() {
    var problems = [];
    [nameEl, phoneEl].forEach(function (el) {
      if (el) el.classList.remove("is-invalid");
    });
    if (!nameEl.value.trim()) {
      nameEl.classList.add("is-invalid");
      problems.push("성함");
    }
    var digits = phoneEl.value.replace(/[^0-9]/g, "");
    if (digits.length < 9) {
      phoneEl.classList.add("is-invalid");
      problems.push("연락처");
    }
    if (agreeEl && !agreeEl.checked) problems.push("개인정보 수집·이용 동의");
    if (problems.length) {
      setError(problems.join(", ") + " 항목을 확인해 주세요.");
      return false;
    }
    setError("");
    return true;
  }

  function buildMessage() {
    var lines = [
      "성함: " + nameEl.value.trim(),
      "연락처: " + phoneEl.value.trim(),
      "문의 구분: " + topicValue(),
      "",
      "내용:",
      (msgEl && msgEl.value.trim()) || "(작성하지 않음)",
      "",
      "— 아이라이크 홈페이지 문의"
    ];
    return lines.join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus("");
    if (!validate()) return;

    var subject = "[홈페이지 문의] " + topicValue() + " · " + nameEl.value.trim();
    var body = buildMessage();

    if (FORM_ACCESS_KEY) {
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "보내는 중…"; }
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: FORM_ACCESS_KEY,
          subject: subject,
          from_name: "아이라이크 홈페이지",
          name: nameEl.value.trim(),
          phone: phoneEl.value.trim(),
          topic: topicValue(),
          message: msgEl ? msgEl.value.trim() : "",
          replyto: CONTACT_EMAIL
        })
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data && data.success) {
            form.reset();
            setStatus("문의가 접수되었습니다. 남겨 주신 연락처로 순서대로 연락드리겠습니다.", true);
          } else {
            throw new Error("send failed");
          }
        })
        .catch(function () {
          setStatus("전송이 잠시 지연되고 있습니다. 아래 전화·톡톡으로 연락 주시면 바로 도와드리겠습니다.", false);
        })
        .then(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "문의 보내기"; }
        });
      return;
    }

    /* API 키 연결 전 — 메일 앱으로 내용을 넘겨 전송 */
    var mailto = "mailto:" + CONTACT_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    window.location.href = mailto;
    setStatus(
      "메일 앱에 문의 내용이 채워졌습니다. 전송을 눌러 주시면 접수됩니다. 메일 앱이 열리지 않으면 아래 전화·톡톡으로 연락 주세요.",
      true
    );
  });

  [nameEl, phoneEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", function () {
      el.classList.remove("is-invalid");
      if (errorEl && !errorEl.hidden) setError("");
    });
  });
})();
