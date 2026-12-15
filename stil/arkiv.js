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
        var blokk = b.getAttribute("data-blokk");
        b.hidden = vis === "alle" ? blokk === "spillere" : blokk !== vis;
      });
      if (vis === "spillere" && history.replaceState) history.replaceState(null, "", "#spillere");
    });
  });
  if (location.hash === "#spillere") { var spf = document.querySelector('.ar-fane[data-vis="spillere"]'); if (spf) { spf.click(); setTimeout(function () { spf.scrollIntoView({ block: "start" }); }, 200); } }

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

  // Snu klubbkortene (forside og bakside)
  document.querySelectorAll("[data-snu]").forEach(function (kort) {
    var stor = kort.classList.contains("ar-snu-stor");
    var knapper = [].slice.call(kort.querySelectorAll(".ar-snu-knapp"));
    if (stor && kort.parentNode) knapper = knapper.concat([].slice.call(kort.parentNode.querySelectorAll(".ar-snu-stor-knapp")));
    function snu(e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      var snudd = kort.classList.toggle("snudd");
      knapper.forEach(function (b) { b.setAttribute("aria-pressed", snudd ? "true" : "false"); });
      var f = kort.querySelector(".ar-side-for"), b = kort.querySelector(".ar-side-bak");
      if (f) f.setAttribute("aria-hidden", snudd ? "true" : "false");
      if (b) b.setAttribute("aria-hidden", snudd ? "false" : "true");
    }
    knapper.forEach(function (b) { b.addEventListener("click", snu); });
    if (stor) kort.addEventListener("click", function (e) { if (!e.target.closest("a")) snu(e); });
  });

  // Ta kontakt med klubben: lager en e-post i brukerens eget e-postprogram
  document.querySelectorAll(".ar-kontakt-skjema").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var rolle = (f.querySelector("input[name=rolle]:checked") || {}).value || "bli med";
      var navn = f.navn.value.trim(), alder = f.alder.value.trim(), mld = f.melding.value.trim();
      var klubb = f.getAttribute("data-klubb");
      var tekst = "Hei " + klubb + "!\n\nJeg har lyst til å " + rolle + " hos dere." +
        (mld ? "\n\n" + mld : "") +
        (f.forslag.checked ? "\n\nJeg er åpen for forslag fra klubben – for eksempel en prøvetrening eller en prat." : "") +
        "\n\nHilsen " + (navn || "") + (alder ? " (" + alder + " år)" : "") +
        "\n\n– Sendt via Norsk Fotballarkiv hos Liv Laga Fotball (livlagafotball.no)";
      var emne = "Jeg vil gjerne " + rolle + " – via Liv Laga Fotball";
      location.href = "mailto:" + f.getAttribute("data-epost") + "?cc=" + encodeURIComponent(window.LIV_LAGA_EPOST || "livlagaasker@gmail.com") + "&subject=" + encodeURIComponent(emne) + "&body=" + encodeURIComponent(tekst);
    });
  });

  // Fortell historien med stemmen (tale til tekst)
  var Tale = window.SpeechRecognition || window.webkitSpeechRecognition;
  document.querySelectorAll(".ar-mik").forEach(function (mk) {
    if (!Tale) { mk.hidden = true; return; }
    var aktiv = null;
    mk.addEventListener("click", function () {
      if (aktiv) { aktiv.stop(); return; }
      var felt = mk.closest("form").querySelector("textarea[name=tekst]");
      var start = felt.value ? felt.value.replace(/\s*$/, " ") : "";
      var r = new Tale(); r.lang = "nb-NO"; r.continuous = true; r.interimResults = true;
      r.onresult = function (e) { var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; felt.value = start + t; };
      r.onend = function () { aktiv = null; mk.classList.remove("lytter"); mk.querySelector(".ar-mik-tekst").textContent = "Fortell med stemmen"; };
      r.onerror = r.onend;
      aktiv = r; mk.classList.add("lytter"); mk.querySelector(".ar-mik-tekst").textContent = "Jeg lytter … trykk for å stoppe";
      r.start();
    });
  });
})();
