/* Liv Laga Fotball – spillere som flytter (deltakere) og klubber (vertskap).
   Samme Liv Laga-konto (e-post og kode). Data i Supabase med radsikkerhet. */
(function () {
  var nyInnlogget = false;
  function visInnlogget() {
    if (!nyInnlogget) return;
    nyInnlogget = false;
    var el = Array.prototype.filter.call(document.querySelectorAll(".fm-innlogget"), function (e) { return e.offsetParent; })[0];
    if (!el) return;
    var b = el.querySelector("b"); if (b) b.textContent = "Du er logget inn – velkommen!";
    el.classList.add("fm-ny");
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  var rot = document.getElementById("fm");
  if (!rot || !window.supabase) return;
  var SIDE = rot.getAttribute("data-side"); // "spiller" eller "klubb"
  var sb = window.supabase.createClient("https://bukohtyltelhyjbcfopm.supabase.co", "sb_publishable_8GkD3rU5CqvxOcE0OE9TAA_3JE1zeov");
  var bruker = null;

  var ONSKER = { prove: "Prøvespille", trene: "Trene med et lag", lag: "Finne et lag å spille på", sosialt: "Spille for moro og fellesskap" };
  var MND = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];

  function $(s, r) { return (r || rot).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || rot).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mnd(v) { if (!v) return ""; var d = v.split("-"); return MND[+d[1] - 1] + " " + d[0]; }
  function feil(e) {
    var m = (e && (e.message || e.error_description)) || "Noe gikk galt. Prøv igjen.";
    if (/rate limit|security purposes/i.test(m)) return "Vent litt før du ber om en ny kode.";
    if (/expired|invalid/i.test(m)) return "Koden stemmer ikke, eller den er for gammel. Be om en ny kode.";
    return m;
  }
  function status(el, tekst, ok) { if (!el) return; el.textContent = tekst || ""; el.classList.toggle("fm-feil", ok === false); }
  function vis(navn) { $$("[data-vis-del]").forEach(function (d) { d.hidden = d.getAttribute("data-vis-del") !== navn; }); }

  // ---------- Innlogging ----------
  function settOppInnlogging() {
    var steg2 = $(".fm-kode");
    $("#fm-send").addEventListener("click", async function () {
      var e = $("#fm-epost").value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return status($("#fm-inn-status"), "Skriv inn e-postadressen din.", false);
      this.disabled = true; status($("#fm-inn-status"), "Sender koden …");
      var r = await sb.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
      this.disabled = false;
      if (r.error) return status($("#fm-inn-status"), feil(r.error), false);
      steg2.hidden = false; $("#fm-kode").focus();
      status($("#fm-inn-status"), "Vi har sendt en kode til " + e + ". Skriv den inn her.");
    });
    $("#fm-logg-inn").addEventListener("click", async function () {
      var kode = $("#fm-kode").value.replace(/\s/g, "");
      if (kode.length < 6) return status($("#fm-inn-status"), "Skriv inn koden fra e-posten.", false);
      this.disabled = true; status($("#fm-inn-status"), "Logger inn …");
      var r = await sb.auth.verifyOtp({ email: $("#fm-epost").value.trim(), token: kode, type: "email" });
      this.disabled = false;
      if (r.error) return status($("#fm-inn-status"), feil(r.error), false);
      status($("#fm-inn-status"), "");
      nyInnlogget = true;
    });
    $$(".fm-logg-ut").forEach(function (b) { b.addEventListener("click", function () { sb.auth.signOut(); }); });
  }

  sb.auth.onAuthStateChange(function (_h, okt) {
    var ny = okt && okt.user ? okt.user : null;
    if ((ny && ny.id) === (bruker && bruker.id)) return;
    bruker = ny;
    $$(".fm-hvem").forEach(function (el) { el.textContent = bruker ? bruker.email : ""; });
    if (!bruker) { vis("inn"); return; }
    (SIDE === "spiller" ? lastSpiller : lastKlubb)();
  });

  // ---------- Forespørsler (felles) ----------
  async function hentForesp() {
    var r = await sb.rpc("fotball_mine_foresporsler");
    return r.error ? [] : (r.data || []);
  }

  // ---------- Spiller ----------
  var kort = null;
  async function lastSpiller() {
    vis("laster");
    var r = await sb.from("fotball_spillere").select("*").eq("bruker", bruker.id).maybeSingle();
    kort = r.data || null;
    fyllSkjema(kort);
    vis("spiller");
    visInnlogget();
    $("#fm-slett").hidden = !kort;
    oppdaterSynlig();
    visInnboks();
  }

  function fyllSkjema(k) {
    var f = $("#fm-skjema");
    k = k || {};
    ["fornavn", "fodselsaar", "posisjon", "klubb_naa", "divisjon", "til_sted", "skole", "fra_maaned", "om", "kamper", "aar_fotball", "glede", "lenke"].forEach(function (n) {
      if (f.elements[n] && k[n] != null) f.elements[n].value = k[n];
    });
    $$("input[name=onsker]", f).forEach(function (c) { c.checked = (k.onsker || []).indexOf(c.value) > -1; });
    f.elements.synlig.checked = !!k.synlig;
    if (k.bruker) f.elements.alder.checked = true;
    var ut = $("#fm-glede-ut"); if (ut) ut.textContent = f.elements.glede.value;
  }

  function oppdaterSynlig() {
    var el = $("#fm-synlig-status");
    if (!el) return;
    if (!kort) { el.textContent = "Du har ikke lagret noe kort ennå."; el.className = "fm-merke"; return; }
    el.textContent = kort.synlig ? "🏟️ Kortet ditt er synlig for klubber som er vertskap" : "🔒 Kortet ditt er skjult";
    el.className = "fm-merke " + (kort.synlig ? "fm-merke-pa" : "");
  }

  function lesTall(v) { v = String(v || "").replace(/\s/g, ""); return v === "" ? null : parseInt(v, 10); }

  async function lagreSpiller(ev) {
    ev.preventDefault();
    var f = ev.target, st = $("#fm-lagre-status");
    if (!f.elements.alder.checked) return status(st, "Kryss av for at du er 18 år eller eldre.", false);
    var onsker = $$("input[name=onsker]:checked", f).map(function (c) { return c.value; });
    var lenke = f.elements.lenke.value.trim();
    if (lenke && !/^https:\/\/(www\.)?fotball\.no\//.test(lenke)) return status(st, "Lenken må gå til fotball.no.", false);
    var rad = {
      fornavn: f.elements.fornavn.value.trim(),
      fodselsaar: lesTall(f.elements.fodselsaar.value),
      posisjon: f.elements.posisjon.value || null,
      klubb_naa: f.elements.klubb_naa.value.trim() || null,
      divisjon: f.elements.divisjon.value.trim() || null,
      til_sted: f.elements.til_sted.value.trim(),
      skole: f.elements.skole.value.trim() || null,
      fra_maaned: f.elements.fra_maaned.value || null,
      onsker: onsker,
      om: f.elements.om.value.trim() || null,
      kamper: lesTall(f.elements.kamper.value),
      aar_fotball: lesTall(f.elements.aar_fotball.value),
      glede: lesTall(f.elements.glede.value),
      lenke: lenke || null,
      synlig: f.elements.synlig.checked
    };
    if (!rad.fornavn || !rad.fodselsaar || !rad.til_sted) return status(st, "Fyll inn fornavn, fødselsår og hvor du flytter.", false);
    status(st, "Lagrer …");
    var r = kort
      ? await sb.from("fotball_spillere").update(rad).eq("bruker", bruker.id).select().single()
      : await sb.from("fotball_spillere").insert(rad).select().single();
    if (r.error) return status(st, feil(r.error), false);
    kort = r.data;
    $("#fm-slett").hidden = false;
    oppdaterSynlig();
    status(st, kort.synlig ? "Lagret ✓ Klubbene som er vertskap kan nå se kortet ditt." : "Lagret ✓ Kortet er skjult til du krysser av for at klubbene kan se det.");
  }

  var slettKlar = false;
  async function slettSpiller() {
    var b = $("#fm-slett");
    if (!slettKlar) { slettKlar = true; b.textContent = "Trykk en gang til for å slette kortet"; setTimeout(function () { slettKlar = false; b.textContent = "Slett kortet mitt"; }, 4000); return; }
    var r = await sb.from("fotball_spillere").delete().eq("bruker", bruker.id);
    if (r.error) return status($("#fm-lagre-status"), feil(r.error), false);
    kort = null; slettKlar = false; b.textContent = "Slett kortet mitt";
    $("#fm-skjema").reset(); fyllSkjema(null); lastSpiller();
    status($("#fm-lagre-status"), "Kortet ditt er slettet, sammen med forespørslene.");
  }

  async function visInnboks() {
    var boks = $("#fm-innboks");
    var liste = (await hentForesp()).filter(function (f) { return f.rolle === "spiller"; });
    $("#fm-innboks-antall").textContent = liste.length ? "(" + liste.length + ")" : "";
    if (!liste.length) { boks.innerHTML = '<p class="fm-tom">Ingen forespørsler ennå. Når en klubb inviterer deg, står det her.</p>'; return; }
    boks.innerHTML = liste.map(function (f) {
      var hode = '<p class="fm-f-hode"><b>' + esc(f.klubb_navn) + "</b> · " + esc(f.klubb_sted) + ' <span class="fm-dato">' + new Date(f.opprettet).toLocaleDateString("nb-NO") + "</span></p>" +
        '<p class="fm-f-fra">Fra ' + esc(f.kontaktperson) + "</p>" +
        '<p class="fm-f-melding">' + esc(f.melding) + "</p>";
      if (f.status === "ny") {
        return '<article class="fm-f" data-id="' + f.id + '">' + hode +
          '<label class="fm-felt">Svar (valgfritt)<textarea maxlength="600" rows="2" placeholder="Takk! Jeg kommer gjerne …"></textarea></label>' +
          '<label class="fm-sjekk"><input type="checkbox" checked> Del e-posten min med klubben, så kan de svare meg direkte</label>' +
          '<div class="fm-knapper"><button type="button" class="knapp knapp-mork" data-svar="ja">Ja, gjerne</button><button type="button" class="knapp fm-knapp-lys" data-svar="nei">Nei takk</button></div>' +
          '<p class="fm-status" role="status"></p></article>';
      }
      var svar = f.status === "ja" ? "Du sa ja" : "Du sa nei takk";
      return '<article class="fm-f fm-f-besvart">' + hode + '<p class="fm-f-svar">✓ ' + svar + (f.svar ? ": «" + esc(f.svar) + "»" : "") + "</p>" +
        (f.klubb_epost ? '<p class="fm-f-epost">Klubbens e-post: <a href="mailto:' + esc(f.klubb_epost) + '">' + esc(f.klubb_epost) + "</a></p>" : "") + "</article>";
    }).join("");
    $$("[data-svar]", boks).forEach(function (b) {
      b.addEventListener("click", async function () {
        var art = b.closest(".fm-f"), ja = b.getAttribute("data-svar") === "ja";
        b.disabled = true;
        var r = await sb.rpc("fotball_svar", { foresp: +art.getAttribute("data-id"), ja: ja, hilsen: $("textarea", art).value, del_epost: $("input", art).checked });
        b.disabled = false;
        if (r.error) return status($(".fm-status", art), feil(r.error), false);
        visInnboks();
      });
    });
  }

  // ---------- Klubb ----------
  var klubb = null, sendt = {};
  async function lastKlubb() {
    vis("laster");
    var r = await sb.from("fotball_klubber").select("*").eq("bruker", bruker.id).maybeSingle();
    klubb = r.data || null;
    var f = $("#fm-klubb-skjema");
    if (klubb) ["navn", "sted", "kontaktperson", "rolle", "lag", "om"].forEach(function (n) { if (klubb[n] != null) f.elements[n].value = klubb[n]; });
    if (!klubb) { vis("registrer"); visInnlogget(); return; }
    $("#fm-klubb-navn").textContent = klubb.navn;
    $("#fm-klubb-ventende").hidden = klubb.godkjent;
    $("#fm-klubb-godkjent").hidden = !klubb.godkjent;
    vis("klubb");
    visInnlogget();
    if (klubb.godkjent) {
      var s = $("#fm-sok-sted"); if (!s.value) s.value = klubb.sted;
      await visSendt();
      sok();
    }
  }

  async function lagreKlubb(ev) {
    ev.preventDefault();
    var f = ev.target, st = $("#fm-klubb-status");
    if (!f.elements.vilkar.checked) return status(st, "Kryss av for at dere representerer klubben.", false);
    var rad = {};
    ["navn", "sted", "kontaktperson", "rolle", "lag", "om"].forEach(function (n) { rad[n] = f.elements[n].value.trim() || null; });
    if (!rad.navn || !rad.sted || !rad.kontaktperson) return status(st, "Fyll inn klubb, sted og kontaktperson.", false);
    status(st, "Sender …");
    var r = klubb
      ? await sb.from("fotball_klubber").update(rad).eq("bruker", bruker.id).select().single()
      : await sb.from("fotball_klubber").insert(rad).select().single();
    if (r.error) return status(st, feil(r.error), false);
    status(st, "");
    lastKlubb();
  }

  function alder(aar) { return new Date().getFullYear() - aar; }

  function spillerKort(s) {
    var onsk = (s.onsker || []).map(function (o) { return '<span class="fm-chip">' + esc(ONSKER[o] || o) + "</span>"; }).join("");
    var tall = [
      s.kamper != null ? "<div><b>" + esc(s.kamper) + "</b><span>kamper</span></div>" : "",
      s.aar_fotball != null ? "<div><b>" + esc(s.aar_fotball) + "</b><span>år med fotball</span></div>" : "",
      s.glede != null ? "<div><b>" + esc(s.glede) + "/10</b><span>spilleglede</span></div>" : ""
    ].join("");
    var harSendt = sendt[s.bruker];
    return '<article class="fm-kort" data-id="' + esc(s.bruker) + '">' +
      '<div class="fm-kort-topp"><span class="fm-kort-pos">' + esc(s.posisjon || "Spiller") + "</span>" +
      '<h3>' + esc(s.fornavn) + ", " + alder(s.fodselsaar) + "</h3>" +
      '<p class="fm-kort-til">📍 Flytter til <b>' + esc(s.til_sted) + "</b>" + (s.fra_maaned ? " · fra " + esc(mnd(s.fra_maaned)) : "") + "</p></div>" +
      '<div class="fm-kort-kropp">' +
      (s.skole ? '<p>🎓 ' + esc(s.skole) + "</p>" : "") +
      (s.klubb_naa ? '<p>⚽ Spiller nå: ' + esc(s.klubb_naa) + (s.divisjon ? " (" + esc(s.divisjon) + ")" : "") + "</p>" : "") +
      (onsk ? '<p class="fm-chips">' + onsk + "</p>" : "") +
      (s.om ? '<p class="fm-kort-om">«' + esc(s.om) + "»</p>" : "") +
      (tall ? '<div class="fm-kort-tall">' + tall + "</div>" : "") +
      (s.lenke ? '<p><a href="' + esc(s.lenke) + '" target="_blank" rel="noopener">Se kampene på fotball.no ↗</a></p>' : "") +
      (harSendt
        ? '<p class="fm-sendt">✓ Dere har invitert ' + esc(s.fornavn) + "</p>"
        : '<button type="button" class="knapp knapp-mork fm-inviter">Inviter til trening</button>' +
          '<div class="fm-inviter-boks" hidden><label class="fm-felt">Melding til ' + esc(s.fornavn) + '<textarea maxlength="600" rows="3">Hei ' + esc(s.fornavn) +
          "! Vi ser at du flytter til " + esc(s.til_sted) + ". Du er hjertelig velkommen til å trene med oss.</textarea></label>" +
          '<p class="fm-liten">Ikke skriv telefonnummer eller e-post. Sier ' + esc(s.fornavn) + " ja og deler e-posten, ser dere hverandres e-post.</p>" +
          '<button type="button" class="knapp knapp-mork fm-send-inv">Send invitasjonen</button><p class="fm-status" role="status"></p></div>') +
      "</div></article>";
  }

  async function sok(ev) {
    if (ev) ev.preventDefault();
    var sted = $("#fm-sok-sted").value.trim(), pos = $("#fm-sok-pos").value, onske = $("#fm-sok-onske").value;
    var q = sb.from("fotball_spillere").select("bruker,fornavn,fodselsaar,posisjon,klubb_naa,divisjon,til_sted,skole,fra_maaned,onsker,om,kamper,aar_fotball,glede,lenke")
      .eq("synlig", true).neq("bruker", bruker.id).order("fra_maaned", { ascending: true, nullsFirst: false }).limit(60);
    if (sted) q = q.ilike("til_sted", "%" + sted.replace(/[%_,()]/g, "") + "%");
    if (pos) q = q.eq("posisjon", pos);
    if (onske) q = q.contains("onsker", [onske]);
    var res = $("#fm-resultat");
    res.innerHTML = '<p class="fm-tom">Leter …</p>';
    var r = await q;
    if (r.error) { res.innerHTML = '<p class="fm-tom fm-feil">' + esc(feil(r.error)) + "</p>"; return; }
    var l = r.data || [];
    $("#fm-treff").textContent = l.length ? l.length + (l.length === 1 ? " spiller" : " spillere") + (sted ? " som flytter til " + sted : "") : "";
    res.innerHTML = l.length ? l.map(spillerKort).join("") :
      '<p class="fm-tom">Ingen synlige spillere ' + (sted ? "som flytter til " + esc(sted) + " " : "") + "ennå. Prøv et annet sted, eller se innom igjen – nye kort kommer hele tiden.</p>";
    $$(".fm-inviter", res).forEach(function (b) {
      b.addEventListener("click", function () { var boks = b.nextElementSibling; boks.hidden = false; b.hidden = true; $("textarea", boks).focus(); });
    });
    $$(".fm-send-inv", res).forEach(function (b) {
      b.addEventListener("click", async function () {
        var art = b.closest(".fm-kort"), id = art.getAttribute("data-id");
        b.disabled = true;
        var r2 = await sb.from("fotball_foresporsler").insert({ spiller: id, melding: $("textarea", art).value.trim() });
        b.disabled = false;
        if (r2.error) return status($(".fm-status", art), feil(r2.error), false);
        sendt[id] = true;
        $(".fm-inviter-boks", art).outerHTML = '<p class="fm-sendt">✓ Invitasjonen er sendt. Svaret kommer under «Invitasjoner dere har sendt».</p>';
        visSendt();
      });
    });
  }

  async function visSendt() {
    var liste = (await hentForesp()).filter(function (f) { return f.rolle === "klubb"; });
    sendt = {};
    var boks = $("#fm-sendt");
    if (!liste.length) { boks.innerHTML = '<p class="fm-tom">Dere har ikke invitert noen ennå.</p>'; return; }
    var r = await sb.from("fotball_foresporsler").select("id,spiller").eq("klubb", bruker.id);
    (r.data || []).forEach(function (x) { sendt[x.spiller] = true; });
    boks.innerHTML = liste.map(function (f) {
      var st = f.status === "ny" ? '<span class="fm-merke">Venter på svar</span>' : f.status === "ja" ? '<span class="fm-merke fm-merke-pa">Sa ja 🎉</span>' : '<span class="fm-merke">Sa nei takk</span>';
      return '<article class="fm-f"><p class="fm-f-hode"><b>' + esc(f.spiller_navn) + "</b> · flytter til " + esc(f.spiller_sted) + " " + st + "</p>" +
        '<p class="fm-f-melding">' + esc(f.melding) + "</p>" +
        (f.svar ? '<p class="fm-f-svar">Svar: «' + esc(f.svar) + "»</p>" : "") +
        (f.spiller_epost ? '<p class="fm-f-epost">E-post: <a href="mailto:' + esc(f.spiller_epost) + '">' + esc(f.spiller_epost) + "</a></p>" : "") + "</article>";
    }).join("");
  }

  // ---------- Vertskap-lista (alle kan se) ----------
  async function visVertskap() {
    var el = document.getElementById("fm-vertskap");
    if (!el) return;
    var r = await sb.rpc("fotball_vertskap_liste");
    var l = (r.data || []);
    el.innerHTML = l.length
      ? '<ul class="fm-vert-liste">' + l.map(function (k) { return "<li><b>" + esc(k.navn) + "</b><span>" + esc(k.sted) + "</span></li>"; }).join("") + "</ul>"
      : '<p class="fm-tom">Ingen klubber er vertskap ennå. <a href="vertskap.html">Bli den første ›</a></p>';
  }

  // ---------- Tale (spillerens «Om meg») ----------
  function settOppTale() {
    var knapp = $(".fm-mik"), felt = $("#fm-om");
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!knapp || !felt) return;
    if (!SR) { knapp.hidden = true; return; }
    var gjk = null;
    knapp.addEventListener("click", function () {
      if (gjk) { gjk.stop(); return; }
      gjk = new SR(); gjk.lang = "nb-NO"; gjk.continuous = true; gjk.interimResults = true;
      var start = felt.value ? felt.value.trim() + " " : "";
      gjk.onresult = function (e) { var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; felt.value = (start + t).slice(0, 600); };
      gjk.onend = function () { gjk = null; knapp.classList.remove("lytter"); knapp.querySelector("span:last-child").textContent = "Snakk inn"; };
      gjk.start(); knapp.classList.add("lytter"); knapp.querySelector("span:last-child").textContent = "Lytter … trykk for å stoppe";
      setTimeout(function () { if (gjk) gjk.stop(); }, 30000);
    });
  }

  // ---------- Start ----------
  settOppInnlogging();
  visVertskap();
  if (SIDE === "spiller") {
    $("#fm-skjema").addEventListener("submit", lagreSpiller);
    $("#fm-slett").addEventListener("click", slettSpiller);
    var g = $("#fm-skjema").elements.glede; g.addEventListener("input", function () { $("#fm-glede-ut").textContent = g.value; });
    settOppTale();
  } else {
    $("#fm-klubb-skjema").addEventListener("submit", lagreKlubb);
    $("#fm-sok").addEventListener("submit", sok);
    $("#fm-endre-klubb").addEventListener("click", function () { vis("registrer"); });
  }
  sb.auth.getSession().then(function (r) { if (!r.data.session) vis("inn"); });
})();
