// Spillerkort: eksempelkortet snus ved trykk. Ditt kort fylles ut rett på kortet,
// snus med knappen, og tekst kan snakkes inn (tale til tekst).
(function () {
  var eks = document.querySelector(".lk-eks");
  if (eks) {
    var snuEks = function () { eks.classList.toggle("snudd"); };
    eks.addEventListener("click", snuEks);
    eks.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); snuEks(); } });
  }
  var ny = document.querySelector(".lk-ny");
  if (!ny) return;
  var knapp = document.querySelector(".lk-snu-knapp");
  function snu(tilBak) {
    var bak = typeof tilBak === "boolean" ? tilBak : !ny.classList.contains("snudd");
    ny.classList.toggle("snudd", bak);
    if (knapp) { knapp.setAttribute("aria-pressed", bak); knapp.textContent = bak ? "↻ Til forsiden av kortet" : "↻ Snu kortet – skriv om deg selv"; }
    setTimeout(function () {
      var f = ny.querySelector(bak ? ".lk-bak textarea" : ".lk-front input");
      if (f) f.focus({ preventScroll: true });
    }, 450);
  }
  if (knapp) { knapp.textContent = "↻ Snu kortet – skriv om deg selv"; knapp.addEventListener("click", function () { snu(); }); }
  // Tab fra baksiden/forsiden snur kortet så feltet man går til, alltid synes
  ny.addEventListener("focusin", function (e) {
    var bak = !!e.target.closest(".lk-bak");
    if (bak !== ny.classList.contains("snudd")) snu(bak);
  });
  function v(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function oppdater() {
    var klubb = v("klubb");
    var skjold = ny.querySelector('[data-vis="skjold"]');
    if (skjold) skjold.textContent = klubb ? klubb.split(/\s+/).map(function (o) { return o.charAt(0); }).join("").slice(0, 3).toUpperCase() : "?";
    var navn = (v("fornavn") + " " + v("etternavn")).trim();
    var full = ny.querySelector('[data-vis="fullnavn"]');
    if (full) full.textContent = navn || "Ditt navn";
    var g = document.getElementById("glede");
    if (g && g.value) { var n = Math.max(1, Math.min(10, parseInt(g.value, 10) || 1)); if (String(n) !== g.value) g.value = n; }
  }
  ny.addEventListener("input", oppdater);
  oppdater();

  // Tale til tekst
  var Tale = window.SpeechRecognition || window.webkitSpeechRecognition;
  var aktiv = null;
  document.querySelectorAll("[data-mik]").forEach(function (mk) {
    mk.addEventListener("click", function () {
      if (!Tale) { var f = document.querySelector(".lk-tale-feil"); if (f) f.hidden = false; return; }
      if (aktiv) { aktiv.stop(); return; }
      var felt = document.getElementById(mk.getAttribute("data-mik"));
      if (!felt) return;
      if (felt.closest(".lk-bak")) snu(true);
      var start = felt.value ? felt.value.replace(/\s*$/, " ") : "";
      var r = new Tale();
      r.lang = "nb-NO"; r.continuous = true; r.interimResults = true;
      r.onresult = function (e) {
        var tekst = "";
        for (var i = 0; i < e.results.length; i++) tekst += e.results[i][0].transcript;
        felt.value = start + tekst;
        felt.dispatchEvent(new Event("input", { bubbles: true }));
      };
      r.onend = function () {
        aktiv = null;
        document.querySelectorAll("[data-mik]").forEach(function (k) { k.classList.remove("lytter"); });
        var t = mk.querySelector(".lk-stor-tekst"); if (t) t.textContent = "Fortell om deg selv";
      };
      r.onerror = r.onend;
      aktiv = r;
      mk.classList.add("lytter");
      var t = mk.querySelector(".lk-stor-tekst"); if (t) t.textContent = "Jeg lytter … trykk for å stoppe";
      r.start();
    });
  });
})();
