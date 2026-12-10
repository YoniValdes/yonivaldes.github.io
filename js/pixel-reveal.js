/* =====================================================================
   PIXEL REVEAL — hero title
   Each line of #hero-title is revealed block by block through a canvas
   mask (left-to-right sweep with random jitter). Every block flashes in
   the accent colour for a moment before settling into the real text.
   Self-contained: remove this <script> to go back to the slide-up.
   ===================================================================== */
(function () {
  "use strict";
  var title = document.getElementById("hero-title");
  if (!title || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var CFG = {
    duration: 1500,   // ms per line
    stagger: 280,     // ms between lines
    startDelay: 350,  // ms after the page is loaded (lets the preloader slide away)
    frameStep: 45,    // ms between redraws: a bit choppy on purpose, feels digital
    sweep: 0.6,       // 0 = fully random order, 1 = strict left-to-right
    flash: 260,       // ms a freshly revealed block glows
    repeat: 10000,    // ms between the start of each reveal (0 = only once)
  };

  var style = document.createElement("style");
  style.textContent =
    ".hero__title.px-reveal .line > span{display:inline-block;position:relative;transform:none!important;transition:none!important}" +
    ".hero__title.px-pending .line > span{visibility:hidden}" +
    ".hero__title .px-flash{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}";
  document.head.appendChild(style);
  title.classList.add("px-reveal", "px-pending");

  function accent() {
    return getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3ee0c5";
  }

  function revealLine(span, delay, done) {
    var w = Math.ceil(span.offsetWidth);
    var h = Math.ceil(span.offsetHeight);
    if (!w || !h) return done();
    var fontSize = parseFloat(getComputedStyle(span).fontSize) || 64;
    var cell = Math.max(5, Math.min(14, Math.round(fontSize / 9)));
    var cols = Math.ceil(w / cell);
    var rows = Math.ceil(h / cell);

    // Reveal threshold per block, ordered so we only draw new ones each frame.
    var cells = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        cells.push({ x: c * cell, y: r * cell, t: CFG.sweep * (c / cols) + (1 - CFG.sweep) * Math.random() });
      }
    }
    cells.sort(function (a, b) { return a.t - b.t; });

    var mask = document.createElement("canvas");
    mask.width = w; mask.height = h;
    var mctx = mask.getContext("2d");
    mctx.fillStyle = "#000";

    var flash = document.createElement("canvas");
    flash.className = "px-flash";
    flash.width = w; flash.height = h;
    var fctx = flash.getContext("2d");
    var color = accent();

    var setMask = function (value) {
      span.style.webkitMaskImage = value;
      span.style.maskImage = value;
    };
    span.style.webkitMaskSize = span.style.maskSize = "100% 100%";
    span.style.webkitMaskRepeat = span.style.maskRepeat = "no-repeat";
    setMask("url(" + mask.toDataURL() + ")");
    span.appendChild(flash);

    var drawn = 0;
    var start = null;
    var last = 0;

    function frame(now) {
      if (start === null) start = now + delay;
      var elapsed = now - start;
      if (elapsed < 0) return requestAnimationFrame(frame);
      if (now - last < CFG.frameStep && elapsed < CFG.duration) return requestAnimationFrame(frame);
      last = now;

      var p = Math.min(1, elapsed / CFG.duration);
      var eased = 1 - Math.pow(1 - p, 2);

      while (drawn < cells.length && cells[drawn].t <= eased) {
        var cl = cells[drawn];
        cl.at = elapsed;
        mctx.fillRect(cl.x, cl.y, cell, cell);
        drawn++;
      }
      setMask("url(" + mask.toDataURL() + ")");

      // Glow on blocks that appeared during the last few frames.
      fctx.clearRect(0, 0, w, h);
      fctx.fillStyle = color;
      for (var i = drawn - 1; i >= 0; i--) {
        var age = elapsed - cells[i].at;
        if (age > CFG.flash) break; // cells are in reveal order, so the rest are older
        fctx.globalAlpha = 0.9 * (1 - age / CFG.flash);
        fctx.fillRect(cells[i].x, cells[i].y, cell - 1, cell - 1);
      }
      fctx.globalAlpha = 1;

      if (p < 1 || elapsed < CFG.duration + CFG.flash) return requestAnimationFrame(frame);
      setMask("none");
      flash.remove();
      done();
    }
    requestAnimationFrame(frame);
  }

  var running = 0;

  function run() {
    // Skip a tick if the previous reveal hasn't finished or nobody can see it.
    if (running || document.hidden) return;
    title.classList.remove("px-pending");
    var spans = title.querySelectorAll(".line > span");
    running = spans.length;
    spans.forEach(function (span, i) {
      revealLine(span, i * CFG.stagger, function () { running--; });
    });
  }

  function start() {
    run();
    if (CFG.repeat > 0) setInterval(run, CFG.repeat);
  }

  function whenLoaded(cb) {
    if (document.body.classList.contains("is-loaded")) return cb();
    var mo = new MutationObserver(function () {
      if (document.body.classList.contains("is-loaded")) { mo.disconnect(); cb(); }
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  // Wait for webfonts so the blocks match the final glyphs, but never more than 1.2s:
  // on a slow connection the title must still appear.
  var fontsReady = Promise.race([
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    new Promise(function (r) { setTimeout(r, 1200); }),
  ]);
  fontsReady.then(function () {
    whenLoaded(function () { setTimeout(start, CFG.startDelay); });
  });
})();
