/* Liv Laga Fotball – levende sider: teksten rulles ned som en rullegardin i fast tempo,
   overskriftene løfter seg ord for ord. Ingenting skjules uten JavaScript eller ved «Reduser bevegelse». */
(function () {
  var main = document.querySelector("main");
  if (!main) return;
  if (!main.querySelector(".forbokstav")) {
    var f = main.querySelector(".seksjon .tekst > p:not(.merke):not(.stikkord):not(.uthevet)");
    if (f) f.classList.add("forbokstav");
  }
  var rolig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rolig) {
    document.querySelectorAll("svg").forEach(function (sv) { if (sv.pauseAnimations) sv.pauseAnimations(); });
    return;
  }

  var BLOKK = ".rull-blokk, .kort, .verdi, .fliser > *, .cta, .vei-boks, .stiftelse-boks, .fadder-boks, .ikke-som, figure, .knapper, .veikart li, .lagspiller li, .film-musikk, .avis-hjem-boks, form, table, details, .rekke";
  var TEKST = "h2, h3, p, li, blockquote";
  var alle = [];
  main.querySelectorAll(":scope > section:not(.helt):not(.sidetopp)").forEach(function (rot) {
    rot.querySelectorAll(BLOKK + "," + TEKST).forEach(function (el) {
      var p = el.parentElement;
      while (p && p !== rot) {
        if (p.matches(BLOKK) || alle.indexOf(p) > -1) return;
        p = p.parentElement;
      }
      if (!el.matches(".skjult-tittel")) alle.push(el);
    });
  });
  if (!alle.length) return;
  document.documentElement.classList.add("js-rull");
  alle.forEach(function (el) {
    el.classList.add("rull");
    el.addEventListener("animationend", function ferdig(e) {
      if (e.target !== el || e.animationName !== "rull-ned") return;
      el.classList.remove("rull"); el.removeEventListener("animationend", ferdig);
    });
    if (el.tagName === "H2" && !el.children.length) {
      var ord = el.textContent.trim().split(/\s+/);
      el.innerHTML = ord.map(function (o, i) { return '<span class="ord" style="--i:' + i + '">' + o + "</span>"; }).join(" ");
    }
  });

  var ko = [], aktiv = false;
  function neste() {
    if (!ko.length) { aktiv = false; return; }
    aktiv = true;
    var el = ko.shift();
    var r = el.getBoundingClientRect();
    if (r.bottom < 0) {            // allerede blad forbi: vis med en gang
      el.style.setProperty("--rull-tid", ".01s"); el.classList.add("rull-pa"); return neste();
    }
    var tid = Math.min(1.2, Math.max(0.35, r.height / 190));
    if (ko.length > 3) tid *= 0.6;
    el.style.setProperty("--rull-tid", tid.toFixed(2) + "s");
    el.classList.add("rull-pa");
    setTimeout(neste, ko.length > 6 ? 90 : tid * 420);
  }
  // Klipp-masken gjør at elementet ikke «synes» for IntersectionObserver, så vi måler selv
  var vent = alle.slice(), planlagt = false;
  function skann() {
    planlagt = false;
    var grense = innerHeight * 0.94, nye = false;
    vent = vent.filter(function (el) {
      if (el.getBoundingClientRect().top < grense) { ko.push(el); nye = true; return false; }
      return true;
    });
    if (nye && !aktiv) neste();
    if (!vent.length) { removeEventListener("scroll", plan); removeEventListener("resize", plan); }
  }
  function plan() { if (!planlagt) { planlagt = true; requestAnimationFrame(skann); } }
  addEventListener("scroll", plan, { passive: true });
  addEventListener("resize", plan);
  skann();
  // Hopper noen rett til en lenke langt ned, vises alt over den med en gang
  window.addEventListener("hashchange", function () {
    var mal = document.querySelector(location.hash || "#x");
    if (!mal) return;
    vent = vent.filter(function (el) {
      if (el.compareDocumentPosition(mal) & 4) { el.style.setProperty("--rull-tid", ".01s"); el.classList.add("rull-pa"); return false; }
      return true;
    });
  });
})();
