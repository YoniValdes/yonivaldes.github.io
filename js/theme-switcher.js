/* =====================================================================
   THEME SWITCHER (experimental — sólo para probar estilos)
   Cárgalo en <head> SIN defer para que aplique el tema antes de pintar.
   Guarda la elección en localStorage. También acepta ?theme=original|industrial
   y ?polo=humano|maquina|mixed en la URL. El panel está oculto: ?switcher=1 lo muestra.
   Para quitarlo: borra este <script> y el bloque 6 de theme-industrial.css.
   ===================================================================== */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "theme-prefs";
  var DEFAULTS = { theme: "industrial", polo: "mixed" };
  var OPTIONS = {
    theme: [["original", "Original"], ["industrial", "Industrial"]],
    polo: [["humano", "Humano"], ["maquina", "Máquina"], ["mixed", "Mixto"]],
  };

  function load() {
    var prefs = {};
    try { prefs = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    var params = new URLSearchParams(location.search);
    ["theme", "polo"].forEach(function (k) { if (params.get(k)) prefs[k] = params.get(k); });
    return {
      theme: valid("theme", prefs.theme) ? prefs.theme : DEFAULTS.theme,
      polo: valid("polo", prefs.polo) ? prefs.polo : DEFAULTS.polo,
      collapsed: !!prefs.collapsed,
    };
  }
  function valid(key, value) { return OPTIONS[key].some(function (o) { return o[0] === value; }); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function apply() {
    if (state.theme === "original") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", state.theme);
    root.setAttribute("data-polo", state.polo);
  }

  var state = load();
  apply();

  function build() {
    if (new URLSearchParams(location.search).get("switcher") !== "1") return;
    var panel = document.createElement("div");
    panel.className = "theme-switcher";
    panel.setAttribute("aria-label", "Theme switcher");
    panel.innerHTML =
      '<div class="theme-switcher__head"><span>Theme lab</span>' +
      '<button type="button" class="theme-switcher__toggle" aria-label="Toggle theme panel"></button></div>' +
      '<div class="theme-switcher__body"></div>';
    var body = panel.querySelector(".theme-switcher__body");
    var toggle = panel.querySelector(".theme-switcher__toggle");

    Object.keys(OPTIONS).forEach(function (key) {
      var row = document.createElement("div");
      row.className = "theme-switcher__row";
      row.innerHTML = '<span class="theme-switcher__label">' + (key === "theme" ? "Tema" : "Polo") + "</span>";
      OPTIONS[key].forEach(function (opt) {
        var b = document.createElement("button");
        b.type = "button";
        b.dataset.key = key;
        b.dataset.value = opt[0];
        b.textContent = opt[1];
        row.appendChild(b);
      });
      body.appendChild(row);
    });

    function sync() {
      panel.dataset.collapsed = String(state.collapsed);
      toggle.textContent = state.collapsed ? "+" : "–";
      body.querySelectorAll("button[data-value]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(state[b.dataset.key] === b.dataset.value));
        if (b.dataset.key === "polo") b.disabled = state.theme === "original";
      });
    }

    panel.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b === toggle) state.collapsed = !state.collapsed;
      else state[b.dataset.key] = b.dataset.value;
      apply(); save(); sync();
    });

    sync();
    document.body.appendChild(panel);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
