// Norsk Fotballarkiv: faner, tilfeldig kort, ildsjelkort og tips (lagres i Liv Lagas Supabase)
(function () {
  var URL = "https://bukohtyltelhyjbcfopm.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable_8GkD3rU5CqvxOcE0OE9TAA_3JE1zeov";
  var TYPER = { ildsjel: "Ildsjelkort", frivillig: "Frivillighetskort", historie: "Historiekort", spiller: "Spillerkort", annet: "Fra arkivet" };

  function rpc(navn, data) {
    return fetch(URL + navn, {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json" },
      body: JSON.stringify(data || {})
    });
  }
  function el(tag, cls, tekst) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (tekst != null) e.textContent = tekst;
    return e;
  }

  // Faner på forsiden av arkivet
  var faner = document.querySelectorAll(".ar-fane[data-vis]");
  faner.forEach(function (f) {
    f.addEventListener("click", function () {
      var vis = f.getAttribute("data-vis");
      faner.forEach(function (x) { x.setAttribute("aria-selected", x === f ? "true" : "false"); });
      document.querySelectorAll(".ar-div-blokk").forEach(function (b) {
        b.hidden = vis !== "alle" && b.getAttribute("data-blokk") !== vis;
      });
    });
  });

  // Trekk et tilfeldig kort
  var tilf = document.querySelector(".ar-tilfeldig");
  if (tilf) tilf.addEventListener("click", function () {
    var kort = document.querySelectorAll("a.ar-kort");
    if (kort.length) location.href = kort[Math.floor(Math.random() * kort.length)].getAttribute("href");
  });

  // Godkjente ildsjel- og historiekort på klubbsiden
  document.querySelectorAll(".ar-ildsjeler[data-klubb]").forEach(function (liste) {
    rpc("fotball_arkiv_liste", { p_klubb: liste.getAttribute("data-klubb") })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rader) {
        if (!rader || !rader.length) return;
        liste.innerHTML = "";
        rader.forEach(function (t) {
          var li = el("li", "ar-ildsjel");
          li.appendChild(el("p", "ar-type", TYPER[t.type] || "Fra arkivet"));
          li.appendChild(el("h3", null, t.tittel));
          t.tekst.split(/\n+/).forEach(function (a) { li.appendChild(el("p", null, a)); });
          li.appendChild(el("p", "ar-av", "Fortalt av " + t.innsender));
          liste.appendChild(li);
        });
      }).catch(function () {});
  });

  // Send tips
  document.querySelectorAll(".ar-tips").forEach(function (boks) {
    var skjema = boks.querySelector("form");
    var svar = boks.querySelector(".ar-svar");
    var valg = boks.querySelector(".ar-klubbvalg select");
    skjema.addEventListener("submit", function (e) {
      e.preventDefault();
      svar.className = "ar-svar";
      if (skjema.nettside.value) return;
      var tittel = skjema.tittel.value.trim(), tekst = skjema.tekst.value.trim(), navn = skjema.innsender.value.trim();
      if (tittel.length < 2 || tekst.length < 10 || navn.length < 2) {
        svar.classList.add("feil");
        svar.textContent = "Fyll inn overskrift, historien (minst noen setninger) og navnet ditt.";
        return;
      }
      var knapp = skjema.querySelector("button");
      knapp.disabled = true;
      rpc("fotball_arkiv_send", {
        p_klubb: valg ? valg.value : boks.getAttribute("data-klubb"),
        p_type: skjema.type.value, p_tittel: tittel, p_tekst: tekst,
        p_innsender: navn, p_kontakt: skjema.kontakt.value.trim() || null
      }).then(function (r) {
        if (r.ok) {
          skjema.reset();
          svar.textContent = "Takk! Historien er sendt til arkivet. Liv Laga leser den før den kommer på et kort.";
        } else {
          return r.json().then(function (j) { throw new Error(j && j.message ? j.message : "Noe gikk galt"); });
        }
      }).catch(function (err) {
        svar.classList.add("feil");
        svar.textContent = (err && err.message) || "Noe gikk galt. Prøv igjen litt senere.";
      }).then(function () { knapp.disabled = false; });
    });
  });
})();
