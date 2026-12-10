/* Liv Laga Fotball – Vertskap og fellesskap.
   Spillere (med kort fra Ny by) legger til behov og finner vertskap. Vertskap (personer, familier, klubber)
   registrerer hva de kan tilby og finner spillere som trenger hjelp. Klubber legger ut hva de trenger.
   Liv Laga er ikke megler eller utleier – vi kobler bare folk sammen. */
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
  var rot = document.getElementById("fs");
  if (!rot || !window.supabase) return;
  var sb = window.supabase.createClient("https://bukohtyltelhyjbcfopm.supabase.co", "sb_publishable_8GkD3rU5CqvxOcE0OE9TAA_3JE1zeov");
  var bruker = null, kort = null, vert = null, klubb = null;

  var TILBUD = { hybel: "Hybel", rom: "Rom", bofellesskap: "Bofellesskap", leilighet: "Leilighet", midlertidig: "Midlertidig bosted", mentor: "Mentor", kontakt: "Lokal kontaktperson" };
  var TYPER = { privatperson: "Privatperson", familie: "Familie", tidligere_spiller: "Tidligere spiller", ildsjel: "Ildsjel", klubbmedlem: "Klubbmedlem", klubb: "Fotballklubb", spiller: "Spiller" };
  var TRENGER = { klubb: "Klubb", bosted: "Bosted", nettverk: "Nettverk", mentor: "Mentor" };
  var NIVAA = { satsing: "Vil satse", aktiv: "Spille jevnlig", mosjon: "Trene når det passer", sosialt: "For moro og fellesskap" };
  var KLUBB = { spillere: "Spillere", trenere: "Trenere", lagledere: "Lagledere", frivillige: "Frivillige" };
  var MND = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mnd(v) { if (!v) return ""; var d = v.split("-"); return MND[+d[1] - 1] + " " + d[0]; }
  function chips(liste, navn) { return (liste || []).map(function (x) { return '<span class="fm-chip">' + esc(navn[x] || x) + "</span>"; }).join(""); }
  function feil(e) {
    var m = (e && (e.message || e.error_description)) || "Noe gikk galt. Prøv igjen.";
    if (/rate limit|security purposes/i.test(m)) return "Vent litt før du ber om en ny kode.";
    if (/expired|invalid/i.test(m)) return "Koden stemmer ikke, eller den er for gammel. Be om en ny kode.";
    return m;
  }
  function status(el, tekst, ok) { if (!el) return; el.textContent = tekst || ""; el.classList.toggle("fm-feil", ok === false); }
  function vis(navn) { $$("[data-fs-del]", rot).forEach(function (d) { d.hidden = d.getAttribute("data-fs-del") !== navn; }); }
  function fane(navn) {
    $$("[data-fane]", rot).forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-fane") === navn ? "true" : "false"); });
    $$("[data-fs-fane]", rot).forEach(function (d) { d.hidden = d.getAttribute("data-fs-fane") !== navn; });
    try { sessionStorage.setItem("livlaga.fs.fane", navn); } catch (e) {}
  }

  // ---------- Innlogging ----------
  $("#fs-send").addEventListener("click", async function () {
    var e = $("#fs-epost").value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return status($("#fs-inn-status"), "Skriv inn e-postadressen din.", false);
    this.disabled = true; status($("#fs-inn-status"), "Sender koden …");
    var r = await sb.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
    this.disabled = false;
    if (r.error) return status($("#fs-inn-status"), feil(r.error), false);
    $(".fs-kode", rot).hidden = false; $("#fs-kode").focus();
    status($("#fs-inn-status"), "Vi har sendt en kode til " + e + ". Skriv den inn her.");
  });
  $("#fs-logg-inn").addEventListener("click", async function () {
    var kode = $("#fs-kode").value.replace(/\s/g, "");
    if (kode.length < 6) return status($("#fs-inn-status"), "Skriv inn koden fra e-posten.", false);
    this.disabled = true; status($("#fs-inn-status"), "Logger inn …");
    var r = await sb.auth.verifyOtp({ email: $("#fs-epost").value.trim(), token: kode, type: "email" });
    this.disabled = false;
    if (r.error) return status($("#fs-inn-status"), feil(r.error), false);
    status($("#fs-inn-status"), "");
    nyInnlogget = true;
  });
  $("#fs-logg-ut").addEventListener("click", function () { sb.auth.signOut(); });
  $$("[data-fane]", rot).forEach(function (b) { b.addEventListener("click", function () { fane(b.getAttribute("data-fane")); }); });

  sb.auth.onAuthStateChange(function (_h, okt) {
    var ny = okt && okt.user ? okt.user : null;
    if ((ny && ny.id) === (bruker && bruker.id)) return;
    bruker = ny;
    $$(".fs-hvem", rot).forEach(function (el) { el.textContent = bruker ? bruker.email : ""; });
    if (!bruker) { vis("inn"); return; }
    lastAlt();
  });

  async function lastAlt() {
    vis("laster");
    var r = await Promise.all([
      sb.from("fotball_spillere").select("bruker,fornavn,fodselsaar,til_sted,skole,fra_maaned,posisjon,divisjon").eq("bruker", bruker.id).maybeSingle(),
      sb.from("fotball_behov").select("*").eq("bruker", bruker.id).maybeSingle(),
      sb.from("fotball_verter").select("*").eq("bruker", bruker.id).maybeSingle(),
      sb.from("fotball_klubber").select("bruker,navn,sted,godkjent").eq("bruker", bruker.id).maybeSingle()
    ]);
    kort = r[0].data || null; vert = r[2].data || null; klubb = r[3].data || null;
    visSpiller(r[1].data || null);
    visVert();
    visKlubb();
    vis("inne");
    var f = null; try { f = sessionStorage.getItem("livlaga.fs.fane"); } catch (e) {}
    fane(f || (vert ? "vert" : klubb && !kort ? "klubb" : "spiller"));
    visKontakter();
    visInnlogget();
  }

  // ---------- Spiller ----------
  function visSpiller(behov) {
    $("#fs-uten-kort").hidden = !!kort;
    $("#fs-med-kort").hidden = !kort;
    if (!kort) return;
    var alder = new Date().getFullYear() - kort.fodselsaar;
    $("#fs-kort-linje").innerHTML = "<b>" + esc(kort.fornavn) + ", " + alder + "</b> · flytter til <b>" + esc(kort.til_sted) + "</b>" +
      (kort.fra_maaned ? " fra " + esc(mnd(kort.fra_maaned)) : "") + (kort.skole ? " · " + esc(kort.skole) : "") +
      (kort.posisjon ? " · " + esc(kort.posisjon) : "") + (kort.divisjon ? " (" + esc(kort.divisjon) + ")" : "");
    var f = $("#fs-behov");
    var b = behov || {};
    $$("input[name=trenger]", f).forEach(function (c) { c.checked = (b.trenger || []).indexOf(c.value) > -1; });
    f.elements.nivaa.value = b.nivaa || "";
    f.elements.bosted.value = b.bosted || "";
    f.elements.synlig_for_verter.checked = !!b.synlig_for_verter;
    if (!$("#fs-vert-sted").value) $("#fs-vert-sted").value = kort.til_sted;
    finnVerter();
  }

  $("#fs-behov").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var f = ev.target, st = $("#fs-behov-status");
    var rad = {
      trenger: $$("input[name=trenger]:checked", f).map(function (c) { return c.value; }),
      nivaa: f.elements.nivaa.value || null,
      bosted: f.elements.bosted.value.trim() || null,
      synlig_for_verter: f.elements.synlig_for_verter.checked
    };
    status(st, "Lagrer …");
    var r = await sb.from("fotball_behov").upsert(rad, { onConflict: "bruker" }).select().single();
    if (r.error) return status(st, feil(r.error), false);
    status(st, rad.synlig_for_verter && rad.trenger.length ? "Lagret ✓ Vertskap der du flytter kan nå ta kontakt." : "Lagret ✓");
  });

  async function finnVerter(ev) {
    if (ev) ev.preventDefault();
    var boks = $("#fs-verter");
    var sted = $("#fs-vert-sted").value.trim(), tilbud = $("#fs-vert-tilbud").value;
    var q = sb.from("fotball_verter").select("bruker,type,navn,sted,omrade,tilbud,om").eq("godkjent", true).eq("aktiv", true).neq("bruker", bruker.id).limit(60);
    if (sted) q = q.ilike("sted", "%" + sted.replace(/[%_,()]/g, "") + "%");
    if (tilbud) q = q.contains("tilbud", [tilbud]);
    boks.innerHTML = '<p class="fm-tom">Leter …</p>';
    var r = await q;
    if (r.error) { boks.innerHTML = '<p class="fm-tom fm-feil">' + esc(feil(r.error)) + "</p>"; return; }
    var l = r.data || [];
    boks.innerHTML = l.length ? l.map(function (v) {
      return '<article class="fs-person" data-til="' + esc(v.bruker) + '" data-retning="spiller_til_vert">' +
        '<div class="fs-person-topp"><span class="fs-type">' + esc(TYPER[v.type] || v.type) + "</span><h4>" + esc(v.navn) + "</h4>" +
        '<p class="fs-sted">📍 ' + esc(v.sted) + (v.omrade ? ", " + esc(v.omrade) : "") + "</p></div>" +
        '<p class="fm-chips">' + chips(v.tilbud, TILBUD) + "</p>" +
        (v.om ? '<p class="fs-om">' + esc(v.om) + "</p>" : "") +
        kontaktSkjema("Hei! Jeg flytter til " + (kort ? kort.til_sted : v.sted) + " og så at du er vertskap i Liv Laga.", true) + "</article>";
    }).join("") : '<p class="fm-tom">Ingen godkjente vertskap ' + (sted ? "i " + esc(sted) + " " : "") + "ennå. Kryss av for at verter kan se hva du trenger, så kan de som kommer til, finne deg.</p>";
    kobleKontakt(boks);
  }
  $("#fs-finn-vert").addEventListener("submit", finnVerter);

  function kontaktSkjema(start, medTema) {
    return '<button type="button" class="knapp knapp-mork fs-ta-kontakt">Ta kontakt</button>' +
      '<div class="fs-kontakt-boks" hidden>' +
      (medTema ? '<fieldset class="fm-onsker"><legend>Det gjelder</legend>' +
        Object.keys(TRENGER).map(function (k) { return '<label class="fm-sjekk"><input type="checkbox" value="' + k + '"> ' + TRENGER[k] + "</label>"; }).join("") + "</fieldset>" : "") +
      '<label class="fm-felt">Melding<textarea maxlength="600" rows="3">' + esc(start) + "</textarea></label>" +
      '<p class="fm-liten">Ikke skriv telefonnummer eller e-post. Sier mottakeren ja og deler e-posten, ser dere hverandres e-post.</p>' +
      '<button type="button" class="knapp knapp-mork fs-send-kontakt">Send</button><p class="fm-status" role="status"></p></div>';
  }

  function kobleKontakt(boks) {
    $$(".fs-ta-kontakt", boks).forEach(function (b) {
      b.addEventListener("click", function () { var k = b.nextElementSibling; k.hidden = false; b.hidden = true; $("textarea", k).focus(); });
    });
    $$(".fs-send-kontakt", boks).forEach(function (b) {
      b.addEventListener("click", async function () {
        var art = b.closest("[data-til]");
        b.disabled = true;
        var r = await sb.from("fotball_kontakter").insert({
          til: art.getAttribute("data-til"), retning: art.getAttribute("data-retning"),
          gjelder: $$("fieldset input:checked", art).map(function (c) { return c.value; }),
          melding: $("textarea", art).value.trim()
        });
        b.disabled = false;
        if (r.error) return status($(".fm-status", art), feil(r.error), false);
        $(".fs-kontakt-boks", art).outerHTML = '<p class="fm-sendt">✓ Sendt. Svaret kommer under «Forespørsler».</p>';
        visKontakter();
      });
    });
  }

  // ---------- Vertskap ----------
  function visVert() {
    var f = $("#fs-vert-skjema");
    if (vert) {
      f.elements.type.value = vert.type; f.elements.navn.value = vert.navn; f.elements.sted.value = vert.sted;
      f.elements.omrade.value = vert.omrade || ""; f.elements.om.value = vert.om || ""; f.elements.aktiv.checked = vert.aktiv;
      f.elements.vilkar.checked = true;
      $$("input[name=tilbud]", f).forEach(function (c) { c.checked = vert.tilbud.indexOf(c.value) > -1; });
      $("#fs-vert-tittel").textContent = "Ditt vertskap";
      $("button[type=submit]", f).innerHTML = "Lagre endringene";
    }
    $("#fs-vert-venter").hidden = !vert || vert.godkjent;
    $("#fs-vert-godkjent").hidden = !vert || !vert.godkjent || !vert.aktiv;
    if (vert && vert.godkjent) {
      if (!$("#fs-spiller-sted").value) $("#fs-spiller-sted").value = vert.sted;
      finnSpillere();
    }
  }

  $("#fs-vert-skjema").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var f = ev.target, st = $("#fs-vert-status");
    if (!f.elements.vilkar.checked) return status(st, "Kryss av for at du er 18 år eller eldre og har lest vilkårene.", false);
    var rad = {
      type: f.elements.type.value, navn: f.elements.navn.value.trim(), sted: f.elements.sted.value.trim(),
      omrade: f.elements.omrade.value.trim() || null, om: f.elements.om.value.trim() || null, aktiv: f.elements.aktiv.checked,
      tilbud: $$("input[name=tilbud]:checked", f).map(function (c) { return c.value; })
    };
    if (!rad.navn || !rad.sted) return status(st, "Fyll inn navn og sted.", false);
    if (!rad.tilbud.length) return status(st, "Velg minst én ting du kan tilby.", false);
    status(st, "Lagrer …");
    var r = vert
      ? await sb.from("fotball_verter").update(rad).eq("bruker", bruker.id).select().single()
      : await sb.from("fotball_verter").insert(rad).select().single();
    if (r.error) return status(st, feil(r.error), false);
    var varGodkjent = vert && vert.godkjent;
    vert = r.data;
    status(st, vert.godkjent ? "Lagret ✓" : varGodkjent ? "Lagret. Fordi navn, sted eller type ble endret, må Liv Laga godkjenne på nytt." : "Takk! Liv Laga ser over det du har sendt.");
    visVert();
  });

  async function finnSpillere(ev) {
    if (ev) ev.preventDefault();
    var boks = $("#fs-spillere");
    boks.innerHTML = '<p class="fm-tom">Leter …</p>';
    var r = await sb.rpc("fotball_spillere_for_verter", { finn_sted: $("#fs-spiller-sted").value.trim() || null });
    if (r.error) { boks.innerHTML = '<p class="fm-tom fm-feil">' + esc(feil(r.error)) + "</p>"; return; }
    var l = r.data || [];
    boks.innerHTML = l.length ? l.map(function (s) {
      return '<article class="fs-person" data-til="' + esc(s.bruker) + '" data-retning="vert_til_spiller">' +
        '<div class="fs-person-topp"><span class="fs-type">' + esc(s.posisjon || "Spiller") + "</span><h4>" + esc(s.fornavn) + ", " + esc(s.alder) + "</h4>" +
        '<p class="fs-sted">📍 Flytter til ' + esc(s.til_sted) + (s.fra_maaned ? " fra " + esc(mnd(s.fra_maaned)) : "") + "</p></div>" +
        (s.skole ? "<p>🎓 " + esc(s.skole) + "</p>" : "") +
        '<p class="fm-chips">' + chips(s.trenger, TRENGER) + (s.nivaa ? '<span class="fm-chip fs-chip-lys">' + esc(NIVAA[s.nivaa]) + "</span>" : "") + "</p>" +
        (s.divisjon ? "<p>⚽ " + esc(s.divisjon) + "</p>" : "") +
        (s.bosted ? '<p class="fs-om">' + esc(s.bosted) + "</p>" : "") +
        kontaktSkjema("Hei " + s.fornavn + "! Jeg er vertskap i Liv Laga i " + (vert ? vert.sted : s.til_sted) + ". Velkommen hit – jeg kan gjerne hjelpe deg i gang.", false) + "</article>";
    }).join("") : '<p class="fm-tom">Ingen spillere som trenger hjelp her akkurat nå. Se innom igjen – nye kommer hele tiden.</p>';
    kobleKontakt(boks);
  }
  $("#fs-finn-spiller").addEventListener("submit", finnSpillere);

  // ---------- Klubb ----------
  async function visKlubb() {
    $("#fs-uten-klubb").hidden = !!klubb;
    $("#fs-med-klubb").hidden = !klubb;
    if (!klubb) return;
    $("#fs-klubbnavn").textContent = klubb.navn;
    $("#fs-klubb-godkjent").textContent = klubb.godkjent ? "Det dere legger ut her, vises på oppslagstavla under." : "Klubben venter på godkjenning. Det dere legger ut, vises på oppslagstavla når Liv Laga har godkjent klubben.";
    var r = await sb.from("fotball_klubbehov").select("id,hva,tekst").eq("klubb", bruker.id);
    var f = $("#fs-klubbehov");
    (r.data || []).forEach(function (b) {
      var c = $('input[name=hva][value="' + b.hva + '"]', f); if (c) c.checked = true;
      f.elements["tekst-" + b.hva].value = b.tekst || "";
    });
  }

  $("#fs-klubbehov").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var f = ev.target, st = $("#fs-klubb-status");
    status(st, "Lagrer …");
    var valgt = $$("input[name=hva]:checked", f).map(function (c) { return c.value; });
    var ikke = Object.keys(KLUBB).filter(function (k) { return valgt.indexOf(k) < 0; });
    if (ikke.length) {
      var d = await sb.from("fotball_klubbehov").delete().eq("klubb", bruker.id).in("hva", ikke);
      if (d.error) return status(st, feil(d.error), false);
    }
    for (var i = 0; i < valgt.length; i++) {
      var rad = { hva: valgt[i], tekst: f.elements["tekst-" + valgt[i]].value.trim() || null };
      var r = await sb.from("fotball_klubbehov").upsert(rad, { onConflict: "klubb,hva" });
      if (r.error) return status(st, feil(r.error), false);
    }
    status(st, "Lagret ✓");
    await visTavle();
  });

  // ---------- Forespørsler ----------
  async function visKontakter() {
    var boks = $("#fs-kontakter");
    var r = await sb.rpc("fotball_mine_kontakter");
    var l = r.data || [];
    if (!l.length) { boks.innerHTML = '<p class="fm-tom">Ingen forespørsler ennå.</p>'; return; }
    boks.innerHTML = l.map(function (k) {
      var hvem = "<b>" + esc(k.navn) + "</b> · " + esc(TYPER[k.type] || k.type) + " · " + esc(k.sted);
      var tema = k.gjelder && k.gjelder.length ? '<p class="fm-chips">' + chips(k.gjelder, TRENGER) + "</p>" : "";
      var dato = '<span class="fm-dato">' + new Date(k.opprettet).toLocaleDateString("nb-NO") + "</span>";
      var epost = k.epost ? '<p class="fm-f-epost">E-post: <a href="mailto:' + esc(k.epost) + '">' + esc(k.epost) + "</a></p>" : "";
      if (k.sendt) {
        var st = k.status === "ny" ? '<span class="fm-merke">Venter på svar</span>' : k.status === "ja" ? '<span class="fm-merke fm-merke-pa">Sa ja 🎉</span>' : '<span class="fm-merke">Sa nei takk</span>';
        return '<article class="fm-f"><p class="fm-f-hode">Til ' + hvem + " " + st + " " + dato + "</p>" + tema +
          '<p class="fm-f-melding">' + esc(k.melding) + "</p>" + (k.svar ? '<p class="fm-f-svar">Svar: «' + esc(k.svar) + "»</p>" : "") + epost + "</article>";
      }
      if (k.status === "ny") {
        return '<article class="fm-f" data-id="' + k.id + '"><p class="fm-f-hode">Fra ' + hvem + " " + dato + "</p>" + tema +
          '<p class="fm-f-melding">' + esc(k.melding) + "</p>" +
          '<label class="fm-felt">Svar (valgfritt)<textarea maxlength="600" rows="2"></textarea></label>' +
          '<label class="fm-sjekk"><input type="checkbox" checked> Del e-posten min, så kan vi snakke videre direkte</label>' +
          '<div class="fm-knapper"><button type="button" class="knapp knapp-mork" data-svar="ja">Ja, gjerne</button><button type="button" class="knapp fm-knapp-lys" data-svar="nei">Nei takk</button></div>' +
          '<p class="fm-status" role="status"></p></article>';
      }
      return '<article class="fm-f fm-f-besvart"><p class="fm-f-hode">Fra ' + hvem + " " + dato + "</p>" + tema +
        '<p class="fm-f-melding">' + esc(k.melding) + "</p>" +
        '<p class="fm-f-svar">✓ ' + (k.status === "ja" ? "Du sa ja" : "Du sa nei takk") + (k.svar ? ": «" + esc(k.svar) + "»" : "") + "</p>" + epost + "</article>";
    }).join("");
    $$("[data-svar]", boks).forEach(function (b) {
      b.addEventListener("click", async function () {
        var art = b.closest(".fm-f");
        b.disabled = true;
        var r2 = await sb.rpc("fotball_kontakt_svar", { kontakt: +art.getAttribute("data-id"), ja: b.getAttribute("data-svar") === "ja", hilsen: $("textarea", art).value, del_epost: $("input", art).checked });
        b.disabled = false;
        if (r2.error) return status($(".fm-status", art), feil(r2.error), false);
        visKontakter();
      });
    });
  }

  // ---------- Offentlig: oppslagstavla og steder ----------
  async function visTavle() {
    var el = $("#fs-tavle");
    var r = await sb.rpc("fotball_klubber_trenger");
    var l = r.data || [];
    if (!l.length) { el.innerHTML = '<p class="fm-tom">Ingen klubber har lagt ut noe ennå. Er dere en klubb? Logg inn over og velg «Vi er en klubb».</p>'; return; }
    var per = {};
    l.forEach(function (b) { var n = b.klubb + "|" + b.sted; (per[n] = per[n] || []).push(b); });
    el.innerHTML = '<div class="fs-tavle">' + Object.keys(per).map(function (n) {
      var d = n.split("|");
      return '<article class="fs-lapp"><h4>' + esc(d[0]) + "</h4><p class=\"fs-sted\">📍 " + esc(d[1]) + "</p>" +
        per[n].map(function (b) { return '<p><span class="fm-chip">' + esc(KLUBB[b.hva]) + "</span> " + esc(b.tekst || "") + "</p>"; }).join("") + "</article>";
    }).join("") + "</div>";
  }

  async function visSteder() {
    var el = $("#fs-steder");
    var r = await sb.rpc("fotball_vertskap_steder");
    var l = r.data || [];
    el.innerHTML = l.length
      ? '<ul class="fm-vert-liste">' + l.map(function (s) {
          return "<li><b>" + esc(s.sted) + "</b><span>" + s.verter + (s.verter == 1 ? " vertskap" : " vertskap") +
            (s.bosted ? " · " + s.bosted + " med bosted" : "") + (s.nettverk ? " · " + s.nettverk + " mentor/kontakt" : "") + "</span></li>";
        }).join("") + "</ul>"
      : '<p class="fm-tom">Ingen vertskap ennå. Bli den første – logg inn over og velg «Jeg vil være vertskap».</p>';
  }

  visTavle();
  visSteder();
  sb.auth.getSession().then(function (r) { if (!r.data.session) vis("inn"); });
})();
