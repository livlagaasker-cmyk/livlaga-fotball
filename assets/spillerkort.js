// Spillerkort: snu kortet, vis det som skrives, og snakk inn tekst (tale til tekst).
(function () {
  var kort = document.querySelector(".lk-kort");
  if (!kort) return;

  function snu() { kort.classList.toggle("snudd"); }
  kort.addEventListener("click", function (e) { if (!e.target.closest("a")) snu(); });
  kort.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); snu(); }
  });

  function vis(navn) { return document.querySelectorAll('[data-vis="' + navn + '"]'); }
  function sett(navn, tekst) { vis(navn).forEach(function (el) { el.textContent = tekst; }); }
  function verdi(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function tall(t) {
    var n = parseInt(String(t).replace(/\D/g, ""), 10);
    return isNaN(n) ? "" : n.toLocaleString("nb-NO").replace(/,/g, " ");
  }

  function oppdater() {
    var fornavn = verdi("fornavn") || "Fornavn";
    var etternavn = verdi("etternavn") || "Etternavn";
    sett("fornavn", fornavn);
    sett("etternavn", etternavn);
    sett("fullnavn", fornavn + " " + etternavn);
    var klubb = verdi("klubb") || "Klubb";
    sett("klubb", klubb);
    sett("skjold", klubb.split(/\s+/).map(function (o) { return o.charAt(0); }).join("").slice(0, 3).toUpperCase());
    sett("divisjon", verdi("divisjon") || "Divisjon");
    sett("posisjon", verdi("posisjon") || "Posisjon");
    sett("klubber", verdi("klubber") || "–");
    sett("kamper", tall(verdi("kamper")) || "–");
    sett("aar", tall(verdi("aar")) || "–");
    var p = tall(verdi("pasninger"));
    sett("pasninger", p ? "~" + p : "–");
    var g = verdi("glede") || "9";
    sett("glede", g);
    var ut = document.getElementById("glede-ut"); if (ut) ut.textContent = g;
    vis("gledebar").forEach(function (el) { el.style.width = (g * 10) + "%"; });
    if (verdi("betyr")) sett("betyr", verdi("betyr"));
    if (verdi("gitt")) sett("gitt", verdi("gitt"));
    var lenke = verdi("lenke");
    vis("lenke").forEach(function (a) {
      if (/^https?:\/\//.test(lenke)) a.href = lenke;
    });
  }
  document.querySelectorAll("[data-kort]").forEach(function (el) {
    el.addEventListener("input", oppdater);
  });
  oppdater();

  // Tale til tekst
  var Tale = window.SpeechRecognition || window.webkitSpeechRecognition;
  var aktiv = null;
  document.querySelectorAll("[data-mik]").forEach(function (knapp) {
    knapp.addEventListener("click", function () {
      if (!Tale) {
        var f = document.querySelector(".lk-tale-feil"); if (f) f.hidden = false;
        return;
      }
      if (aktiv) { aktiv.stop(); return; }
      var felt = document.getElementById(knapp.getAttribute("data-mik"));
      if (!felt) return;
      var start = felt.value ? felt.value.replace(/\s*$/, " ") : "";
      var r = new Tale();
      r.lang = "nb-NO";
      r.continuous = true;
      r.interimResults = true;
      r.onresult = function (e) {
        var tekst = "";
        for (var i = 0; i < e.results.length; i++) tekst += e.results[i][0].transcript;
        felt.value = start + tekst;
        felt.dispatchEvent(new Event("input"));
      };
      r.onend = function () {
        aktiv = null;
        document.querySelectorAll("[data-mik]").forEach(function (k) { k.classList.remove("lytter"); });
        var t = knapp.querySelector(".lk-stor-tekst"); if (t) t.textContent = "Fortell om deg selv";
      };
      r.onerror = r.onend;
      aktiv = r;
      knapp.classList.add("lytter");
      var t = knapp.querySelector(".lk-stor-tekst"); if (t) t.textContent = "Jeg lytter … trykk for å stoppe";
      felt.focus();
      r.start();
    });
  });
})();
