/* Phone quick bar: always start (and return to the top) with "Log in" in view */
(function(){
  const qb = document.getElementById("quickbar");
  if (!qb) return;
  const home = () => { if (window.scrollY < 80) qb.scrollLeft = 0; };
  home();
  window.addEventListener("load", home);
  window.addEventListener("pageshow", home);
  window.addEventListener("scroll", home, { passive: true });
})();
/* Phen Fitness — page behaviour and motion.
   Everything on the page works without this file's animations: if the
   animation libraries fail to load, or the visitor has "reduce motion"
   turned on, the page stays fully visible and usable. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  const hasLenis = typeof Lenis !== "undefined";
  const motion = hasGsap && !reduce;
  if (!motion) document.body.classList.add("no-motion");

  let lenis = null;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  if ($("#year")) $("#year").textContent = new Date().getFullYear();

  /* ---------- Gallery ---------- */
  const captions = ["Resistance & form coaching", "1-on-1 deadlift mechanics", "Core stabilization & posture", "Upper body hypertrophy", "Dumbbell press technique", "Barbell squat calibration", "Functional core engagement", "Small-group team motivation", "Cable row biomechanics", "Focused athletic instruction", "Progressive overload tracking", "Joint mobility & warmup", "Core rotation & balance", "Strength calibration check", "Conditioning & stamina", "Precision movement coaching", "Power & muscular endurance", "Functional kinetic movement", "Posture & shoulder alignment", "Consistency & results", "Lat pulldown technique", "Barbell setup & stance", "Deadlift hip hinge", "Barbell hip thrust", "Squat rack coaching", "Hamstring curl form", "Glute bridge with dumbbells", "Deadlift pull position", "Lockout & standing posture", "Incline press machine"];
  function fillRow(el, ids) {
    const make = (i, dup) => {
      const f = document.createElement("figure");
      f.className = "g-item";
      f.style.margin = "0";
      if (dup) f.setAttribute("aria-hidden", "true");
      f.innerHTML = '<img decoding="async" src="images/web/coaching-' + i + '.webp" alt="' + (dup ? "" : captions[i - 1]) + '">';
      return f;
    };
    ids.forEach(i => el.appendChild(make(i, false)));
    ids.forEach(i => el.appendChild(make(i, true)));
  }
  const row1 = $("#gRow1"), row2 = $("#gRow2");
  if (row1) fillRow(row1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 21, 22, 23, 24, 25]);
  if (row2) fillRow(row2, [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 26, 27, 28, 29, 30]);

  /* ---------- Testimonial words ---------- */
  const quote = $("#quote");
  if (quote) quote.innerHTML = quote.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w + "</span>").join(" ");

  /* ---------- Before / after slider ---------- */
  const ba = $("#ba"), baRange = $("#baRange");
  const setPos = v => ba && ba.style.setProperty("--pos", v + "%");
  if (baRange) baRange.addEventListener("input", () => { setPos(baRange.value); ba && ba.classList.add("touched"); });

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  const onScrollNav = () => nav && nav.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- Dialog helpers (focus stays inside while open) ---------- */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function getFocusable(box) {
    return Array.from(box.querySelectorAll(FOCUSABLE)).filter(el => !el.hidden && !el.closest("[hidden]"));
  }
  function trapTab(e, box) {
    if (e.key !== "Tab") return;
    const f = getFocusable(box);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!box.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Phone menu ---------- */
  const menuBtn = $("#menuBtn"), mobileMenu = $("#mobileMenu");
  function setMenu(open, restoreFocus = true) {
    if (!menuBtn) return;
    const wasOpen = document.body.classList.contains("menu-open");
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    const lbl = menuBtn.querySelector(".menu-label"); if (lbl) lbl.textContent = open ? "Close" : "Menu";
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && mobileMenu) {
      const first = getFocusable(mobileMenu)[0];
      if (first) {
        first.focus();
        if (document.activeElement !== first) requestAnimationFrame(() => first.focus());
      }
    } else if (!open && wasOpen && restoreFocus) {
      menuBtn.focus();
    }
  }
  if (menuBtn) menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  if (mobileMenu) mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false, false)));
  document.addEventListener("keydown", e => {
    if (!document.body.classList.contains("menu-open")) return;
    if (e.key === "Escape") { e.preventDefault(); setMenu(false); }
    else if (e.key === "Tab" && mobileMenu) trapTab(e, mobileMenu);
  });

  /* ---------- Service buttons pre-select the booking form ---------- */
  $$("[data-book]").forEach(a => a.addEventListener("click", () => {
    if (window.PhenBooking) window.PhenBooking.selectService(+a.dataset.book);
    closeAssess();
  }));

  /* ---------- Card glow + tilt ---------- */
  function tilt(el, max) {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", x * 100 + "%");
      el.style.setProperty("--my", y * 100 + "%");
      el.style.setProperty("--hx", (100 - x * 100) + "%");
      el.style.setProperty("--hy", (100 - y * 100) + "%");
      if (!reduce && fine) el.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * max) + "deg) rotateY(" + ((x - 0.5) * max * 1.2) + "deg)";
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  }
  $$(".tilt").forEach(c => tilt(c, 8));
  const certs = $$(".cert");
  certs.forEach(c => tilt(c, 10));

  /* ---------- Assessment details ---------- */
  const assess = $("#assessModal");
  let assessReturn = null;
  function openAssess() {
    assessReturn = document.activeElement;
    assess.hidden = false;
    if (lenis) lenis.stop();
    const assessClose = $("#assessClose");
    if (assessClose) assessClose.focus();
    const box = assess.querySelector(".modal-box");
    if (motion && typeof gsap !== "undefined" && box) gsap.fromTo(box, { y: 40, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "expo.out" });
  }
  function closeAssess() {
    if (!assess || assess.hidden) return;
    assess.hidden = true;
    if (lenis) lenis.start();
    if (assessReturn) assessReturn.focus();
  }
  if (assess) {
    $$("#assessBtn, [data-assess]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); openAssess(); }));
    const assessClose = $("#assessClose");
    if (assessClose) assessClose.addEventListener("click", closeAssess);
    assess.addEventListener("click", e => { if (e.target === assess) closeAssess(); });
    assess.addEventListener("keydown", e => { if (e.key === "Escape") closeAssess(); trapTab(e, assess); });
  }

  /* ---------- Certificate viewer ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg");
  let cur = 0, lbReturn = null;
  function fillCert(i) {
    cur = (i + certs.length) % certs.length;
    const c = certs[cur], img = c.querySelector("img");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    $("#lbTitle").textContent = c.querySelector("b").textContent;
    $("#lbIssuer").textContent = c.querySelector("small").textContent;
    $("#lbCount").textContent = (cur + 1) + " / " + certs.length;
  }
  function openCert(i) {
    lbReturn = document.activeElement;
    fillCert(i);
    lb.hidden = false;
    if (lenis) lenis.stop();
    const lbClose = $("#lbClose");
    if (lbClose) lbClose.focus();
    if (!motion || typeof gsap === "undefined") return;
    const from = certs[cur].querySelector("img").getBoundingClientRect();
    const run = () => {
      const to = lbImg.getBoundingClientRect();
      if (!to.width) return;
      gsap.fromTo(lbImg,
        { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: from.width / to.width, rotate: -4 },
        { x: 0, y: 0, scale: 1, rotate: 0, duration: 0.75, ease: "expo.out" });
    };
    gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    lbImg.complete ? run() : lbImg.addEventListener("load", run, { once: true });
  }
  function closeCert() {
    const done = () => { lb.hidden = true; if (lenis) lenis.start(); if (lbReturn) lbReturn.focus(); };
    if (motion && typeof gsap !== "undefined") gsap.to(lb, { opacity: 0, duration: 0.25, onComplete: done }); else done();
  }
  function stepCert(d) {
    if (!motion || typeof gsap === "undefined") return fillCert(cur + d);
    gsap.to(lbImg, { x: -40 * d, opacity: 0, duration: 0.18, ease: "power2.in", onComplete: () => {
      fillCert(cur + d);
      gsap.fromTo(lbImg, { x: 40 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: "power3.out" });
    } });
  }
  if (lb) {
    certs.forEach((c, i) => c.addEventListener("click", () => openCert(i)));
    const lbClose = $("#lbClose"), lbPrev = $("#lbPrev"), lbNext = $("#lbNext");
    if (lbClose) lbClose.addEventListener("click", closeCert);
    if (lbPrev) lbPrev.addEventListener("click", () => stepCert(-1));
    if (lbNext) lbNext.addEventListener("click", () => stepCert(1));
    lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-stage")) closeCert(); });
    lb.addEventListener("keydown", e => {
      if (e.key === "Escape") closeCert();
      if (e.key === "ArrowRight") stepCert(1);
      if (e.key === "ArrowLeft") stepCert(-1);
      trapTab(e, lb);
    });
    let touchX = null;
    lb.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", e => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) stepCert(dx < 0 ? 1 : -1);
      touchX = null;
    });
  }

  /* ---------- Chat button steps aside where booking and contact are already on screen ---------- */
  const fab = document.querySelector(".float-chat");
  if (fab && "IntersectionObserver" in window) {
    const live = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? live.add(e.target) : live.delete(e.target));
      fab.classList.toggle("is-hidden", live.size > 0);
    }, { threshold: 0.15 });
    ["#book", "#contact"].forEach(s => { const el = document.querySelector(s); if (el) io.observe(el); });
  }

  /* ---------- Nav shows where you are; the phone booking bar appears after the hero ---------- */
  if ("IntersectionObserver" in window) {
    const links = [...document.querySelectorAll(".nav-links a, .quickbar a")];
    const map = new Map(); links.forEach(a => { const k = a.getAttribute("href"); map.set(k, (map.get(k) || []).concat(a)); });
    const aboutBtn = document.getElementById("navAboutBtn"); if (aboutBtn) { links.push(aboutBtn); ["#story", "#transformation", "#qualifications", "#certificates", "#gallery"].forEach(k => map.set(k, [aboutBtn])); } /* the About menu lights up over the story, transformation, credentials and gallery */
    const ddBtn = document.getElementById("navFreeBtn"); if (ddBtn) { links.push(ddBtn); map.set("#free", [ddBtn]); } /* the Free menu lights up over the free-resources section */
    const qbar = document.getElementById("quickbar");
    const spy = new IntersectionObserver(es => es.forEach(e => {
      const as = map.get("#" + e.target.id);
      if (!as) { if (e.isIntersecting) links.forEach(l => l.removeAttribute("aria-current")); return; } /* sections without a menu link clear the highlight */
      if (e.isIntersecting) {
        links.forEach(l => l.removeAttribute("aria-current")); as.forEach(a => a.setAttribute("aria-current", "true"));
        const q = as.find(a => qbar && qbar.contains(a));
        if (q && window.scrollY > 120 && qbar.scrollWidth > qbar.clientWidth) qbar.scrollTo({ left: q.offsetLeft - (qbar.clientWidth - q.offsetWidth) / 2, behavior: "smooth" });
      }
    }), { rootMargin: "-45% 0px -50% 0px" });
    ["home", "help", "services", "story", "transformation", "qualifications", "certificates", "testimonials", "how", "free", "gallery", "watch", "challenge", "resources", "book", "faq", "contact"].forEach(id => {
      const el = document.getElementById(id); if (!el) return;
      // transformation and story both belong to "My Story"
      if (id === "transformation" && !map.has("#transformation")) map.set("#transformation", map.get("#story"));
      spy.observe(el);
    });
    const dock = document.getElementById("dock");
    if (dock) {
      const hide = new Set(); let heroOn = true;
      const upd = () => dock.classList.toggle("on", !heroOn && hide.size === 0);
      const homeEl = document.getElementById("home") || document.querySelector(".page-hero");
      if (homeEl) new IntersectionObserver(es => { heroOn = es[0].isIntersecting; upd(); }, { threshold: 0.35 }).observe(homeEl); else { heroOn = false; upd(); }
      const io2 = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? hide.add(e.target) : hide.delete(e.target)); upd(); }, { threshold: 0.15 });
      ["#book", "#contact"].forEach(s => { const el = document.querySelector(s); if (el) io2.observe(el); });
    }
  }

  if (!motion) {
    $$(".quote .w").forEach(w => { w.style.opacity = "1"; });
    $$(".reveal, .hero-fade").forEach(el => {
      if (getComputedStyle(el).opacity === "0") {
        el.style.opacity = "1";
        el.style.transform = "none";
      }
    });
    const ld = $("#loader");
    if (ld) ld.remove();
    return;
  }

  /* =========================================================
     MOTION (only runs with the animation libraries loaded)
     ========================================================= */
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  /* Smooth scrolling */
  let velocity = 0;
  if (hasLenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", e => { velocity = e.velocity; ScrollTrigger.update(); onScrollNav(); });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    let last = window.scrollY;
    window.addEventListener("scroll", () => { velocity = window.scrollY - last; last = window.scrollY; }, { passive: true });
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    if (!id || id.length < 2) return;
    const target = id === "#top" ? 0 : document.querySelector(id);
    if (target === null || !lenis) return;
    e.preventDefault();
    // wait a frame so a closing menu or dialog has released the scroll lock
    requestAnimationFrame(() => lenis.scrollTo(target, { offset: -70, duration: 1.4 }));
  }));

  /* ---------- Opening: the logo builds on, on every visit ----------
     Visitors can skip it with a tap, click, scroll or key press. */
  const heroLines = $$(".hero .line > span");
  let loader = $("#loader");
  // The logo intro plays once per visit (session); returning within the session goes straight to the page.
  let seenIntro = false;
  try {
    // plays once per visit (a new tab or browser session plays it again); add ?intro=1 to the address to play it right now
    if (/[?&]intro=1/.test(location.search)) sessionStorage.removeItem("pf-intro");
    seenIntro = sessionStorage.getItem("pf-intro") === "1"; sessionStorage.setItem("pf-intro", "1");
  } catch (e) {}
  if (loader && seenIntro) { loader.remove(); loader = null; }
  const hasHero = !!$("#heroMedia");
  const tl = gsap.timeline();
  if (hasHero) {
  gsap.set("#nav .brand-icon", { scale: 0.6, opacity: 0 });
  gsap.set("#nav .wm", { y: 10, opacity: 0 });
  // while the splash plays the menu sits above it, bare: only the logo spot, so the P can land in it
  if (loader) {
    gsap.set("#nav", { zIndex: 101 });
    // Hide the links with a class, not an inline opacity tween: Safari sometimes never repaints the glass (backdrop-filter) pills
    // after their opacity is animated from 0, so the menu stayed invisible. A class swap forces a fresh paint, and a timer
    // makes sure the menu always comes back even if the intro is interrupted (tab switch, back/forward cache).
    nav.classList.add("intro-hold");
    const showNav = () => nav.classList.remove("intro-hold");
    setTimeout(showNav, 6000);
    window.addEventListener("pageshow", (e) => { if (e.persisted) showNav(); });
  }
  gsap.set("#heroSeal", { opacity: 0, y: 20, scale: 0.92 });
  gsap.set(heroLines, { yPercent: 110 });
  gsap.set(".hero-fade", { opacity: 0, y: 24 });
  gsap.set("#heroMedia", { clipPath: "inset(100% 0 0 0)" });
  gsap.set("#heroImg", { scale: 1.18 });
  // The logo builds itself in CSS (about 2.4 s after the first paint, then the tagline). The timeline starts later than that paint
  // (scripts load after it), so the wait is counted from the paint, not from the timeline start: no dead hold after the tagline lands.
  let liftAt = 0;
  if (loader) {
    let fp = 0.3;
    try { const e = performance.getEntriesByName("first-contentful-paint")[0]; if (e) fp = e.startTime / 1000; } catch (e) {}
    liftAt = Math.max(0.05, fp + 0.65 - performance.now() / 1000);
  }
  tl.addLabel("lift", liftAt);
  // The wordmark and tagline step aside, the P travels up into the menu logo, then the curtain lifts behind it.
  const flyP = () => {
    const sym = $(".pl-sym"), ic = $("#nav .brand-icon");
    if (!sym || !ic) return;
    const lg = sym.closest(".ld-logo"); if (lg) lg.style.animation = "none";   // the logo's own small settle has finished; stop it so it can't replay and skew the flight
    gsap.set(sym, { x: 0, y: 0, scale: 1 });
    const a = sym.getBoundingClientRect(), b = ic.getBoundingClientRect();
    const tcx = b.left + b.width / 2, tcy = b.top + b.height / 2, tw = ic.offsetWidth;
    let x = tcx - (a.left + a.width / 2), y = tcy - (a.top + a.height / 2), sc = a.width ? tw / a.width : 1;
    // trial runs: park the P on the landing spot, see where it really lands, and nudge until it sits on the menu logo
    for (let i = 0; i < 3; i++) {
      gsap.set(sym, { x, y, scale: sc });
      const r = sym.getBoundingClientRect();
      x += tcx - (r.left + r.width / 2); y += tcy - (r.top + r.height / 2);
      if (r.width) sc *= tw / r.width;
    }
    gsap.set(sym, { x: 0, y: 0, scale: 1 });
    gsap.to(sym, { x, y, scale: sc, duration: 0.65, delay: 0.05, ease: "power3.inOut" });
  };
  if (loader) tl.to(".pl-word, .pl-tag", { opacity: 0, y: 8, duration: 0.25, ease: "power2.in" }, "lift")
    .call(flyP, null, "lift")
    .set("#nav .brand-icon", { opacity: 1, scale: 1 }, "lift+=0.66")
    .set(".loader-inner", { visibility: "hidden" }, "lift+=0.82")
    .to("#ldEdge", { opacity: 1, scaleX: 1, duration: 0.3, ease: "power2.out" }, "lift+=0.45")
    .to(loader, { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, "lift+=0.55")
    .to("#ldEdge", { opacity: 0, duration: 0.25, ease: "power1.in" }, "lift+=1.25")
    .set(loader, { display: "none" })
    .set("#nav", { clearProps: "zIndex" })
    .call(() => nav.classList.remove("intro-hold"), null, "lift+=1.0");
  const t0 = loader ? liftAt + 0.85 : 0.05;
  tl.to(heroLines, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, t0 + 0.1)
    .to("#heroMedia", { clipPath: "inset(0% 0 0 0)", duration: 1.3, ease: "expo.inOut" }, t0 + 0.1)
    .to("#heroImg", { scale: 1, duration: 2.2, ease: "power3.out" }, t0 + 0.1)
    .to(".hero-fade", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, t0 + 0.55)
    .to("#nav .brand-icon", { scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" }, t0)
    .to("#nav .wm", { y: 0, opacity: 1, duration: 0.8, ease: "expo.out" }, t0 + 0.1)
    // EREPS coin drops in and flips
    .to("#heroSeal", { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" }, t0 + 0.85)
    .fromTo("#heroSeal .seal-coin", { rotateY: -270, scale: 0.7 }, { rotateY: 0, scale: 1, duration: 1.5, ease: "expo.out", clearProps: "transform" }, "<0.1")
    .fromTo("#heroSeal .seal-shock", { opacity: 0.9, scale: 0.9 }, { opacity: 0, scale: 1.9, duration: 0.9, ease: "power2.out" }, "<0.8")
    .set("#nav .wm, #nav .brand-icon", { clearProps: "transform,opacity" })
    .call(() => glint(), null, t0 + 1.0)
    // The statement lands: "easier" fades back, "stronger" gets a light sweep and a line drawn under it
    .fromTo(".hero h1 .dim", { opacity: 1 }, { opacity: 0.42, duration: 0.9, ease: "power2.out" }, t0 + 1.05)
    .fromTo(".hero h1 .stronger .bar", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.out" }, t0 + 1.0)
    .fromTo(".hero h1 .stronger", { backgroundPosition: "115% 0" }, { backgroundPosition: "-15% 0", duration: 1.5, ease: "power2.inOut" }, t0 + 1.1);
  } else if (loader) { loader.remove(); loader = null; }

  /* ---------- Logo life: a glint now and then, and a gentle 3D tilt that follows the pointer ---------- */
  const navShine = $("#nav .brand-icon .shine");
  function glint() {
    if (!navShine) return;
    navShine.classList.remove("go"); void navShine.offsetWidth; navShine.classList.add("go");
  }
  setInterval(() => { if (!document.hidden && window.scrollY < 80) glint(); }, 9000);
  if (fine) {
    $$(".brand").forEach(brand => {
      const icon = brand.querySelector(".brand-icon");
      if (!icon) return;
      brand.addEventListener("pointermove", e => {
        const r = icon.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 60));
        const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 40));
        gsap.to(icon, { rotateY: x * 18, rotateX: -y * 18, scale: 1.08, duration: 0.45, ease: "power3.out", overwrite: "auto" });
      });
      brand.addEventListener("pointerleave", () => gsap.to(icon, { rotateY: 0, rotateX: 0, scale: 1, duration: 0.8, ease: "elastic.out(1,.55)", overwrite: "auto" }));
    });
  }

  // skip: jump straight to the curtain lifting
  const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"];
  const loaderSkip = $("#loaderSkip");
  function skipIntro() {
    if (tl.labels.lift !== undefined && tl.time() < tl.labels.lift) tl.seek("lift", false);
    if (loaderSkip) loaderSkip.hidden = true;
    skipEvents.forEach(ev => window.removeEventListener(ev, skipIntro));
  }
  skipEvents.forEach(ev => window.addEventListener(ev, skipIntro, { passive: true }));
  if (loaderSkip) loaderSkip.addEventListener("click", e => { e.stopPropagation(); skipIntro(); });

  /* ---------- Parallax ---------- */
  if ($("#heroImg")) gsap.to("#heroImg", { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* Headline stays alive: a light sweep crosses "stronger." every few seconds, and on scroll
     "easier." fades back while the rest of the statement holds. Skipped when motion is reduced. */
  if (motion && $(".hero h1 .stronger")) {
    const sweep = gsap.fromTo(".hero h1 .stronger", { backgroundPosition: "115% 0" }, { backgroundPosition: "-15% 0", duration: 1.6, ease: "power2.inOut", repeat: -1, repeatDelay: 5.5, delay: 9, immediateRender: false });
    window.__heroSweep = sweep;
    if (window.matchMedia("(min-width: 861px)").matches) {
      gsap.fromTo(".hero h1 .dim", { opacity: 0.42 }, { opacity: 0.08, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".hero", start: "top top", end: "60% top", scrub: true } });
      gsap.fromTo(".hero h1", { yPercent: 0 }, { yPercent: -6, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }
  }

  /* Hero atmosphere: a field of red and ember dust that drifts, twinkles and gathers along the photo edge,
     under a breathing red glow. Reacts softly to the cursor. Static when motion is reduced. */
  (function heroDust() {
    const hero = $(".hero");
    if (!hero || !window.HTMLCanvasElement) return;
    const cv = document.createElement("canvas");
    cv.className = "hero-dust"; cv.setAttribute("aria-hidden", "true");
    hero.insertBefore(cv, hero.firstChild);
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const wide = () => window.matchMedia("(min-width: 861px)").matches;
    const PAL = ["255,77,87", "255,106,76", "255,138,92", "255,143,176", "225,6,19", "255,196,160", "120,120,255"];
    const WEIGHT = [26, 22, 16, 12, 14, 8, 2];
    const pick = () => { let r = Math.random() * 100, i = 0; while (i < WEIGHT.length - 1 && r > WEIGHT[i]) { r -= WEIGHT[i]; i++; } return PAL[i]; };
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };
    let W = 0, H = 0, dpr = 1, parts = [], mx = -9999, my = -9999, running = false, visible = true, t0 = performance.now();
    const spawn = (p, anywhere) => {
      const isWide = wide(), cx = W * (isWide ? 0.37 : 0.5), sx = W * (isWide ? 0.11 : 0.3);
      p.x = cx + gauss() * sx; p.y = isWide ? H * (0.5 + gauss() * 0.3) : H * (0.35 + gauss() * 0.3);
      if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) { p.x = Math.random() * W; p.y = Math.random() * H; }
      p.vx = 0; p.vy = 0; p.size = Math.random() < 0.15 ? 2.2 : (1 + Math.random() * 0.9);
      p.a = 0.5 + Math.random() * 0.5; p.ph = Math.random() * 6.28; p.sp = 0.6 + Math.random() * 1.8; p.c = pick();
      p.fx = (Math.random() - 0.5) * 0.5; p.fy = (Math.random() - 0.5) * 0.5;
    };
    const build = () => {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.round(r.width); H = Math.round(r.height);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(wide() ? 2800 : 800, Math.round(W * H / (wide() ? 480 : 1100)));
      parts = []; for (let i = 0; i < n; i++) { const p = {}; spawn(p, true); parts.push(p); }
    };
    const draw = (now, still) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!still) {
          p.x += p.vx + Math.cos(t * 0.15 + p.ph) * 0.09 + p.fx * 0.05;
          p.y += p.vy + Math.sin(t * 0.12 + p.ph * 1.3) * 0.07 + p.fy * 0.05 - 0.035;
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 19600) { const d = Math.sqrt(d2) || 1, f = (1 - d / 140) * 0.9; p.vx += dx / d * f; p.vy += dy / d * f; }
          p.vx *= 0.92; p.vy *= 0.92;
          if (p.x < -4 || p.x > W + 4 || p.y < -4 || p.y > H + 4) spawn(p);
        }
        const tw = still ? 0.8 : 0.5 + 0.5 * Math.sin(t * p.sp + p.ph);
        ctx.fillStyle = "rgba(" + p.c + "," + (p.a * (0.3 + 0.7 * tw)).toFixed(3) + ")";
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    };
    const loop = now => { if (!running) return; draw(now, false); requestAnimationFrame(loop); };
    const start = () => { if (running || !motion) return; running = true; requestAnimationFrame(loop); };
    const stop = () => { running = false; };
    build();
    if (!motion) draw(performance.now(), true);
    else { start(); }
    let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (!motion) draw(performance.now(), true); }, 200); });
    window.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !document.hidden) start(); else stop(); }).observe(hero);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (visible) start(); });
    if (motion) gsap.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: 2.4, ease: "power2.out", delay: 3.6 });
  })();

  /* The same ember dust and glow in three more sections, tuned per section: where the dust gathers (cx, cy, spread), how thick it is, and where the glow sits. */
  (function sectionDust() {
    if (!window.HTMLCanvasElement) return;
    const CFG = [
      { sel: "#qualifications", cx: 0.3, cy: 0.5, sx: 0.3, sy: 0.3, dens: 1300, glow: "14% 50%", bleed: 90 },
      { sel: "#gallery", cx: 0.5, cy: 0.55, sx: 0.4, sy: 0.3, dens: 1800, glow: "50% 45%" },
      { sel: "#credHero", cx: 0.5, cy: 0.55, sx: 0.4, sy: 0.34, dens: 2000, glow: "12% 62%" },
      { sel: "#story", cx: 0.42, cy: 0.5, sx: 0.12, sy: 0.3, dens: 1000, glow: "42% 50%" },
      { sel: "#transformation", cx: 0.62, cy: 0.5, sx: 0.16, sy: 0.3, dens: 900, glow: "66% 50%" },
      { sel: "#howFree", cx: 0.5, cy: 0.5, sx: 0.38, sy: 0.36, dens: 1900, glow: "88% 14%" },
      { sel: "#book", cx: 0.5, cy: 0.35, sx: 0.32, sy: 0.22, dens: 1700, glow: "50% 0%" },
      { sel: "#contact", cx: 0.86, cy: 0.38, sx: 0.12, sy: 0.22, dens: 1000, glow: "86% 40%" },
      { sel: ".site-footer", cx: 0.5, cy: 0.48, sx: 0.4, sy: 0.3, dens: 1500, glow: "22% 40%" }
    ];
    const PAL = ["255,77,87", "255,106,76", "255,138,92", "255,143,176", "225,6,19", "255,196,160", "120,120,255"], WT = [26, 22, 16, 12, 14, 8, 2];
    const pick = () => { let r = Math.random() * 100, i = 0; while (i < WT.length - 1 && r > WT[i]) { r -= WT[i]; i++; } return PAL[i]; };
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };
    CFG.forEach(cfg => {
      const host = $(cfg.sel); if (!host) return;
      host.classList.add("has-dust");
      const bleed = cfg.bleed || 0; /* extra room above and below, for short sections */
      const glow = document.createElement("div"); glow.className = "dust-glow"; glow.setAttribute("aria-hidden", "true");
      glow.style.setProperty("--g", cfg.glow);
      if (bleed) glow.style.inset = -bleed + "px 0";
      const cv = document.createElement("canvas"); cv.className = "dust-canvas"; cv.setAttribute("aria-hidden", "true");
      host.insertBefore(cv, host.firstChild); host.insertBefore(glow, host.firstChild);
      const ctx = cv.getContext("2d"); if (!ctx) return;
      if (bleed) { cv.style.top = -bleed + "px"; cv.style.height = "calc(100% + " + bleed * 2 + "px)"; }
      let W = 0, H = 0, parts = [], running = false, visible = false, t0 = performance.now(), mx = -9999, my = -9999;
      const spawn = p => {
        p.x = W * cfg.cx + gauss() * W * cfg.sx; p.y = H * cfg.cy + gauss() * H * cfg.sy;
        if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) { p.x = Math.random() * W; p.y = Math.random() * H; }
        p.vx = 0; p.vy = 0; p.size = Math.random() < 0.15 ? 2.1 : (1 + Math.random() * 0.8);
        p.a = 0.4 + Math.random() * 0.5; p.ph = Math.random() * 6.28; p.sp = 0.6 + Math.random() * 1.8; p.c = pick();
        p.fx = (Math.random() - 0.5) * 0.5; p.fy = (Math.random() - 0.5) * 0.5;
      };
      const build = () => {
        const r = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = Math.round(r.width); H = Math.round(r.height + bleed * 2);
        cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.min(window.matchMedia("(min-width: 861px)").matches ? cfg.dens : cfg.dens * 0.35, Math.round(W * H / 700));
        parts = []; for (let i = 0; i < n; i++) { const p = {}; spawn(p); parts.push(p); }
      };
      const draw = (now, still) => {
        const t = (now - t0) / 1000; ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          if (!still) {
            p.x += p.vx + Math.cos(t * 0.15 + p.ph) * 0.09 + p.fx * 0.05; p.y += p.vy + Math.sin(t * 0.12 + p.ph * 1.3) * 0.07 + p.fy * 0.05 - 0.035;
            const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
            if (d2 < 19600) { const d = Math.sqrt(d2) || 1, f = (1 - d / 140) * 0.9; p.vx += dx / d * f; p.vy += dy / d * f; }
            p.vx *= 0.92; p.vy *= 0.92;
            if (p.x < -4 || p.x > W + 4 || p.y < -4 || p.y > H + 4) spawn(p);
          }
          const tw = still ? 0.8 : 0.5 + 0.5 * Math.sin(t * p.sp + p.ph);
          ctx.fillStyle = "rgba(" + p.c + "," + (p.a * (0.3 + 0.7 * tw)).toFixed(3) + ")"; ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      };
      const loop = now => { if (!running) return; draw(now, false); requestAnimationFrame(loop); };
      const start = () => { if (running || !motion) return; running = true; requestAnimationFrame(loop); };
      const stop = () => { running = false; };
      build(); if (!motion) draw(performance.now(), true);
      let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (!motion) draw(performance.now(), true); }, 200); });
      window.addEventListener("pointermove", e => { const r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top + bleed; }, { passive: true });
      if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !document.hidden) start(); else stop(); }, { rootMargin: "80px" }).observe(host);
      document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (visible) start(); });
    });
  })();

  /* Headline hover: letters near the cursor lift and swell like a wave, and the light on "stronger." follows the pointer. */
  (function headlineHover() {
    const h1 = $(".hero h1");
    if (!h1 || !motion || !fine || !window.matchMedia("(min-width: 861px)").matches) return;
    const chars = [];
    h1.querySelectorAll(".line > span").forEach(sp => {
      if (sp.classList.contains("stronger")) return;
      const walk = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach(ch => {
            if (ch === " ") { frag.appendChild(document.createTextNode(" ")); return; }
            const c = document.createElement("span"); c.className = "hc"; c.textContent = ch; c.setAttribute("aria-hidden", "true"); frag.appendChild(c); chars.push(c);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("bar")) walk(n);
      });
      walk(sp);
    });
    h1.setAttribute("aria-label", "It doesn’t get easier. You just get stronger.");
    const strong = $(".hero h1 .stronger"), bar = $(".hero h1 .stronger .bar");
    let live = false; setTimeout(() => { live = true; h1.classList.add("is-live"); }, 4800);
    let raf = 0, mx = 0, my = 0;
    const R = 190;
    const frame = () => {
      raf = 0;
      chars.forEach(c => {
        const r = c.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), d = Math.hypot(dx, dy);
        const k = Math.max(0, 1 - d / R), e = k * k * (3 - 2 * k);
        gsap.to(c, { y: -e * 16, scale: 1 + e * 0.1, duration: 0.45, ease: "power3.out", overwrite: "auto" });
      });
      if (strong) {
        const r = strong.getBoundingClientRect();
        if (my > r.top - 40 && my < r.bottom + 40 && mx > r.left - 40 && mx < r.right + 40) {
          if (window.__heroSweep) window.__heroSweep.pause();
          const px = Math.min(1, Math.max(0, (mx - r.left) / r.width));
          gsap.to(strong, { backgroundPosition: (115 - px * 130) + "% 0", duration: 0.5, ease: "power3.out", overwrite: "auto" });
          if (bar) gsap.to(bar, { scaleY: 1.9, duration: 0.4, ease: "power3.out", overwrite: "auto" });
        } else if (bar) gsap.to(bar, { scaleY: 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      }
    };
    h1.addEventListener("pointermove", e => { if (!live) return; mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(frame); });
    h1.addEventListener("pointerleave", () => {
      gsap.to(chars, { y: 0, scale: 1, duration: 0.7, ease: "power3.out", overwrite: "auto", stagger: { each: 0.008, from: "center" } });
      if (bar) gsap.to(bar, { scaleY: 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      if (window.__heroSweep) window.__heroSweep.resume();
    });
  })();

  /* Hero photo: on hover it tilts toward the pointer, the picture drifts and zooms inside the frame,
     a red light follows the cursor, and the EREPS seal floats the other way. Mouse and trackpad only. */
  (function heroHover() {
    const frame = $("#heroMedia"), img = $("#heroImg"), seal = $("#heroSeal");
    if (!frame || !img || !motion || !fine) return;
    const glow = document.createElement("div");
    glow.className = "hero-glow"; glow.setAttribute("aria-hidden", "true");
    frame.insertBefore(glow, seal || null);
    let live = false; setTimeout(() => { live = true; }, 4800); /* wait for the intro to finish */
    const rx = gsap.quickTo(frame, "rotationX", { duration: 0.7, ease: "power3.out" });
    const ry = gsap.quickTo(frame, "rotationY", { duration: 0.7, ease: "power3.out" });
    const ix = gsap.quickTo(img, "x", { duration: 0.9, ease: "power3.out" });
    const iy = gsap.quickTo(img, "y", { duration: 0.9, ease: "power3.out" });
    const sx = seal ? gsap.quickTo(seal, "x", { duration: 0.9, ease: "power3.out" }) : null;
    const sy = seal ? gsap.quickTo(seal, "y", { duration: 0.9, ease: "power3.out" }) : null;
    gsap.set(frame, { transformPerspective: 1000, transformOrigin: "50% 50%" });
    frame.addEventListener("pointerenter", () => { if (!live) return; frame.classList.add("is-hover"); gsap.to(img, { scale: 1.07, duration: 1.1, ease: "power3.out", overwrite: "auto" }); });
    frame.addEventListener("pointermove", e => {
      if (!live) return;
      const r = frame.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      const k = r.width > 800 ? 0.3 : 1; rx(-py * 7 * k); ry(px * 9 * k); ix(-px * 26 * k); iy(-py * 22 * k);
      if (sx) { sx(px * 16); sy(py * 12); }
      frame.style.setProperty("--mx", (px + 0.5) * 100 + "%"); frame.style.setProperty("--my", (py + 0.5) * 100 + "%");
    });
    frame.addEventListener("pointerleave", () => {
      frame.classList.remove("is-hover");
      rx(0); ry(0); ix(0); iy(0); if (sx) { sx(0); sy(0); }
      gsap.to(img, { scale: 1, duration: 1.2, ease: "power3.out", overwrite: "auto" });
    });
  })();
  if ($("#storyImg") && $("#story")) gsap.fromTo("#storyImg", { yPercent: -3 }, { yPercent: 3, ease: "none", scrollTrigger: { trigger: "#story", start: "top bottom", end: "bottom top", scrub: true } });

  /* ---------- Reveals ---------- */
  $$(".split").forEach(h => {
    if (h.closest(".hero")) return;
    const spans = h.querySelectorAll(".line > span");
    if (spans.length) gsap.from(spans, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: h, start: "top 85%" } });
  });
  if ($$(".reveal").length) ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: els => gsap.from(els, { opacity: 0, y: 40, duration: 0.9, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity" })
  });
  $$(".reveal-img").forEach(el => {
    gsap.from(el, { clipPath: "inset(0 0 100% 0)", duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 80%" } });
  });

  /* ---------- Count-up numbers ---------- */
  $$(".count").forEach(c => {
    const to = +c.dataset.to, from = c.dataset.from ? +c.dataset.from : 0, o = { v: from };
    if (to === 0) return;
    gsap.fromTo(o, { v: from }, { v: to, duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 90%" }, onUpdate: () => { c.textContent = Math.round(o.v); } });
  });

  /* ---------- Ticker + gallery rows react to scroll speed ---------- */
  const loops = [
    { el: $("#ticker"), speed: 0.6, dir: -1, x: 0, pausable: false },
    { el: row1, speed: 0.5, dir: -1, x: 0, pausable: true },
    { el: row2, speed: 0.5, dir: 1, x: 0, pausable: true }
  ].filter(l => l.el);
  const gSkew = $("#gSkew");
  let skew = 0, hoverPause = 1;
  [row1, row2].filter(Boolean).forEach(r => {
    r.addEventListener("pointerenter", () => { hoverPause = 0.15; });
    r.addEventListener("pointerleave", () => { hoverPause = 1; });
  });
  if (loops.length || gSkew) gsap.ticker.add(() => {
    const boost = Math.min(Math.abs(velocity) * 0.6, 14);
    velocity *= 0.92;
    loops.forEach(l => {
      const half = l.el.scrollWidth / 2;
      if (!half) return;
      l.x += l.dir * (l.speed + boost) * (l.pausable ? hoverPause : 1);
      if (l.x <= -half) l.x += half;
      if (l.x > 0) l.x -= half;
      l.el.style.transform = "translate3d(" + l.x + "px,0,0)";
    });
    skew += (gsap.utils.clamp(-6, 6, velocity * -0.25) - skew) * 0.1;
    if (gSkew) gSkew.style.transform = "skewY(" + skew.toFixed(2) + "deg)";
  });

  /* ---------- Services: every plan is visible; the cards rise in once ---------- */
  if ($("#hTrack") && $$(".card").length) gsap.from(".card", { y: 36, opacity: 0, duration: 0.9, stagger: 0.07, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: "#hTrack", start: "top 88%", once: true } });

  /* ---------- Before / after hint sweep ---------- */
  if (ba && baRange) ScrollTrigger.create({ trigger: ba, start: "top 60%", once: true, onEnter: () => {
    const o = { v: 50 }, upd = () => { setPos(o.v); baRange.value = o.v; };
    gsap.timeline()
      .to(o, { v: 80, duration: 0.8, ease: "power2.inOut", onUpdate: upd }, 1)
      .to(o, { v: 22, duration: 1, ease: "power2.inOut", onUpdate: upd })
      .to(o, { v: 50, duration: 0.8, ease: "power2.inOut", onUpdate: upd });
  } });

  /* ---------- EREPS seal stamps down ---------- */
  if ($("#qSeal")) gsap.timeline({ scrollTrigger: { trigger: "#qSeal", start: "top 80%" } })
    .fromTo("#qSeal .seal-coin", { scale: 2.4, rotate: -35, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.55, ease: "power4.in" })
    .fromTo("#qSeal .seal-shock", { opacity: 1, scale: 1 }, { opacity: 0, scale: 2.2, duration: 0.9, ease: "power2.out" })
    .fromTo("#qSeal .seal", { scale: 0.94 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" }, "<")
    .fromTo("#qSeal .seal-ring", { opacity: 0 }, { opacity: 1, duration: 0.6 }, "<");
  /* The same seal in the credentials row: stamps down once, then glints and spins; hover flips it */
  if ($("#credSeal")) gsap.timeline({ scrollTrigger: { trigger: "#credSeal", start: "top 88%", once: true } })
    .fromTo("#credSeal .seal-coin", { scale: 2.2, rotate: -30, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.55, ease: "power4.in" })
    .fromTo("#credSeal .seal-shock", { opacity: 1, scale: 1 }, { opacity: 0, scale: 2.2, duration: 0.9, ease: "power2.out" })
    .fromTo("#credSeal", { scale: 0.94 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" }, "<")
    .fromTo("#credSeal .seal-ring", { opacity: 0 }, { opacity: 1, duration: 0.6 }, "<");
  if ($(".q-summary")) gsap.from(".q-summary li", { x: -24, opacity: 0, stagger: 0.08, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: ".q-summary", start: "top 85%" } });

  /* ---------- Certificates deal out from a stack ---------- */
  const grid = $("#certGrid");
  if (grid) ScrollTrigger.create({ trigger: grid, start: "top 75%", once: true, onEnter: () => {
    const g = grid.getBoundingClientRect(), cx = g.left + g.width / 2, cy = g.top + Math.min(g.height, 360) / 2;
    certs.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      gsap.fromTo(c,
        { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2), rotate: (i % 2 ? 1 : -1) * (6 + i * 2), scale: 0.7, opacity: 0 },
        { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, duration: 1.1, ease: "expo.out", delay: 0.1 + i * 0.07, clearProps: "transform,opacity" });
    });
  } });

  /* ---------- How it works: line fills as you scroll ---------- */
  const vertical = window.matchMedia("(max-width: 900px)").matches;
  if ($("#stepsLine")) gsap.fromTo("#stepsLine", { [vertical ? "scaleY" : "scaleX"]: 0 }, { [vertical ? "scaleY" : "scaleX"]: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 80%", end: "bottom 60%", scrub: true } });

  /* ---------- Client feedback: stars pop in, light drifts with scroll, glass catches the cursor ---------- */
  (function feedbackFx() {
    const sec = $("#testimonials"); if (!sec) return;
    $$(".fb .stars").forEach(st => {
      const stars = st.querySelectorAll("i");
      gsap.set(stars, { opacity: 0, scale: .3, rotate: -40, y: 8 });
      ScrollTrigger.create({ trigger: st, start: "top 90%", once: true, onEnter: () => gsap.to(stars, { opacity: 1, scale: 1, rotate: 0, y: 0, duration: .6, ease: "back.out(2.4)", stagger: .09, delay: .25 }) });
    });
    const drift = (sel, y) => $$(sel).forEach(el => gsap.fromTo(el, { y: -y }, { y, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } }));
    drift(".fb-orb.a", 70); drift(".fb-orb.b", -60); drift(".fb-disc.d1", 50); drift(".fb-disc.d2", -40);
    if (window.matchMedia("(pointer: fine)").matches) {
      $$(".fb .glass").forEach(g => g.addEventListener("pointermove", e => {
        const r = g.getBoundingClientRect();
        g.style.setProperty("--mx", (e.clientX - r.left) + "px"); g.style.setProperty("--my", (e.clientY - r.top) + "px");
      }));
    }
  })();

  /* ---------- Testimonial words light up ---------- */
  if (quote) gsap.to(".quote .w", { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: quote, start: "top 80%", end: "bottom 45%", scrub: true } });

  /* ---------- Magnetic button ---------- */
  const mWrap = $("#magnetWrap"), magnet = $("#magnet"), mLabel = magnet && magnet.querySelector("span");
  if (fine && mWrap && magnet) {
    mWrap.addEventListener("pointermove", e => {
      const r = mWrap.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      gsap.to(magnet, { x: dx * 0.35, y: dy * 0.35, duration: 0.5, ease: "power3.out" });
      if (mLabel) gsap.to(mLabel, { x: dx * 0.15, y: dy * 0.15, duration: 0.5, ease: "power3.out" });
    });
    mWrap.addEventListener("pointerleave", () => gsap.to(mLabel ? [magnet, mLabel] : magnet, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" }));
  }

  /* ---------- Custom cursor (mouse only) ---------- */
  if (fine) {
    document.body.classList.add("has-cursor");
    const dot = $("#cursor"), ring = $("#cursorRing"), label = $("#cursorLabel");
    if (dot && ring) {
    const xD = gsap.quickTo(dot, "x", { duration: 0.1 }), yD = gsap.quickTo(dot, "y", { duration: 0.1 });
    const xR = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" }), yR = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
    window.addEventListener("pointermove", e => { document.body.classList.add("cursor-on"); xD(e.clientX); yD(e.clientY); xR(e.clientX); yR(e.clientY); });
    document.addEventListener("pointerleave", () => document.body.classList.remove("cursor-on"));
    $$("[data-cursor]").forEach(el => {
      el.addEventListener("pointerenter", () => { ring.classList.add("big"); if (label) label.textContent = el.dataset.cursor; });
      el.addEventListener("pointerleave", () => { ring.classList.remove("big"); if (label) label.textContent = ""; });
    });
    document.addEventListener("pointerover", e => { if (e.target.closest("a, button")) gsap.to(ring, { scale: 1.5, duration: 0.3 }); });
    document.addEventListener("pointerout", e => { if (e.target.closest("a, button")) gsap.to(ring, { scale: 1, duration: 0.3 }); });
    }
  }

  window.addEventListener("load", () => { if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh(); });
})();
