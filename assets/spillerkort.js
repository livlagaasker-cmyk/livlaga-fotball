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

  // Eget bilde på kortet: krympes og vises på telefonen/PC-en. Lagres ikke og sendes ikke noe sted.
  var bildeInn = ny.querySelector("input[data-bilde]"), egetBilde = ny.querySelector(".lk-eget");
  if (bildeInn && egetBilde) {
    bildeInn.addEventListener("change", function () {
      var fil = bildeInn.files && bildeInn.files[0];
      if (!fil || !/^image\//.test(fil.type)) return;
      var url = URL.createObjectURL(fil), img = new Image();
      img.onload = function () {
        var W = 600, H = 800, sk = Math.max(W / img.width, H / img.height);
        var c = document.createElement("canvas"); c.width = W; c.height = H;
        var g = c.getContext("2d");
        g.drawImage(img, (W - img.width * sk) / 2, (H - img.height * sk) / 2, img.width * sk, img.height * sk);
        egetBilde.src = c.toDataURL("image/jpeg", .86);
        egetBilde.hidden = false; ny.classList.add("har-bilde");
        var t = ny.querySelector(".lk-bilde-knapp span"); if (t) t.textContent = "📷 Bytt bilde";
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
    ny.querySelector(".lk-bilde-knapp").addEventListener("click", function (e) { e.stopPropagation(); });
  }
  function v(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function valgt(navn) { var el = ny.querySelector('input[name="' + navn + '"]:checked'); return el ? el.value : ""; }
  function oppdater() {
    var klubb = v("klubb");
    var skjold = ny.querySelector('[data-vis="skjold"]');
    if (skjold) skjold.textContent = klubb ? klubb.split(/\s+/).map(function (o) { return o.charAt(0); }).join("").slice(0, 3).toUpperCase() : "?";
    var navn = (v("fornavn") + " " + v("etternavn")).trim();
    var full = ny.querySelector('[data-vis="fullnavn"]');
    if (full) full.textContent = navn || "Ditt navn";
    var type = valgt("Spillertype");
    var ban = ny.querySelector('[data-vis="type"]');
    if (ban) { ban.textContent = type ? type.toUpperCase() : "SPILLERTYPE"; ban.parentNode.classList.toggle("lk-banner-tom", !type); ban.parentNode.classList.toggle("lk-banner-lang", ban.textContent.length > 10); }
    var kon = valgt("Kontrakt");
    var merke = ny.querySelector('[data-vis="kontrakt"]');
    if (merke) { merke.hidden = !kon; merke.textContent = kon.toUpperCase(); merke.classList.toggle("lk-fri", kon === "Uten kontrakt"); }
    var g = document.getElementById("glede");
    if (g && g.value) { var n = Math.max(1, Math.min(10, parseInt(g.value, 10) || 1)); if (String(n) !== g.value) g.value = n; }
  }
  ny.addEventListener("input", oppdater);
  ny.addEventListener("change", oppdater);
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

  // Send kortet til en klubb: e-post til klubben, med kopi til Liv Laga
  var velg = document.getElementById("til-klubb");
  if (velg && window.LL_KLUBBER) {
    var grupper = {};
    window.LL_KLUBBER.forEach(function (k) { (grupper[k.div] = grupper[k.div] || []).push(k); });
    Object.keys(grupper).forEach(function (div) {
      var og = document.createElement("optgroup"); og.label = div;
      grupper[div].sort(function (a, b) { return a.navn.localeCompare(b.navn, "nb"); }).forEach(function (k) {
        var o = document.createElement("option"); o.value = k.id; o.textContent = k.navn; og.appendChild(o);
      });
      velg.appendChild(og);
    });
    var fra = new URLSearchParams(location.search).get("klubb");
    if (fra && window.LL_KLUBBER.some(function (k) { return k.id === fra; })) velg.value = fra;
    var sendK = document.querySelector(".lk-send-klubb");
    var svar = document.querySelector(".lk-mitt .skjema-svar");
    sendK.addEventListener("click", function () {
      var k = window.LL_KLUBBER.filter(function (x) { return x.id === velg.value; })[0];
      if (!k) { if (svar) svar.textContent = "Velg hvilken klubb kortet skal til."; velg.focus(); return; }
      var hvorfor = document.getElementById("til-hvorfor").value;
      var navn = (v("fornavn") + " " + v("etternavn")).trim();
      var linjer = ["Hei " + k.navn + "!", "", hvorfor + ". Her er spillerkortet mitt:", ""];
      var kon = valgt("Kontrakt");
      [["Navn", navn], ["Klubb nå", v("klubb")], ["Divisjon", v("divisjon")],
       ["Kontrakt", kon === "Uten kontrakt" ? "Uten kontrakt – jeg står fritt til å snakke med klubber" : kon],
       ["Jeg er", valgt("Spillertype")], ["Posisjon nå", v("posisjon")], ["Der jeg trives best", valgt("Trives best")],
       ["Kamper (cirka)", v("kamper")], ["År med fotball", v("aar")], ["Pasninger (anslag)", v("pasninger")], ["Spilleglede", v("glede") ? v("glede") + "/10" : ""],
       ["Klubber jeg har spilt for", v("klubber")], ["Om meg", v("omme")]
      ].forEach(function (r) { if (r[1]) linjer.push(r[0] + ": " + r[1]); });
      linjer.push("", "Hilsen " + (navn || ""), "", "– Spillerkortet er laget hos Liv Laga Fotball (livlagafotball.no)");
      var cc = window.LIV_LAGA_EPOST || "livlagaasker@gmail.com";
      location.href = "mailto:" + k.epost + "?cc=" + encodeURIComponent(cc) +
        "&subject=" + encodeURIComponent(hvorfor + " – spillerkort via Liv Laga Fotball") +
        "&body=" + encodeURIComponent(linjer.join("\n"));
      if (svar) svar.textContent = "E-posten er klar – trykk send i e-postprogrammet ditt.";
    });
  }
})();
