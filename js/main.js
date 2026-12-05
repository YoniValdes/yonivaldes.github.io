/* =====================================================================
   3D ARTIST PORTFOLIO — behaviour
   Content lives in data/projects.js (window.SITE / window.PROJECTS).
   ===================================================================== */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const SITE = window.SITE || {};
  const PROJECTS = window.PROJECTS || [];
  const page = document.body.dataset.page;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const projectUrl = (p) => `project.html?id=${encodeURIComponent(p.id)}`;
  const cover = (p) => p.cover || p.images[0];

  /* ---------- Shared text fields ---------- */
  $$("[data-site]").forEach((el) => {
    const v = SITE[el.dataset.site];
    if (v) el.textContent = v;
  });
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Preloader ---------- */
  function preloader() {
    const el = $("#preloader");
    const done = () => requestAnimationFrame(() => document.body.classList.add("is-loaded"));
    if (!el) return done();

    let seen = false;
    try { seen = sessionStorage.getItem("preloaded") === "1"; } catch (_) {}
    if (seen || reduceMotion) {
      document.body.classList.add("skip-preloader");
      return done();
    }

    const bar = $("#preloader-progress");
    let progress = 0;
    const tick = setInterval(() => {
      progress = Math.min(progress + Math.random() * 18, 90);
      bar.style.width = progress + "%";
    }, 120);

    const finish = () => {
      clearInterval(tick);
      bar.style.width = "100%";
      try { sessionStorage.setItem("preloaded", "1"); } catch (_) {}
      setTimeout(done, 350);
    };
    // Wait for the first hero image (or 3s max) so the reveal looks clean.
    const first = PROJECTS.find((p) => p.featured) || PROJECTS[0];
    const minTime = new Promise((r) => setTimeout(r, 1100));
    const imgReady = new Promise((r) => {
      if (!first) return r();
      const img = new Image();
      img.onload = img.onerror = r;
      img.src = cover(first);
      setTimeout(r, 3000);
    });
    Promise.all([minTime, imgReady]).then(finish);
  }

  /* ---------- Header: scrolled state + hide on scroll down ---------- */
  function header() {
    const h = $("#header");
    if (!h) return;
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      h.classList.toggle("is-scrolled", y > 40);
      const menuOpen = $("#nav")?.classList.contains("is-open");
      h.classList.toggle("is-hidden", !menuOpen && y > last && y > 400);
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile menu
    const toggle = $("#menu-toggle");
    const nav = $("#nav");
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open);
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("is-locked", open);
    };
    toggle?.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    $$("a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));

    // Active link highlighting (home page sections)
    const links = $$('a[href^="#"]', nav);
    if (links.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
        }),
        { rootMargin: "-45% 0px -50% 0px" }
      );
      links.forEach((l) => { const s = $(l.getAttribute("href")); if (s) io.observe(s); });
    }
  }

  /* ---------- Custom cursor ---------- */
  function cursor() {
    if (!matchMedia("(pointer: fine)").matches || reduceMotion) return;
    const ring = $(".cursor");
    const dot = $(".cursor-dot");
    if (!ring || !dot) return;
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener("mousemove", (e) => {
      x = e.clientX; y = e.clientY;
      dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    });
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      const view = e.target.closest(".card, .p-gallery figure, .p-nav a");
      const link = e.target.closest("a, button");
      ring.classList.toggle("is-view", !!view);
      ring.classList.toggle("is-link", !view && !!link);
      dot.classList.toggle("is-hidden", !!view);
    });
    document.addEventListener("mouseleave", () => { ring.classList.add("is-hidden"); dot.classList.add("is-hidden"); });
    document.addEventListener("mouseenter", () => { ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); });
  }

  /* ---------- Reveal on scroll ---------- */
  let revealObserver;
  function reveal(root = document) {
    const items = $$(".reveal:not(.is-in)", root);
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    revealObserver ||= new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); revealObserver.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const dur = 1600, start = performance.now();
    const step = (t) => {
      const k = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* =================================================================
     HOME
     ================================================================= */
  function home() {
    // Hero title
    $("#hero-title").innerHTML = (SITE.heroLines || [SITE.name])
      .map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join("");

    hero();

    // Marquee (duplicated for a seamless loop)
    const soft = SITE.software || [];
    const items = soft.map((s) => `<span class="marquee__item">${esc(s)}</span>`).join("");
    $("#marquee").innerHTML = items + items;

    grid();

    // About
    const portrait = $("#about-portrait");
    if (SITE.portrait) portrait.src = SITE.portrait;
    $("#about-copy").innerHTML = (SITE.about || []).map((p, i) => `<p class="reveal" style="--d:${i * 0.1}s">${esc(p)}</p>`).join("");
    $("#stats").innerHTML = (SITE.stats || []).map((s, i) => `
      <div class="stat reveal" style="--d:${i * 0.1}s">
        <div class="stat__value" data-count="${+s.value}" data-suffix="${esc(s.suffix)}">0</div>
        <div class="stat__label">${esc(s.label)}</div>
      </div>`).join("");
    $("#services").innerHTML = (SITE.services || []).map((s) => `<li>${esc(s)}</li>`).join("");
    $("#software").innerHTML = soft.map((s) => `<li>${esc(s)}</li>`).join("");

    const counters = $$("[data-count]");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); }
      }), { threshold: 0.6 });
      counters.forEach((c) => io.observe(c));
    } else counters.forEach(countUp);

    // Contact
    const mail = $("#contact-email");
    mail.textContent = SITE.email;
    mail.href = `mailto:${SITE.email}`;
    $("#social").innerHTML = (SITE.social || [])
      .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join("");
  }

  function hero() {
    const heroEl = $(".hero");
    const featured = PROJECTS.filter((p) => p.featured);
    const list = featured.length ? featured : PROJECTS.slice(0, 4);
    if (!list.length) return;

    $("#hero-slides").innerHTML = list
      .map((p) => `<div class="slide" style="background-image:url('${esc(cover(p))}')" role="img" aria-label="${esc(p.title)}"></div>`).join("");
    $("#hero-dots").innerHTML = list
      .map((p, i) => `<button class="dot" aria-label="Show ${esc(p.title)}" data-i="${i}"><span></span></button>`).join("");

    const slides = $$(".slide");
    const dots = $$(".dot");
    const caption = $("#hero-caption");
    const dur = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--hero-dur")) || 6500;
    let current = -1, timer;

    // Preload remaining slide images in the background
    list.slice(1).forEach((p) => { const i = new Image(); i.src = cover(p); });

    const go = (n) => {
      const next = (n + list.length) % list.length;
      if (next === current) return;
      slides[current]?.classList.remove("is-active");
      dots[current]?.classList.remove("is-active");
      current = next;
      slides[current].classList.add("is-active");
      // restart the progress animation
      const d = dots[current]; d.classList.remove("is-active"); void d.offsetWidth; d.classList.add("is-active");
      const p = list[current];
      caption.href = projectUrl(p);
      caption.innerHTML = `<span class="swap">${esc(p.category)} · ${esc(p.year)}</span><strong class="swap">${esc(p.title)} →</strong>`;
      clearTimeout(timer);
      if (!reduceMotion) timer = setTimeout(() => go(current + 1), dur);
    };
    dots.forEach((d) => d.addEventListener("click", () => go(+d.dataset.i)));
    go(0);

    // Pause when the hero is off-screen or the tab is hidden
    const pause = () => { clearTimeout(timer); heroEl.classList.add("is-paused"); };
    const resume = () => {
      if (!heroEl.classList.contains("is-paused")) return;
      heroEl.classList.remove("is-paused");
      timer = setTimeout(() => go(current + 1), dur / 2);
    };
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : resume()));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => (e.isIntersecting ? resume() : pause())).observe(heroEl);
    }

    // Subtle parallax on the hero content
    if (!reduceMotion) {
      const content = $(".hero__content");
      addEventListener("scroll", () => {
        const y = scrollY;
        if (y > innerHeight) return;
        content.style.transform = `translateY(${y * 0.25}px)`;
        content.style.opacity = 1 - y / (innerHeight * 0.8);
      }, { passive: true });
    }
  }

  function grid() {
    const gridEl = $("#grid");
    const cats = ["All", ...new Set(PROJECTS.map((p) => p.category))];
    const count = (c) => (c === "All" ? PROJECTS.length : PROJECTS.filter((p) => p.category === c).length);

    $("#filters").innerHTML = cats
      .map((c, i) => `<button class="filter${i === 0 ? " is-active" : ""}" role="tab" aria-selected="${i === 0}" data-cat="${esc(c)}">${esc(c)}<sup>${count(c)}</sup></button>`).join("");

    gridEl.innerHTML = PROJECTS.map((p, i) => `
      <a class="card reveal${p.featured && i < 6 ? " card--wide" : ""}" href="${projectUrl(p)}" data-cat="${esc(p.category)}" style="--d:${(i % 4) * 0.08}s">
        <img src="${esc(cover(p))}" alt="${esc(p.title)}" loading="lazy" decoding="async" />
        <div class="card__info">
          <span class="card__cat">${esc(p.category)} · ${esc(p.year)}</span>
          <h3 class="card__title">${esc(p.title)}</h3>
        </div>
      </a>`).join("");

    const cards = $$(".card", gridEl);
    let busy = false;

    $("#filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".filter");
      if (!btn || btn.classList.contains("is-active") || busy) return;
      busy = true;
      $$(".filter").forEach((b) => { const on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", on); });
      const cat = btn.dataset.cat;

      cards.forEach((c) => { c.classList.remove("pop"); c.classList.add("is-out"); });
      setTimeout(() => {
        let k = 0;
        cards.forEach((c) => {
          const show = cat === "All" || c.dataset.cat === cat;
          c.hidden = !show;
          c.classList.remove("is-out");
          c.classList.add("is-in"); // mark as revealed so it never stays invisible
          if (show) {
            c.style.animationDelay = `${k++ * 0.06}s`;
            void c.offsetWidth;
            c.classList.add("pop");
          }
        });
        busy = false;
      }, 300);
    });
  }

  /* =================================================================
     PROJECT PAGE
     ================================================================= */
  function project() {
    const root = $("#project");
    const id = new URLSearchParams(location.search).get("id");
    const idx = PROJECTS.findIndex((p) => p.id === id);

    if (idx === -1) {
      root.innerHTML = `
        <section class="container not-found">
          <p class="eyebrow">404</p>
          <h1 class="section__title">Project not found</h1>
          <p><a class="btn btn--primary" href="index.html#work">Back to all work</a></p>
        </section>`;
      return;
    }

    const p = PROJECTS[idx];
    const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    const next = PROJECTS[(idx + 1) % PROJECTS.length];
    document.title = `${p.title} — ${SITE.name || "Portfolio"}`;

    const meta = [
      ["Client", p.client],
      ["Year", p.year],
      ["Category", p.category],
      ["Role", p.role],
    ].filter(([, v]) => v);

    root.innerHTML = `
      <section class="p-hero">
        <div class="p-hero__bg" style="background-image:url('${esc(cover(p))}')"></div>
        <div class="container p-hero__content">
          <a class="back" href="index.html#work">← All work</a><br />
          <span class="eyebrow">${esc(p.category)} · ${esc(p.year)}</span>
          <h1 class="p-title">${esc(p.title)}</h1>
        </div>
      </section>

      <section class="container p-body">
        <dl class="p-meta reveal">
          ${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}
          ${p.software?.length ? `<div><dt>Software</dt><dd><ul class="tag-list">${p.software.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></dd></div>` : ""}
        </dl>
        <div class="p-desc reveal" style="--d:.1s"><p>${esc(p.description)}</p></div>
      </section>

      <section class="container p-gallery">
        ${p.images.map((src, i) => `<figure class="reveal"><img src="${esc(src)}" alt="${esc(p.title)} — image ${i + 1}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async" data-index="${i}" /></figure>`).join("")}
      </section>

      <nav class="container p-nav" aria-label="More projects">
        <a href="${projectUrl(prev)}" class="reveal"><img src="${esc(cover(prev))}" alt="" loading="lazy" /><small>← Previous</small><strong>${esc(prev.title)}</strong></a>
        <a href="${projectUrl(next)}" class="reveal" style="--d:.1s"><img src="${esc(cover(next))}" alt="" loading="lazy" /><small>Next →</small><strong>${esc(next.title)}</strong></a>
      </nav>`;

    lightbox(p.images);

    // Parallax on the project hero
    if (!reduceMotion) {
      const bg = $(".p-hero__bg");
      addEventListener("scroll", () => {
        if (scrollY < innerHeight) bg.style.transform = `translateY(${scrollY * 0.3}px)`;
      }, { passive: true });
    }
  }

  /* ---------- Lightbox ---------- */
  function lightbox(images) {
    const box = $("#lightbox");
    if (!box) return;
    const img = $("#lightbox-img");
    const counter = $("#lightbox-counter");
    let i = 0, lastFocus;

    const show = (n) => {
      i = (n + images.length) % images.length;
      img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
      img.src = images[i];
      counter.textContent = `${i + 1} / ${images.length}`;
    };
    const open = (n) => {
      lastFocus = document.activeElement;
      box.hidden = false;
      document.body.classList.add("is-locked");
      show(n);
      $(".lightbox__close", box).focus();
    };
    const close = () => {
      box.hidden = true;
      document.body.classList.remove("is-locked");
      lastFocus?.focus();
    };

    $(".p-gallery").addEventListener("click", (e) => {
      const t = e.target.closest("img[data-index]");
      if (t) open(+t.dataset.index);
    });
    box.addEventListener("click", (e) => {
      const act = e.target.closest("[data-lb]")?.dataset.lb;
      if (act === "close" || e.target === box) close();
      else if (act === "prev") show(i - 1);
      else if (act === "next") show(i + 1);
    });
    addEventListener("keydown", (e) => {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    // Swipe on touch devices
    let sx = null;
    box.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    box.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- Boot ---------- */
  if (page === "home") home();
  if (page === "project") project();
  header();
  cursor();
  reveal();
  preloader();
})();
