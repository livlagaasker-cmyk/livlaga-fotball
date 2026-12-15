/* Liv Laga Fotball – levende lag (15.12.2026): glidende innhold, fremdriftslinje,
   vippende spillerkort, lysstreif på knapper og tall som teller opp. Endrer ikke innhold. */
(function () {
  "use strict";
  var rolig = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;

  function fremdrift() {
    var bar = document.createElement("div");
    bar.className = "lv-fremdrift"; bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var vent = false;
    function oppdater() {
      vent = false;
      var h = html.scrollHeight - innerHeight, y = scrollY;
      bar.style.setProperty("--lv-p", h > 0 ? Math.min(1, y / h).toFixed(4) : 0);
      html.classList.toggle("lv-rullet", y > 8);
    }
    addEventListener("scroll", function () { if (!vent) { vent = true; requestAnimationFrame(oppdater); } }, { passive: true });
    oppdater();
  }

  var MAL = "main h1, main h2, main .tag, .nf-kort, .nf-tre a, .nf-tall li, .nf-kart, .pf-boks, .ar-kort, .kl-kort, .mg-l, .lk-kort, main section > .wrap > p, main figure, main blockquote";
  function glid(rot) {
    if (rolig || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("lv-inn"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    (rot || document).querySelectorAll(MAL).forEach(function (el) {
      if (el.classList.contains("lv-vis") || el.closest(".topp, .meny, .lv-vis, [hidden], dialog")) return;
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92) return; // bare det som ligger lenger ned, glir inn
      var søsken = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--lv-d", Math.min(søsken, 5) * 70 + "ms");
      el.classList.add("lv-vis"); io.observe(el);
    });
    html.classList.add("lv-klar");
  }

  var KNAPP = ".knapp, .pf-knapp, .mg-knapp, .nf-knapp, .knapp-oransje, .knapp-mork, .knapp-lys, .knapp-ramme, .mg-cta";
  function streif(rot) {
    (rot || document).querySelectorAll(KNAPP).forEach(function (b) {
      if (b.querySelector(":scope > .lv-streif")) return;
      var s = document.createElement("span"); s.className = "lv-streif"; s.setAttribute("aria-hidden", "true");
      b.appendChild(s);
    });
  }

  function vipp(rot) {
    if (rolig || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    (rot || document).querySelectorAll(".lk-kort").forEach(function (k) {
      var holder = k.parentElement; if (!holder || holder.dataset.lvVipp) return;
      holder.dataset.lvVipp = "1"; holder.classList.add("lv-vipp");
      var front = k.querySelector(".lk-front");
      if (front && !front.querySelector(".lv-glimt")) { var g = document.createElement("span"); g.className = "lv-glimt"; front.appendChild(g); }
      holder.addEventListener("pointermove", function (e) {
        if (k.classList.contains("snudd")) return;
        var r = holder.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        holder.classList.add("lv-aktiv");
        holder.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 12).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 14).toFixed(2) + "deg)";
        if (front) { front.style.setProperty("--lv-gx", (x * 100).toFixed(1) + "%"); front.style.setProperty("--lv-gy", (y * 100).toFixed(1) + "%"); }
      });
      holder.addEventListener("pointerleave", function () { holder.classList.remove("lv-aktiv"); holder.style.transform = ""; });
    });
  }

  function tellOpp() {
    if (rolig || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, mål = +el.dataset.lvTall, t0 = performance.now(), varighet = 1300;
        (function steg(t) {
          var p = Math.min(1, (t - t0) / varighet), v = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(mål * v) + (el.dataset.lvEtter || "");
          if (p < 1) requestAnimationFrame(steg);
        })(t0);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll(".nf-tall b").forEach(function (b) {
      var m = b.textContent.trim().match(/^(\d+)(\s*\D*)$/); if (!m) return;
      b.dataset.lvTall = m[1]; b.dataset.lvEtter = m[2]; b.style.minWidth = b.offsetWidth + "px";
      b.textContent = "0" + m[2]; io.observe(b);
    });
  }

  function alt(rot) { streif(rot); vipp(rot); }
  function start() {
    fremdrift(); alt(); tellOpp();
    requestAnimationFrame(function () { glid(); });
    // Innhold som kommer senere (profiler, kort, lister) får det samme
    var vent = null;
    new MutationObserver(function () {
      clearTimeout(vent); vent = setTimeout(function () { alt(); glid(); }, 120);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
