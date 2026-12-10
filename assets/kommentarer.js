// Åpne kommentarer under kronikk og kommentar i Avisa (lagres i Liv Lagas Supabase)
(function () {
  var URL = "https://bukohtyltelhyjbcfopm.supabase.co/rest/v1/";
  var KEY = "sb_publishable_8GkD3rU5CqvxOcE0OE9TAA_3JE1zeov";
  var FELT = "id,navn,tekst,fra_liv_laga,er_sporsmal,opprettet";

  function el(tag, cls, tekst) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (tekst != null) e.textContent = tekst;
    return e;
  }
  function dato(iso) {
    var d = new Date(iso);
    return d.toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" }) +
      " kl. " + d.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
  }

  function kommentar(k) {
    var li = el("li", "db-kom" + (k.er_sporsmal ? " db-sporsmal" : k.fra_liv_laga ? " db-ll" : ""));
    if (k.er_sporsmal) li.appendChild(el("p", "db-merke", "Liv Laga spør"));
    var topp = el("p", "db-topp");
    topp.appendChild(el("b", null, k.navn));
    topp.appendChild(el("span", null, " · " + dato(k.opprettet)));
    li.appendChild(topp);
    k.tekst.split(/\n+/).forEach(function (avsnitt) { li.appendChild(el("p", "db-tekst", avsnitt)); });
    if (!k.fra_liv_laga) {
      var r = el("button", "db-rapporter", "Rapporter");
      r.type = "button";
      r.addEventListener("click", function () {
        if (r.disabled) return;
        r.disabled = true;
        fetch(URL + "rpc/fotball_rapporter", {
          method: "POST",
          headers: { apikey: KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ kommentar_id: k.id })
        }).then(function () { r.textContent = "Takk – vi ser på den"; });
      });
      li.appendChild(r);
    }
    return li;
  }

  document.querySelectorAll(".avis-debatt[data-sak]").forEach(function (boks) {
    var sak = boks.getAttribute("data-sak");
    var liste = boks.querySelector(".db-liste");
    var antall = boks.querySelector(".db-antall");
    var skjema = boks.querySelector("form");
    var svar = boks.querySelector(".db-svar");
    var tekst = skjema.querySelector("textarea");
    var teller = boks.querySelector(".db-teller");

    function last() {
      fetch(URL + "fotball_kommentarer?select=" + FELT + "&sak=eq." + sak + "&order=opprettet.asc", {
        headers: { apikey: KEY }
      }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rader) {
        liste.innerHTML = "";
        var spm = rader.filter(function (k) { return k.er_sporsmal; });
        var andre = rader.filter(function (k) { return !k.er_sporsmal; });
        spm.concat(andre).forEach(function (k) { liste.appendChild(kommentar(k)); });
        antall.textContent = andre.length ? andre.length + (andre.length === 1 ? " kommentar" : " kommentarer") : "Ingen kommentarer ennå – bli den første";
      }).catch(function () { antall.textContent = "Kommentarene kunne ikke lastes akkurat nå."; });
    }

    tekst.addEventListener("input", function () { teller.textContent = tekst.value.length + " / 1500"; });

    skjema.addEventListener("submit", function (e) {
      e.preventDefault();
      if (skjema.querySelector('[name="nettside"]').value) return; // felle for roboter
      var navn = skjema.querySelector('[name="navn"]').value.trim();
      var innhold = tekst.value.trim();
      if (!navn || innhold.length < 2) { svar.textContent = "Skriv navnet ditt og en kommentar."; return; }
      var knapp = skjema.querySelector("button[type=submit]");
      knapp.disabled = true;
      svar.textContent = "Sender …";
      fetch(URL + "fotball_kommentarer?select=" + FELT, {
        method: "POST",
        headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({ sak: sak, navn: navn, tekst: innhold })
      }).then(function (r) {
        return r.json().then(function (d) { return { ok: r.ok, d: d }; });
      }).then(function (res) {
        knapp.disabled = false;
        if (!res.ok) { svar.textContent = (res.d && res.d.message) || "Noe gikk galt. Prøv igjen."; return; }
        tekst.value = "";
        teller.textContent = "0 / 1500";
        svar.textContent = "Takk! Kommentaren din er publisert.";
        last();
      }).catch(function () {
        knapp.disabled = false;
        svar.textContent = "Noe gikk galt. Prøv igjen.";
      });
    });

    last();
  });
})();
