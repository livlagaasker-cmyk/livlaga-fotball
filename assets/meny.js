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
