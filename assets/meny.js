// Mobilmeny: åpne og lukke
(function () {
  var knapp = document.querySelector(".meny-knapp");
  var meny = document.getElementById("meny");
  if (!knapp || !meny) return;

  function sett(apen) {
    meny.classList.toggle("apen", apen);
    knapp.setAttribute("aria-expanded", apen ? "true" : "false");
    knapp.querySelector(".tekst").textContent = apen ? "Lukk" : "Meny";
  }

  knapp.addEventListener("click", function () {
    sett(knapp.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") sett(false);
  });
  meny.addEventListener("click", function (e) {
    if (e.target.tagName === "A") sett(false);
  });
})();


// Ny meny med grupper: nedtrekk på PC (trykk, eller pek med musa), alt synlig på mobil
(function () {
  var grupper = document.querySelectorAll(".mg-gr");
  if (!grupper.length) return;
  var pc = window.matchMedia("(min-width: 1101px)");
  function lukk(unntak) {
    grupper.forEach(function (g) {
      if (g === unntak) return;
      g.classList.remove("apen");
      var b = g.querySelector(".mg-knapp"); if (b) b.setAttribute("aria-expanded", "false");
    });
  }
  grupper.forEach(function (g) {
    var b = g.querySelector(".mg-knapp");
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var apen = !g.classList.contains("apen");
      lukk(g); g.classList.toggle("apen", apen); b.setAttribute("aria-expanded", apen ? "true" : "false");
    });
    g.addEventListener("mouseenter", function () { if (pc.matches) { lukk(g); g.classList.add("apen"); b.setAttribute("aria-expanded", "true"); } });
    g.addEventListener("mouseleave", function () { if (pc.matches) { g.classList.remove("apen"); b.setAttribute("aria-expanded", "false"); } });
  });
  document.addEventListener("click", function () { lukk(null); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") lukk(null); });
})();

// Kontaktskjema: lager en ferdig utfylt e-post til Liv Laga Fotball.
// Skriv inn e-postadressen her når den er klar:
var LIV_LAGA_EPOST = "livlagaasker@gmail.com";

(function () {
  document.querySelectorAll("[data-epost-vis]").forEach(function (el) {
    if (!LIV_LAGA_EPOST) return;
    el.innerHTML = '<a href="mailto:' + LIV_LAGA_EPOST + '">' + LIV_LAGA_EPOST + "</a>";
  });

  document.querySelectorAll("form[data-skjema]").forEach(function (skjema) {
    skjema.addEventListener("submit", function (e) {
      e.preventDefault();
      var svar = skjema.querySelector(".skjema-svar");
      if (!LIV_LAGA_EPOST) {
        svar.textContent = "Skjemaet åpner snart. Takk for tålmodigheten!";
        return;
      }
      var linjer = [];
      new FormData(skjema).forEach(function (verdi, navn) {
        if (String(verdi).trim()) linjer.push(navn + ": " + verdi);
      });
      var emne = skjema.getAttribute("data-skjema") + " – Liv Laga Fotball";
      window.location.href = "mailto:" + LIV_LAGA_EPOST +
        "?subject=" + encodeURIComponent(emne) +
        "&body=" + encodeURIComponent(linjer.join("\n"));
      svar.textContent = "E-posten din er klar – trykk send i e-postprogrammet.";
    });
  });
})();
