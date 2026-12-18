/* Liv Laga Fotball – plattformen: innlogging, Hjem, profil, spillere, meldinger, grupper.
   Samme innlogging og database (Supabase) som Liv Laga-appen. 14.12.2026 */
(function () {
  "use strict";
  var URL_SB = "https://bukohtyltelhyjbcfopm.supabase.co";
  var NOKKEL = "sb_publishable_8GkD3rU5CqvxOcE0OE9TAA_3JE1zeov";
  var TOKEN = "sb-bukohtyltelhyjbcfopm-auth-token";
  var BILDER = URL_SB + "/storage/v1/object/public/fotball-bilder/";
  var D = window.LL_DATA || { klubber: [], kommuner: [], p: [] };
  var ROLLER = { spiller: "Spiller", trener: "Trener", leder: "Leder", frivillig: "Frivillig", supporter: "Supporter", klubb: "Klubb" };
  var PROFIL_KOL = "bruker,navn,rolle,idrett,posisjon,klubb,klubb_id,kommune,om,trener,favorittlag,reise,stat,video,bilde,kart,opprettet,signert_klubb,signert_klubb_id,signert_dato";
  var UTKAST = "livlaga.kortutkast";
  var GRUPPER = { "ny-klubb": "På jakt etter ny klubb?", studier: "Fotball og studier", "ny-by": "Flytte til ny by", bolig: "Spillerkollektiv og bolig", reiser: "Fotballreiser til England og Europa", marked: "Liv Laga Marked – kjøp og salg" };
  var IK = {
    hjem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
    spillere: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.8 3.4-6 6.5-6s5.7 2.2 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14c2.8 0 4.8 1.8 5.5 5"/></svg>',
    klubber: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.5l8 2.6v6.2c0 5.3-3.4 8.9-8 10.2-4.6-1.3-8-4.9-8-10.2V5.1z"/></svg>',
    grupper: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="7" r="3"/><circle cx="5" cy="10" r="2.3"/><circle cx="19" cy="10" r="2.3"/><path d="M6.5 20c.5-3.5 2.7-5.5 5.5-5.5s5 2 5.5 5.5M1.5 18c.3-2.3 1.6-3.7 3.5-3.7M22.5 18c-.3-2.3-1.6-3.7-3.5-3.7"/></svg>',
    meldinger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1H9l-5 4v-4H4a1 1 0 01-1-1V6a1 1 0 011-1z"/></svg>',
    meg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4.1-7 8-7s7 2.6 8 7"/></svg>',
    varsler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg>',
    sok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a2 2 0 002 2h1l4 4V5L6 9H5a2 2 0 00-2 2z"/><path d="M15 8a5 5 0 010 8M18 5a9 9 0 010 14"/></svg>',
    innst: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="13" rx="2"/><path d="M10 9l5 2.5-5 2.5z" fill="currentColor"/><path d="M8 21h8"/></svg>',
    om: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    ut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 16l4-4-4-4M14 12H3"/></svg>'
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function param(n) { try { return new URLSearchParams(location.search).get(n); } catch (e) { return null; } }
  function harToken() { try { return !!localStorage.getItem(TOKEN); } catch (e) { return false; } }
  function initialer(n) { return String(n || "?").trim().split(/\s+/).filter(Boolean).map(function (d) { return d[0]; }).slice(0, 2).join("").toUpperCase() || "?"; }
  function bildeUrl(p) { return p && p.bilde ? BILDER + p.bilde : ""; }
  function ava(p, liten) {
    var u = bildeUrl(p);
    return '<span class="pf-ava' + (liten ? " liten" : "") + '"' + (u ? ' style="background-image:url(\'' + esc(u) + '\')"' : "") + ">" + (u ? "" : esc(initialer(p && p.navn))) + "</span>";
  }
  function klubbNavn(p) { return p.klubb || ""; }
  function underlinje(p) { return [ROLLER[p.rolle] || "", p.posisjon, klubbNavn(p), p.kommune, erTF(p) && p.stat && p.stat.klar ? "Klar for nye utfordringer" : ""].filter(Boolean).join(" · "); }
  // Trenere, ledere og frivillige lager sitt eget kort med år i fotballen, roller og om de er klare for nye utfordringer (18.12.2026)
  var TF_ROLLER = ["Hovedtrener", "Assistenttrener", "Keepertrener", "Fysisk trener", "Lagleder", "Materialforvalter", "Dommer", "Styremedlem", "Kampvert", "Sjåfør", "Kiosk og arrangement", "Mentor"];
  function erTF(p) { return !!p && ["trener", "leder", "frivillig"].indexOf(p.rolle) >= 0; }
  function tfRoller(p) { var r = (p.stat && p.stat.roller) || []; return Array.isArray(r) ? r.filter(function (x) { return TF_ROLLER.indexOf(x) >= 0; }) : []; }
  function feilTekst(e) {
    var m = (e && (e.message || e.error_description)) || "Noe gikk galt. Prøv igjen.";
    if (/rate limit|security purposes/i.test(m)) return "Vent litt før du ber om en ny kode.";
    if (/expired|invalid|otp/i.test(m)) return "Koden stemmer ikke, eller den er for gammel. Be om en ny kode.";
    if (/Failed to fetch|NetworkError/i.test(m)) return "Fikk ikke kontakt. Sjekk nettet og prøv igjen.";
    if (/relation .* does not exist|schema cache/i.test(m)) return "Denne delen åpner snart. Prøv igjen litt senere.";
    return m;
  }
  function status(el, tekst, feil) { if (!el) return; el.textContent = tekst || ""; el.classList.toggle("feil", !!feil); }
  function tid(t) {
    var d = new Date(t), n = new Date();
    if (d.toDateString() === n.toDateString()) return d.toLocaleTimeString("no-NO", { hour: "2-digit", minute: "2-digit" });
    return d.toLocaleDateString("no-NO", { day: "numeric", month: "short" });
  }
  function ytId(u) { var m = String(u || "").match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{6,20})/); return m ? m[1] : ""; }

  // ---------- Supabase lastes bare når det trengs ----------
  var sbLover = null;
  function sb() {
    if (sbLover) return sbLover;
    sbLover = new Promise(function (ok, nei) {
      function lag() { ok(window.supabase.createClient(URL_SB, NOKKEL)); }
      if (window.supabase && window.supabase.createClient) return lag();
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = lag; s.onerror = function () { nei(new Error("Failed to fetch")); };
      document.head.appendChild(s);
    });
    return sbLover;
  }
  var meg = null, minProfil = null;
  async function hentMeg() {
    var k = await sb();
    var r = await k.auth.getSession();
    meg = r.data && r.data.session ? r.data.session.user : null;
    document.documentElement.classList.toggle("inne", !!meg);
    if (meg) {
      var p = await k.from("fotball_profiler").select("*").eq("bruker", meg.id).maybeSingle();
      minProfil = p.data || null;
    }
    pyntMeny();
    return meg;
  }

  // ---------- Menyen ----------
  function pyntMeny() {
    $$(".logo").forEach(function (a) { a.setAttribute("href", meg ? "hjem.html" : "index.html"); });
    $$(".mg-avatar").forEach(function (el) {
      var u = bildeUrl(minProfil);
      el.style.backgroundImage = u ? "url('" + u + "')" : "";
      el.textContent = u ? "" : initialer(minProfil ? minProfil.navn : meg && meg.email);
    });
    $$("[data-min-profil]").forEach(function (a) { a.setAttribute("href", minProfil ? "profil.html" : "hjem.html"); });
  }
  async function telUleste() {
    if (!meg) return;
    try {
      var k = await sb();
      var r = await k.from("fotball_meldinger").select("id", { count: "exact", head: true }).eq("til", meg.id).eq("lest", false);
      var n = r.count || 0;
      $$("[data-ulest]").forEach(function (el) { el.textContent = n > 9 ? "9+" : String(n); el.hidden = !n; });
    } catch (e) {}
  }
  document.addEventListener("click", async function (e) {
    var ut = e.target.closest("[data-logg-ut]");
    if (!ut) return;
    e.preventDefault();
    try { var k = await sb(); await k.auth.signOut(); } catch (x) {}
    try { localStorage.removeItem(TOKEN); } catch (x) {}
    location.href = "index.html";
  });

  // ---------- Innlogging ----------
  var G_IKON = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  var NESTE = "livlagafotball.neste";
  function hjemAdr() { return (/livlagafotball\.no$/.test(location.hostname) ? "https://livlagafotball.no" : location.origin) + "/hjem.html"; }
  function huskNeste() {
    var n = param("neste");
    try { if (n && /^[a-z0-9-]+\.html([?#][\w=&#%.-]*)?$/i.test(n)) localStorage.setItem(NESTE, n); else localStorage.removeItem(NESTE); } catch (e) {}
  }
  function loggInnHTML(tittel, under) {
    return '<div class="pf-inn pf-boks">' +
      '<h1>' + esc(tittel || "Logg inn") + '</h1>' +
      (under ? '<p class="under">' + esc(under) + '</p>' : '') +
      '<button class="pf-knapp lys pf-google" type="button" id="pf-google">' + G_IKON + 'Logg inn med Google</button>' +
      '<div class="pf-eller"><span>eller</span></div>' +
      '<label class="pf-felt">E-post<input id="pf-epost" type="email" autocomplete="email" inputmode="email" placeholder="navn@eksempel.no"></label>' +
      '<button class="pf-knapp" type="button" id="pf-send">Logg inn med e-post</button>' +
      '<div id="pf-kodedel" hidden>' +
      '<label class="pf-felt">Koden fra e-posten<input id="pf-kode" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label>' +
      '<button class="pf-knapp svart" type="button" id="pf-inn" style="margin-top:10px">Logg inn</button></div>' +
      '<p class="pf-status" id="pf-innstatus" role="status"></p>' +
      '<div class="pf-tre"><div><b>1</b>Lag spillerkortet</div><div><b>2</b>Finn spillere og klubber</div><div><b>3</b>Bli med i grupper</div></div>' +
      "</div>";
  }
  function kobleInnlogging(ferdig) {
    var st = $("#pf-innstatus");
    $("#pf-google").addEventListener("click", async function () {
      this.disabled = true; status(st, "Åpner Google …"); huskNeste();
      try {
        var k = await sb();
        var r = await k.auth.signInWithOAuth({ provider: "google", options: { redirectTo: hjemAdr() } });
        if (r.error) throw r.error;
      } catch (x) { status(st, feilTekst(x), true); this.disabled = false; }
    });
    $("#pf-send").addEventListener("click", async function () {
      var e = $("#pf-epost").value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return status(st, "Skriv inn e-postadressen din.", true);
      this.disabled = true; status(st, "Sender koden …"); huskNeste();
      try {
        var k = await sb();
        var r = await k.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true, emailRedirectTo: hjemAdr() } });
        if (r.error) throw r.error;
        $("#pf-kodedel").hidden = false; $("#pf-kode").focus();
        this.style.display = "none";
        status(st, "");
      } catch (x) { status(st, feilTekst(x), true); }
      this.disabled = false;
    });
    $("#pf-epost").addEventListener("keydown", function (ev) { if (ev.key === "Enter") $("#pf-send").click(); });
    $("#pf-kode").addEventListener("keydown", function (ev) { if (ev.key === "Enter") $("#pf-inn").click(); });
    $("#pf-inn").addEventListener("click", async function () {
      var kode = $("#pf-kode").value.replace(/\s/g, "");
      if (kode.length < 6) return status(st, "Skriv inn koden fra e-posten.", true);
      this.disabled = true; status(st, "Logger inn …");
      try {
        var k = await sb();
        var r = await k.auth.verifyOtp({ email: $("#pf-epost").value.trim(), token: kode, type: "email" });
        if (r.error) throw r.error;
        try { localStorage.removeItem(NESTE); } catch (e) {}
        await hentMeg();
        ferdig();
      } catch (x) { status(st, feilTekst(x), true); this.disabled = false; }
    });
  }
  // Lenken i e-posten (?th=…) – ett trykk, så e-postprogrammer ikke bruker den opp. Samme typer som Liv Laga.
  function lenkeInn(rot) {
    var th = param("th"); if (!th) return false;
    var t = param("t") || "email";
    rot.innerHTML = '<div class="pf-wrap"><div class="pf-inn pf-boks"><h1>Velkommen til Liv Laga Fotball</h1>' +
      '<p class="under">Trykk på knappen for å logge inn.</p><button class="pf-knapp" type="button" id="pf-lenke">Logg inn</button>' +
      '<p class="pf-status" id="pf-innstatus" role="status"></p></div></div>';
    var st = $("#pf-innstatus");
    $("#pf-lenke").addEventListener("click", async function () {
      this.disabled = true; status(st, "Logger inn …");
      var k = await sb(), typer = [t, "email", "signup", "magiclink"].filter(function (v, i, a) { return a.indexOf(v) === i; }), feil = null;
      for (var i = 0; i < typer.length; i++) {
        var r = await k.auth.verifyOtp({ token_hash: th, type: typer[i] });
        if (!r.error) { feil = null; break; } feil = r.error;
      }
      if (feil) { status(st, "Lenken er brukt eller utløpt. Logg inn på nytt.", true); this.hidden = true;
        var a = document.createElement("a"); a.className = "pf-knapp"; a.href = "hjem.html"; a.textContent = "Logg inn på nytt"; st.after(a); return; }
      await hentMeg(); gaaVidere();
    });
    return true;
  }
  function gaaVidere() {
    var n = null; try { n = localStorage.getItem(NESTE); localStorage.removeItem(NESTE); } catch (e) {}
    location.replace(n && /^[a-z0-9-]+\.html([?#][\w=&#%.-]*)?$/i.test(n) ? (minProfil ? n : "hjem.html?neste=" + encodeURIComponent(n)) : "hjem.html");
  }
  function kreverInnlogging(rot, tittel, under) {
    rot.innerHTML = '<div class="pf-wrap">' + loggInnHTML(tittel, under) + "</div>";
    kobleInnlogging(function () {
      var n = param("neste"), ok = n && /^[a-z0-9-]+\.html([?#][\w=&#%.-]*)?$/i.test(n);
      if (!minProfil) { location.href = "hjem.html" + (ok ? "?neste=" + encodeURIComponent(n) : ""); return; }
      if (ok) location.href = n; else location.reload();
    });
  }

  // ---------- Spillerkortet ----------
  function kortHTML(p) {
    var u = bildeUrl(p), navn = String(p.navn || "").trim().split(/\s+/);
    var etter = navn.length > 1 ? navn.pop() : "", fornavn = navn.join(" ");
    var s = p.stat || {};
    function t(v) { return v === undefined || v === null || v === "" ? "–" : esc(v); }
    return '<div class="pf-gull"><div class="lk-kort"><div class="lk-side lk-front">' +
      '<div class="lk-monster" aria-hidden="true"></div>' +
      (u ? '<img class="lk-foto" src="' + esc(u) + '" alt="' + esc(p.navn) + '" width="600" height="800">' : '<div class="lk-foto pf-ini" aria-hidden="true">' + esc(initialer(p.navn)) + "</div>") +
      '<img class="lk-logo" src="assets/merke.svg?v=20261215" alt="" width="54" height="54">' +
      (p.signert_klubb ? '<span class="lk-kontrakt lk-signert">✍️ SIGNERT · ' + esc(p.signert_klubb) + "</span>" : (erTF(p) && s.klar ? '<span class="lk-kontrakt lk-signert lk-klar">KLAR FOR NYE UTFORDRINGER</span>' : "")) +
      '<div class="lk-navnefelt"><span class="lk-skjold" aria-hidden="true">' + esc(initialer(p.klubb || "LL")) + '</span>' +
      '<div class="lk-navn"><span class="lk-fornavn">' + esc(fornavn) + '</span><span class="lk-etternavn">' + esc(etter) + '</span><span class="lk-klubb">' + esc(p.klubb || ROLLER[p.rolle] || "") + "</span></div></div>" +
      (erTF(p)
        ? '<div class="lk-tall"><div class="lk-t1"><b>ÅR</b><span>' + t(s.aar) + '</span></div><div class="lk-t2"><b>ROLLER</b><span>' + (tfRoller(p).length || "–") + '</span></div>' +
          '<div class="lk-t3"><b>KLUBBER</b><span>' + ((p.reise || []).length || "–") + '</span></div><div class="lk-t4"><b>KLAR</b><span>' + (s.klar ? "✓" : "–") + "</span></div></div>" +
          '<div class="lk-pos"><span>' + esc(tfRoller(p)[0] || ROLLER[p.rolle] || "") + "</span></div>"
        : '<div class="lk-tall"><div class="lk-t1"><b>KAMPER</b><span>' + t(s.kamper) + '</span></div><div class="lk-t2"><b>MÅL</b><span>' + t(s.mal) + '</span></div>' +
          '<div class="lk-t3"><b>ÅR</b><span>' + t(s.aar) + '</span></div><div class="lk-t4"><b>GLEDE</b><span>' + (s.glede ? esc(s.glede) + "<small>/10</small>" : "–") + "</span></div></div>" +
          '<div class="lk-pos"><span>' + esc(p.posisjon || ROLLER[p.rolle] || "") + "</span></div>") +
      '<span class="lk-glans" aria-hidden="true"></span></div></div></div>';
  }
  function personHTML(p) {
    return '<a class="pf-person" href="profil.html?id=' + esc(p.bruker) + '">' + ava(p) + "<b>" + esc(p.navn) + "</b><small>" + esc(underlinje(p)) + "</small></a>";
  }


  // ---------- Spillerkortet på Spillerprofiler: fritt å fylle ut, innlogging når man legger inn bilde ----------
  function kortUtkast() {
    var ny = $(".lk-ny"); if (!ny) return;
    function v(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
    function lagre() {
      var gml = lesUtkast() || {};
      var u = { navn: [v("fornavn"), v("etternavn")].filter(Boolean).join(" "), klubb: v("klubb"), posisjon: v("posisjon"), kamper: v("kamper"), aar: v("aar"), glede: v("glede"), stall: gml.stall || null, klubb_id: gml.klubb_id || null };
      try { localStorage.setItem(UTKAST, JSON.stringify(u)); } catch (e) {}
    }
    var knapp = $(".lk-bilde-knapp", ny);
    if (knapp) {
      knapp.insertAdjacentHTML("afterend", '<p class="lk-inn-tekst">Logg inn for å legge inn bilde og lagre kortet. Det du har skrevet, blir med. Liv Laga godkjenner bilde og opplysninger før kortet vises for andre.</p>');
      knapp.addEventListener("click", function (e) {
        if (document.documentElement.classList.contains("inne") && minProfil) { e.preventDefault(); lagre(); location.href = "profil.html#endre"; return; }
        e.preventDefault(); lagre();
        location.href = "hjem.html?neste=" + encodeURIComponent("profil.html?ny=1");
      }, true);
    }
  }
  function lesUtkast() { try { return JSON.parse(localStorage.getItem(UTKAST) || "null"); } catch (e) { return null; } }

  // ---------- Lag profil (første gang) ----------
  function kommuneListe() { return '<datalist id="pf-kommuner">' + D.kommuner.map(function (k) { return '<option value="' + esc(k[0]) + '">'; }).join("") + "</datalist>"; }
  function klubbListe() { return '<datalist id="pf-klubber">' + D.klubber.map(function (k) { return '<option value="' + esc(k[1]) + '">'; }).join("") + "</datalist>"; }
  function rolleValg(v) { return Object.keys(ROLLER).map(function (k) { return '<option value="' + k + '"' + (k === v ? " selected" : "") + ">" + ROLLER[k] + "</option>"; }).join(""); }
  function klubbId(navn) { var n = String(navn || "").trim().toLowerCase(); var k = D.klubber.filter(function (x) { return x[1].toLowerCase() === n; })[0]; return k ? k[0] : null; }

  function nyProfilHTML() {
    return '<div class="pf-inn pf-boks" style="max-width:560px">' +
      "<h1>Lag spillerkortet ditt</h1><p class=\"under\">Det tar ett minutt. Resten kan du fylle ut senere. Liv Laga godkjenner bilde og opplysninger før kortet ditt vises for andre.</p>" +
      '<div class="pf-endre">' +
      '<label class="pf-felt">Navn<input id="ny-navn" autocomplete="name" maxlength="60"></label>' +
      '<div class="pf-rad"><label class="pf-felt">Jeg er<select id="ny-rolle">' + rolleValg("spiller") + "</select></label>" +
      '<label class="pf-felt">Posisjon <small>(valgfritt)</small><input id="ny-pos" maxlength="40" placeholder="Midtbane"></label></div>' +
      '<div class="pf-rad"><label class="pf-felt">Klubb <small>(nå eller sist)</small><input id="ny-klubb" list="pf-klubber" maxlength="60"></label>' +
      '<label class="pf-felt">Kommune<input id="ny-kommune" list="pf-kommuner" maxlength="60"></label></div>' +
      '<label class="pf-felt">Fødselsår<input id="ny-fodt" inputmode="numeric" maxlength="4" placeholder="1990"></label>' +
      '<label class="pf-sjekk"><input type="checkbox" id="ny-18"> Jeg er 18 år eller eldre</label>' +
      '<div class="pf-medvalg"><label class="pf-sjekk"><input type="checkbox" id="ny-medlem"> <span><b>Bli medlem i Liv Laga – gratis</b><small>Du får et digitalt medlemskort med eget medlemsnummer på Min side.</small></span></label>' +
      '<label class="pf-sjekk pf-medvalg-under"><input type="checkbox" id="ny-nyhetsbrev" disabled> <span>Send meg nyhetsbrev på e-post<small>Du kan melde deg av når du vil.</small></span></label></div>' +
      '<button class="pf-knapp" type="button" id="ny-lag">Lag spillerkortet</button><p class="pf-status" id="ny-status" role="status"></p>' +
      "</div>" + kommuneListe() + klubbListe() + "</div>";
  }
  function kobleNyProfil(ferdig) {
    var st = $("#ny-status"), ut = lesUtkast();
    if (ut) { if (ut.navn) $("#ny-navn").value = ut.navn; if (ut.klubb) $("#ny-klubb").value = ut.klubb; if (ut.posisjon) $("#ny-pos").value = ut.posisjon; }
    $("#ny-medlem").addEventListener("change", function () { var n = $("#ny-nyhetsbrev"); n.disabled = !this.checked; if (!this.checked) n.checked = false; });
    $("#ny-lag").addEventListener("click", async function () {
      var navn = $("#ny-navn").value.trim(), fodt = parseInt($("#ny-fodt").value, 10);
      if (navn.length < 2) return status(st, "Skriv navnet ditt.", true);
      if (!fodt || fodt < 1920) return status(st, "Skriv fødselsåret ditt.", true);
      if (!$("#ny-18").checked || fodt > new Date().getFullYear() - 18) return status(st, "Du må være 18 år for å lage en profil i Liv Laga.", true);
      this.disabled = true; status(st, "Lager spillerkortet …");
      try {
        var k = await sb(), klubb = $("#ny-klubb").value.trim();
        var r = await k.from("fotball_profiler").insert({
          navn: navn, rolle: $("#ny-rolle").value, posisjon: $("#ny-pos").value.trim() || null,
          klubb: klubb || null, klubb_id: klubbId(klubb) || (ut && ut.klubb_id) || null, kommune: $("#ny-kommune").value.trim() || null, fodt: fodt,
          stat: (function () { var o = {}; if (ut) ["kamper", "aar", "glede"].forEach(function (x) { if (ut[x]) o[x] = String(ut[x]).slice(0, 7); }); return o; })()
        }).select().single();
        if (r.error) throw r.error;
        minProfil = r.data;
        if ($("#ny-medlem").checked) { try { await k.from("fotball_medlem").insert({ bruker: meg.id, nyhetsbrev: $("#ny-nyhetsbrev").checked }); } catch (e) {} }
        if (ut && ut.stall && ut.stall.k) { try { await k.from("fotball_stall_krav").insert({ klubb_id: ut.stall.k, navn: ut.stall.navn, nr: ut.stall.nr || null }); } catch (e) {} }
        try { localStorage.removeItem(UTKAST); } catch (e) {}
        await synkGrupper();
        ferdig();
      } catch (x) { status(st, feilTekst(x), true); this.disabled = false; }
    });
  }

  // ---------- Grupper (medlemskap) ----------
  function lokaleGrupper() { try { return JSON.parse(localStorage.getItem("livlaga.grupper") || "[]"); } catch (e) { return []; } }
  async function synkGrupper() {
    var l = lokaleGrupper().filter(function (g) { return GRUPPER[g]; });
    if (!meg || !l.length) return;
    try {
      var k = await sb();
      await k.from("fotball_gruppemedlem").upsert(l.map(function (g) { return { gruppe: g }; }), { onConflict: "gruppe,bruker", ignoreDuplicates: true });
      localStorage.removeItem("livlaga.grupper");
    } catch (e) {}
  }
  async function mineGrupper() {
    if (!meg) return [];
    var k = await sb();
    var r = await k.from("fotball_gruppemedlem").select("gruppe").eq("bruker", meg.id);
    return (r.data || []).map(function (x) { return x.gruppe; });
  }
  async function siden_grupper() {
    var knapper = $$("[data-grp]");
    if (!knapper.length) return;
    var med = [], tall = {};
    function vis() {
      knapper.forEach(function (b) {
        var ja = med.indexOf(b.dataset.grp) > -1;
        b.setAttribute("aria-pressed", ja ? "true" : "false");
        b.textContent = ja ? "✓ Du er med" : "Bli med";
        var f = b.closest(".gr-flis"); if (f) f.classList.toggle("er-med", ja);
      });
      $$("[data-grtall]").forEach(function (el) { var n = tall[el.dataset.grtall] || 0; el.textContent = n ? n + (n === 1 ? " medlem" : " medlemmer") : ""; });
    }
    async function lastTall() {
      try { var k = await sb(); var r = await k.rpc("fotball_gruppe_tall"); tall = {}; (r.data || []).forEach(function (x) { tall[x.gruppe] = +x.antall; }); } catch (e) {}
    }
    if (meg) { await synkGrupper(); try { med = await mineGrupper(); } catch (e) {} }
    vis();
    await lastTall(); vis();
    document.addEventListener("click", async function (e) {
      var b = e.target.closest("[data-grp]"); if (!b) return;
      var g = b.dataset.grp;
      if (!meg) { location.href = "hjem.html?neste=" + encodeURIComponent("grupper.html#" + g); return; }
      if (!minProfil) { location.href = "hjem.html"; return; }
      b.disabled = true;
      try {
        var k = await sb(), ja = med.indexOf(g) > -1, r;
        if (ja) { r = await k.from("fotball_gruppemedlem").delete().eq("gruppe", g).eq("bruker", meg.id); if (r.error) throw r.error; med.splice(med.indexOf(g), 1); tall[g] = Math.max(0, (tall[g] || 1) - 1); }
        else { r = await k.from("fotball_gruppemedlem").insert({ gruppe: g }); if (r.error) throw r.error; med.push(g); tall[g] = (tall[g] || 0) + 1; }
      } catch (x) {}
      b.disabled = false; vis();
    });
  }

  // ---------- Hjem ----------
  // ---------- Medlemskap (gratis, 18.12.2026) ----------
  function medlemNr(n) { return "LL " + String(n).padStart(6, "0"); }
  function medlemDato(t) { try { return new Date(t).toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
  function medlemskortHTML(p, m) {
    return '<div class="pf-mkort" role="img" aria-label="Medlemskort for ' + esc(p.navn) + ", medlemsnummer " + esc(medlemNr(m.nr)) + '">' +
      '<div class="pf-mkort-topp"><img src="assets/merke.svg" alt=""><span>LIV LAGA<b>FOTBALL</b></span><em>MEDLEM</em></div>' +
      '<div class="pf-mkort-navn">' + esc(p.navn) + "</div>" +
      '<div class="pf-mkort-bunn"><div><small>Medlemsnummer</small><b>' + esc(medlemNr(m.nr)) + "</b></div><div><small>Medlem siden</small><b>" + esc(medlemDato(m.siden)) + "</b></div></div></div>";
  }
  function medlemBoksHTML(p, m) {
    if (!m) return '<div class="pf-boks pf-medlem" id="medlem"><h2>Bli medlem i Liv Laga</h2>' +
      '<p style="margin:0 0 10px">Medlemskapet er gratis. Du får et digitalt medlemskort med eget medlemsnummer, og kan få nyhetsbrev på e-post hvis du vil.</p>' +
      '<label class="pf-sjekk"><input type="checkbox" id="md-nyhetsbrev"> Send meg nyhetsbrev på e-post</label>' +
      '<div class="pf-handling"><button class="pf-knapp" type="button" id="md-bli">Bli medlem – gratis</button></div><p class="pf-status" id="md-status" role="status"></p></div>';
    return '<div class="pf-boks pf-medlem" id="medlem"><h2>Medlemskortet ditt</h2>' + medlemskortHTML(p, m) +
      '<label class="pf-sjekk" style="margin-top:12px"><input type="checkbox" id="md-nyhetsbrev"' + (m.nyhetsbrev ? " checked" : "") + "> Send meg nyhetsbrev på e-post</label>" +
      '<p class="pf-tom" style="margin:6px 0 0">Vi lagrer medlemsnummeret, datoen du ble medlem og om du vil ha nyhetsbrev. Du kan avslutte når du vil.</p>' +
      '<div class="pf-handling"><button class="pf-knapp lys liten" type="button" id="md-avslutt">Avslutt medlemskapet</button></div><p class="pf-status" id="md-status" role="status"></p></div>';
  }
  async function visMedlem(rot, p) {
    var plass = $("#hj-medlem", rot); if (!plass) return;
    var k = await sb(), m = null;
    try { var r = await k.from("fotball_medlem").select("nr,siden,nyhetsbrev").eq("bruker", meg.id).maybeSingle(); m = r.data || null; } catch (e) {}
    plass.innerHTML = medlemBoksHTML(p, m);
    var st = $("#md-status", plass);
    var bli = $("#md-bli", plass);
    if (bli) bli.addEventListener("click", async function () {
      bli.disabled = true; status(st, "Melder deg inn …");
      var r = await k.from("fotball_medlem").insert({ bruker: meg.id, nyhetsbrev: $("#md-nyhetsbrev", plass).checked }).select().single();
      if (r.error) { bli.disabled = false; return status(st, "Det gikk ikke. Prøv igjen.", true); }
      visMedlem(rot, p);
    });
    var nb = $("#md-nyhetsbrev", plass);
    if (m && nb) nb.addEventListener("change", async function () {
      var r = await k.from("fotball_medlem").update({ nyhetsbrev: nb.checked }).eq("bruker", meg.id);
      status(st, r.error ? "Det gikk ikke. Prøv igjen." : nb.checked ? "Du får nyhetsbrev på e-post." : "Du får ikke nyhetsbrev lenger.", !!r.error);
    });
    var av = $("#md-avslutt", plass);
    if (av) av.addEventListener("click", async function () {
      if (!av.dataset.sikker) { av.dataset.sikker = "1"; av.textContent = "Trykk igjen for å avslutte"; return; }
      var r = await k.from("fotball_medlem").delete().eq("bruker", meg.id);
      if (r.error) return status(st, "Det gikk ikke. Prøv igjen.", true);
      visMedlem(rot, p);
    });
  }

  async function siden_hjem(rot) {
    if (!meg) {
      kreverInnlogging(rot, "Logg inn", null);
      return;
    }
    if (!minProfil) {
      rot.innerHTML = '<div class="pf-wrap">' + nyProfilHTML() + "</div>";
      kobleNyProfil(function () { var n = param("neste"); location.href = n && /^[a-z0-9-]+\.html([?#][\w=&#%.-]*)?$/i.test(n) ? n : "profil.html?ny=1"; });
      return;
    }
    var p = minProfil, fornavn = String(p.navn).split(" ")[0];
    rot.innerHTML = '<div class="pf-wrap pf-hjem">' +
      '<aside class="pf-venstre"><div class="pf-boks pf-meg"><a href="profil.html" aria-label="Min profil">' + kortHTML(p) + "</a>" +
      '<nav class="pf-snarvei" aria-label="Snarveier">' +
      '<a href="profil.html">' + IK.meg + "Min profil</a>" +
      '<a href="spillere.html">' + IK.spillere + "Spillere</a>" +
      '<a href="arkiv.html">' + IK.klubber + "Klubber</a>" +
      '<a href="grupper.html">' + IK.grupper + "Grupper</a>" +
      '<a href="meldinger.html">' + IK.meldinger + 'Meldinger<span class="mg-tall" data-ulest hidden></span></a>' +
      '<a href="#varsler">' + IK.varsler + 'Varsler<span class="mg-tall" data-varsel hidden></span></a>' +
      '<a href="klubben-soker.html">' + IK.sok + "Klubben søker</a>" +
      '<a href="fotball-tv.html">' + IK.tv + "Akademi-TV</a>" +
      '<a href="profil.html#endre">' + IK.innst + "Innstillinger</a>" +
      '<a href="om-oss.html">' + IK.om + "Om Liv Laga</a>" +
      '<a href="#" data-logg-ut>' + IK.ut + "Logg ut</a></nav></div></aside>" +
      "<div>" +
      '<h1 class="pf-hei">Hei, ' + esc(fornavn) + "!</h1>" +
      (p.godkjent ? "" : '<div class="pf-venter">⏳ <b>Venter på godkjenning.</b> Liv Laga sjekker bilde og opplysninger. Så snart profilen er godkjent, kan andre se den.</div>') +
      ferdigHTML(p) +
      '<div id="hj-medlem"></div>' +
      '<div id="hj-tvforslag" hidden></div>' +
      '<div class="pf-tiles" style="margin:12px 0 16px">' +
      '<a class="pf-tile" href="spillere.html">' + IK.spillere + "<b>Finn spillere</b><small>Se hvem som er i Liv Laga</small></a>" +
      '<a class="pf-tile" href="arkiv.html">' + IK.klubber + "<b>Finn klubben din</b><small>410 lag over hele landet</small></a>" +
      '<a class="pf-tile" href="grupper.html">' + IK.grupper + "<b>Grupper</b><small>Finn folk som deg</small></a></div>" +
      '<div class="pf-boks" id="varsler"><h2>Varsler</h2><div class="pf-varsler" id="hj-varsler"><p class="pf-tom">Henter …</p></div></div>' +
      '<div class="pf-boks" id="visninger"><h2>Hvem har sett kortet ditt</h2><div id="hj-visninger"><p class="pf-tom">Henter …</p></div></div>' +
      '<div class="pf-boks"><h2>Finn en klubb</h2><form class="pf-sok" id="hj-klubbsok" role="search"><input list="pf-klubber" id="hj-klubb" placeholder="Skriv navnet på klubben" aria-label="Klubb"><button class="pf-knapp" type="submit">Søk</button></form>' + klubbListe() + "</div>" +
      '<div class="pf-boks"><h2>Nye i Liv Laga <a href="spillere.html">Se alle</a></h2><div class="pf-folk" id="hj-nye"><p class="pf-tom">Henter …</p></div></div>' +
      '<div class="pf-boks"><h2>Du følger <a href="spillere.html">Finn flere</a></h2><div class="pf-folk" id="hj-folger"><p class="pf-tom">Henter …</p></div></div>' +
      "</div>" +
      "<aside>" +
      '<div class="pf-boks"><h2>Klubben søker <a href="klubben-soker.html">Alle</a></h2><div class="pf-sokliste smal" id="hj-sok"><p class="pf-tom">Henter …</p></div></div>' +
      '<div class="pf-boks"><h2>Klubbene du følger <a href="arkiv.html">Finn flere</a></h2><div id="hj-klubber"></div></div>' +
      '<div class="pf-boks"><h2>Meldinger <a href="meldinger.html">Alle</a></h2><div class="pf-samtaler" id="hj-msg"><p class="pf-tom">Henter …</p></div></div>' +
      '<div class="pf-boks"><h2>Dine grupper <a href="grupper.html">Alle</a></h2><div class="pf-grp" id="hj-grp"></div></div>' +
      "</aside></div>";
    tvForslagVarsel($("#hj-tvforslag"));
    visMedlem(rot, p);
    $("#hj-klubbsok").addEventListener("submit", function (e) {
      e.preventDefault();
      var id = klubbId($("#hj-klubb").value);
      location.href = id ? "arkiv-" + id + ".html" : "arkiv.html";
    });
    var k = await sb();
    hjemNytt(k);
    if (location.hash === "#varsler" || location.hash === "#visninger") setTimeout(function () { var el = $(location.hash); if (el) el.scrollIntoView({ block: "start" }); }, 300);
    // Nye
    k.from("fotball_profiler").select("bruker,navn,rolle,posisjon,klubb,kommune,bilde").neq("bruker", meg.id).order("opprettet", { ascending: false }).limit(8).then(function (r) {
      var l = r.data || [];
      $("#hj-nye").innerHTML = l.length ? l.map(personHTML).join("") : '<p class="pf-tom">Du er blant de første! Del Liv Laga med lagkameratene dine.</p>';
    });
    // Følger
    k.from("fotball_folger").select("folges").eq("folger", meg.id).limit(30).then(async function (r) {
      var ids = (r.data || []).map(function (x) { return x.folges; });
      if (!ids.length) { $("#hj-folger").innerHTML = '<p class="pf-tom">Du følger ingen ennå. Finn spillere og trykk «Følg».</p>'; return; }
      var q = await k.from("fotball_profiler").select("bruker,navn,rolle,posisjon,klubb,kommune,bilde").in("bruker", ids);
      $("#hj-folger").innerHTML = (q.data || []).map(personHTML).join("") || '<p class="pf-tom">Du følger ingen ennå.</p>';
    });
    // Meldinger
    samtaler(3).then(function (l) {
      $("#hj-msg").innerHTML = l.length ? l.map(samtaleHTML).join("") : '<p class="pf-tom">Ingen meldinger ennå.</p>';
    }).catch(function () { $("#hj-msg").innerHTML = '<p class="pf-tom">Ingen meldinger ennå.</p>'; });
    // Grupper
    mineGrupper().then(function (g) {
      $("#hj-grp").innerHTML = g.length ? g.map(function (x) { return '<a href="grupper.html#' + x + '">' + esc(GRUPPER[x]) + "</a>"; }).join("") : '<p class="pf-tom">Du er ikke med i noen grupper ennå. <a href="grupper.html">Se gruppene</a></p>';
    }).catch(function () {});
  }

  // ---------- Trener- og frivilligkortet ----------
  function tfBoksHTML(p, egen) {
    var s = p.stat || {}, r = tfRoller(p), kId = p.klubb_id || klubbId(p.klubb);
    return '<div class="pf-boks pf-tf"><h2>' + esc(p.rolle === "frivillig" ? "Frivillig" : p.rolle === "leder" ? "Leder" : "Trener") + '</h2>' +
      (s.klar ? '<p class="pf-tf-klar">✓ Klar for nye utfordringer</p>' : "") +
      '<dl class="pf-tf-liste"><div><dt>År i fotballen</dt><dd>' + esc(s.aar || "–") + "</dd></div>" +
      "<div><dt>Klubb nå</dt><dd>" + (p.klubb ? (kId ? '<a href="arkiv-' + esc(kId) + '.html">' + esc(p.klubb) + "</a>" : esc(p.klubb)) : "–") + "</dd></div>" +
      (p.trener ? "<div><dt>Utdanning</dt><dd>" + esc(p.trener) + "</dd></div>" : "") + "</dl>" +
      (r.length ? '<h3 class="pf-tf-h">Roller</h3><div class="pf-chips">' + r.map(function (x) { return '<span class="pf-chip">' + esc(x) + "</span>"; }).join("") + "</div>" : (egen ? '<p class="pf-tom">Velg rollene dine under «Endre profil».</p>' : "")) +
      (s.onsker ? '<h3 class="pf-tf-h">Det jeg ser etter</h3><p style="margin:0;white-space:pre-wrap">' + esc(s.onsker) + "</p>" : "") +
      (egen && s.klar ? '<div class="pf-tf-epost"><h3 class="pf-tf-h">Send e-post til en klubb</h3><p class="pf-tom">Velg klubben. E-posten åpnes i ditt eget e-postprogram, med en lenke til kortet ditt.</p>' +
        '<label class="pf-felt">Klubb<input id="tf-klubb" list="tf-klubbliste" placeholder="Skriv klubbnavn" autocomplete="off"></label>' +
        '<datalist id="tf-klubbliste">' + D.klubber.filter(function (x) { return x[5]; }).map(function (x) { return '<option value="' + esc(x[1]) + '">'; }).join("") + "</datalist>" +
        '<div class="pf-handling"><button class="pf-knapp" type="button" id="tf-send">✉️ Skriv e-post</button></div><p class="pf-status" id="tf-status" role="status"></p></div>' : "") +
      "</div>";
  }
  function kobleTfEpost(rot, p) {
    var b = $("#tf-send", rot); if (!b) return;
    b.addEventListener("click", function () {
      var n = $("#tf-klubb", rot).value.trim().toLowerCase();
      var k = D.klubber.filter(function (x) { return x[1].toLowerCase() === n && x[5]; })[0];
      if (!k) { status($("#tf-status", rot), "Velg en klubb fra lista.", true); return; }
      var s = p.stat || {}, r = tfRoller(p);
      var tekst = "Hei " + k[1] + "!\n\nJeg heter " + p.navn + " og er klar for nye utfordringer som " + (r.length ? r.join(", ").toLowerCase() : (ROLLER[p.rolle] || "").toLowerCase()) + "." +
        (s.aar ? "\nJeg har vært i fotballen i " + s.aar + " år." : "") + (p.klubb ? "\nKlubb nå: " + p.klubb + "." : "") + (p.trener ? "\nUtdanning: " + p.trener + "." : "") +
        (s.onsker ? "\n\n" + s.onsker : "") + "\n\nHer er kortet mitt i Liv Laga Fotball:\nhttps://livlagafotball.no/profil.html?id=" + p.bruker + "\n\nVennlig hilsen\n" + p.navn;
      location.href = "mailto:" + k[5] + "?subject=" + encodeURIComponent((ROLLER[p.rolle] || "Trener") + " – klar for nye utfordringer") + "&body=" + encodeURIComponent(tekst);
      status($("#tf-status", rot), "E-posten er åpnet i e-postprogrammet ditt.");
    });
  }

  // ---------- Profil ----------
  async function siden_profil(rot) {
    var id = param("id");
    if (!id && !meg) { kreverInnlogging(rot, "Logg inn", null); return; }
    if (!id && !minProfil) { location.href = "hjem.html"; return; }
    var egen = !!meg && (!id || id === meg.id), k = await sb(), p;
    var inn = "hjem.html?neste=" + encodeURIComponent("profil.html?id=" + id);
    if (egen) p = minProfil;
    else {
      var r = await k.from("fotball_profiler").select(PROFIL_KOL).eq("bruker", id).maybeSingle();
      p = r.data;
      if (!p) { rot.innerHTML = '<div class="pf-wrap"><div class="pf-boks"><h2>Fant ikke profilen</h2><p class="pf-tom">Den kan være skjult eller slettet.</p></div></div>'; return; }
    }
    document.title = p.navn + " – Liv Laga Fotball";
    var ant = await Promise.all([
      k.from("fotball_folger").select("folger", { count: "exact", head: true }).eq("folges", p.bruker),
      k.from("fotball_folger").select("folges", { count: "exact", head: true }).eq("folger", p.bruker),
      egen || !meg ? Promise.resolve({ data: null }) : k.from("fotball_folger").select("folges").eq("folger", meg.id).eq("folges", p.bruker).maybeSingle()
    ]);
    var folgere = ant[0].count || 0, folger = ant[1].count || 0, jegFolger = !!ant[2].data;
    var staller = [];
    try { var st = await k.rpc("fotball_stall_for", { b: p.bruker }); staller = st.data || []; } catch (e) {}
    var knavn = {}; D.klubber.forEach(function (x) { knavn[x[0]] = x[1]; });
    var kId = p.klubb_id || klubbId(p.klubb);
    var s = p.stat || {}, reise = p.reise || [], fav = p.favorittlag || [], vid = p.video || [];
    rot.innerHTML =
      '<div class="pf-omslag" aria-hidden="true"></div>' +
      '<div class="pf-wrap">' +
      '<div class="pf-hode">' + kortHTML(p) +
      '<div class="pf-navn"><h1>' + esc(p.navn) + "</h1>" +
      '<p class="rolle">' + esc([ROLLER[p.rolle], p.posisjon].filter(Boolean).join(" · ")) +
      (p.klubb ? " · " + (kId ? '<a href="arkiv-' + esc(kId) + '.html">' + esc(p.klubb) + "</a>" : esc(p.klubb)) : "") + (p.kommune ? " · " + esc(p.kommune) : "") + "</p>" +
      "</div></div>" +
      (egen && !p.godkjent ? '<div class="pf-venter">⏳ <b>Venter på godkjenning.</b> Liv Laga sjekker bilde og opplysninger. Så snart profilen er godkjent, kan andre se den.</div>' : "") +
      '<div class="pf-boks" style="margin-top:16px"><div class="pf-tall"><span><b id="pf-folgere">' + folgere + "</b> følgere</span><span><b>" + folger + "</b> følger</span>" + (p.trener ? '<span class="pf-merke">' + esc(p.trener) + "</span>" : "") +
      (p.signert_klubb ? '<span class="pf-merke pf-signert">✍️ Signert: ' + esc(p.signert_klubb) + (p.signert_dato ? " · " + esc(new Date(p.signert_dato).toLocaleDateString("no-NO", { day: "numeric", month: "short", year: "numeric" })) : "") + "</span>" : "") +
      staller.map(function (x) { return '<a class="pf-merke" href="arkiv-' + esc(x.klubb_id) + '.html#stall">✓ Stall 2026: ' + esc(knavn[x.klubb_id] || x.klubb_id) + (x.nr ? " · nr. " + esc(x.nr) : "") + "</a>"; }).join("") + "</div>" +
      '<div class="pf-handling">' + (egen
        ? '<button class="pf-knapp" type="button" id="pf-endreknapp">Endre profil</button>' + delHTML() + '<a class="pf-knapp lys" href="hjem.html">Til Hjem</a>'
        : '<button class="pf-knapp' + (jegFolger ? " lys" : "") + '" type="button" id="pf-folg" aria-pressed="' + jegFolger + '">' + (jegFolger ? "✓ Følger" : "Følg") + "</button>" +
          '<a class="pf-knapp svart" href="' + (meg ? "meldinger.html?med=" + esc(p.bruker) : inn) + '">Send melding</a>' + delHTML() + (!meg ? "" :
          '<span class="pf-mer"><button class="pf-knapp lys liten" type="button" id="pf-merknapp" aria-expanded="false" aria-label="Mer">•••</button>' +
          '<span class="pf-mer-meny" id="pf-mermeny" hidden><button type="button" data-meld="' + esc(p.bruker) + '">⚑ Meld fra</button><button type="button" class="rod" id="pf-blokker">🚫 Blokker</button></span></span>')) +
      '</div><p class="pf-status" id="pf-hstatus" role="status"></p></div>' +
      (egen ? ferdigHTML(p) : "") +
      '<div id="pf-innhold" class="pf-under"><div>' +
      (p.om ? '<div class="pf-boks"><h2>Om meg</h2><p style="margin:0;white-space:pre-wrap">' + esc(p.om) + "</p></div>" : "") +
      '<div class="pf-boks"><h2>Fotballreisen</h2>' + (reise.length ? '<ol class="pf-reise">' + reise.map(function (r) {
        var id2 = klubbId(r.klubb);
        return "<li><b>" + (id2 ? '<a href="arkiv-' + esc(id2) + '.html">' + esc(r.klubb) + "</a>" : esc(r.klubb || "")) + "</b><span>" + esc([r.fra, r.til].filter(Boolean).join("–")) + "</span>" + (r.tekst ? "<p>" + esc(r.tekst) + "</p>" : "") + "</li>";
      }).join("") + "</ol>" : '<p class="pf-tom">' + (egen ? "Legg til klubbene du har spilt i – trykk «Endre profil»." : "Ingen klubber lagt inn ennå.") + "</p>") + "</div>" +
      (vid.length ? '<div class="pf-boks"><h2>Video</h2><div class="pf-video">' + vid.map(function (v) {
        var y = ytId(v); return y ? '<button type="button" data-yt="' + esc(y) + '" style="background-image:url(https://i.ytimg.com/vi/' + esc(y) + '/hqdefault.jpg)" aria-label="Spill av video"></button>' : "";
      }).join("") + "</div></div>" : "") +
      '<div class="pf-boks" id="pf-tv" hidden></div>' +
      "</div><div>" +
      (erTF(p) ? tfBoksHTML(p, egen) :
      '<div class="pf-boks"><h2>Statistikk</h2><div class="pf-statgrid"><div><b>' + esc(s.kamper || "–") + "</b><small>KAMPER</small></div><div><b>" + esc(s.mal || "–") + "</b><small>MÅL</small></div><div><b>" + esc(s.assist || "–") + "</b><small>ASSIST</small></div><div><b>" + esc(s.aar || "–") + "</b><small>ÅR</small></div></div></div>") +
      (fav.length ? '<div class="pf-boks"><h2>Favorittlag</h2><div class="pf-chips">' + fav.map(function (f) { return '<span class="pf-chip">' + esc(f) + "</span>"; }).join("") + "</div></div>" : "") +
      (egen ? '<div class="pf-boks"><h2>Synlighet</h2><p class="pf-tom">' + (p.synlig ? "Andre medlemmer kan se profilen din." : "Profilen din er skjult.") + (p.kart ? " Du vises på kartet i " + esc(p.kommune || "kommunen din") + "." : " Du vises ikke på kartet.") + "</p></div>" : "") +
      "</div></div>" +
      '<div id="pf-endre" hidden></div></div>';

    kobleDel(p);
    if (egen) kobleTfEpost(rot, p);
    profilVideoer(rot, p, egen);
    if (!egen && meg) k.rpc("fotball_sett_profil", { p: p.bruker }).then(function () {}, function () {});
    $$("[data-yt]", rot).forEach(function (b) {
      b.addEventListener("click", function () {
        var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.yt + "?autoplay=1";
        f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true; f.title = "Video";
        b.replaceWith(f);
      });
    });
    var hst = $("#pf-hstatus");
    if (egen) {
      $("#pf-endreknapp").addEventListener("click", function () { visEndre(rot, p); });
      if (param("ny") || location.hash === "#endre") visEndre(rot, p);
      return;
    }
    $("#pf-folg").addEventListener("click", async function () {
      if (!meg) { location.href = inn; return; }
      var b = this; b.disabled = true;
      try {
        var r = jegFolger ? await k.from("fotball_folger").delete().eq("folger", meg.id).eq("folges", p.bruker) : await k.from("fotball_folger").insert({ folges: p.bruker });
        if (r.error) throw r.error;
        jegFolger = !jegFolger; folgere += jegFolger ? 1 : -1;
        b.textContent = jegFolger ? "✓ Følger" : "Følg"; b.classList.toggle("lys", jegFolger); b.setAttribute("aria-pressed", jegFolger);
        $("#pf-folgere").textContent = folgere;
      } catch (x) { status(hst, minProfil ? feilTekst(x) : "Lag spillerkortet ditt først.", true); }
      b.disabled = false;
    });
    if (!meg) return;
    $("#pf-merknapp").addEventListener("click", function () { var m = $("#pf-mermeny"); m.hidden = !m.hidden; this.setAttribute("aria-expanded", !m.hidden); });
    var blokkTrykk = 0;
    $("#pf-blokker").addEventListener("click", async function () {
      if (!blokkTrykk++) { this.textContent = "Trykk igjen for å blokkere"; return; }
      try {
        var r = await k.from("fotball_blokk").insert({ blokkert: p.bruker }); if (r.error && !/duplicate/i.test(r.error.message)) throw r.error;
        await k.from("fotball_folger").delete().eq("folger", meg.id).eq("folges", p.bruker);
        location.href = "hjem.html";
      } catch (x) { status(hst, feilTekst(x), true); }
    });
  }

  function visEndre(rot, p) {
    var boks = $("#pf-endre", rot), s = p.stat || {}, fav = (p.favorittlag || []).concat(["", ""]), vid = (p.video || []).concat(["", "", "", ""]);
    $("#pf-innhold", rot).hidden = true; boks.hidden = false;
    function reiseRad(r) {
      r = r || {};
      return '<div class="pf-reiserad"><label class="pf-felt">Klubb<input data-r="klubb" list="pf-klubber" maxlength="60" value="' + esc(r.klubb) + '"></label>' +
        '<label class="pf-felt">Fra<input data-r="fra" maxlength="9" inputmode="numeric" value="' + esc(r.fra) + '"></label>' +
        '<label class="pf-felt">Til<input data-r="til" maxlength="9" value="' + esc(r.til) + '"></label>' +
        '<button type="button" data-fjern aria-label="Fjern">Fjern</button>' +
        '<label class="pf-felt">Kort om tiden der <small>(valgfritt)</small><input data-r="tekst" maxlength="160" value="' + esc(r.tekst) + '"></label></div>';
    }
    boks.innerHTML = '<div class="pf-boks"><h2>Endre profil</h2><div class="pf-endre">' +
      '<fieldset><legend>Bildet ditt</legend><div class="pf-bildevalg">' + ava(p) +
      '<label class="pf-knapp lys"><input type="file" accept="image/*" id="e-bilde" hidden>📷 ' + (p.bilde ? "Bytt bilde" : "Legg inn bilde") + "</label></div>" +
      '<small style="color:#666">Bildet lagres trygt hos Liv Laga og vises på spillerkortet ditt. Bruk et bilde av deg selv.</small></fieldset>' +
      "<fieldset><legend>Om deg</legend>" +
      '<label class="pf-felt">Navn<input id="e-navn" maxlength="60" value="' + esc(p.navn) + '"></label>' +
      '<div class="pf-rad"><label class="pf-felt">Jeg er<select id="e-rolle">' + rolleValg(p.rolle) + '</select></label><label class="pf-felt">Posisjon<input id="e-pos" maxlength="40" value="' + esc(p.posisjon) + '"></label></div>' +
      '<div class="pf-rad"><label class="pf-felt">Klubb nå<input id="e-klubb" list="pf-klubber" maxlength="60" value="' + esc(param("klubb") || p.klubb) + '"></label><label class="pf-felt">Kommune<input id="e-kommune" list="pf-kommuner" maxlength="60" value="' + esc(p.kommune) + '"></label></div>' +
      '<div class="pf-rad"><label class="pf-felt">Jeg har signert for <small>(valgfritt)</small><input id="e-signert" list="pf-klubber" maxlength="60" value="' + esc(p.signert_klubb) + '"></label>' +
      '<label class="pf-felt">Dato<input id="e-signertdato" type="date" value="' + esc(p.signert_dato) + '"></label></div>' +
      '<div class="pf-rad"><label class="pf-felt">Trenerutdanning <small>(f.eks. B-trener)</small><input id="e-trener" maxlength="40" value="' + esc(p.trener) + '"></label><label class="pf-felt">Fødselsår<input id="e-fodt" inputmode="numeric" maxlength="4" value="' + esc(p.fodt) + '"></label></div>' +
      '<label class="pf-felt">Om meg<textarea id="e-om" rows="4" maxlength="600">' + esc(p.om) + "</textarea></label>" +
      '<div class="pf-rad"><label class="pf-felt">Favorittlag 1<input id="e-fav1" maxlength="40" value="' + esc(fav[0]) + '"></label><label class="pf-felt">Favorittlag 2<input id="e-fav2" maxlength="40" value="' + esc(fav[1]) + '"></label></div></fieldset>' +
      '<fieldset><legend>Fotballreisen</legend><div id="e-reise">' + ((p.reise || []).length ? p.reise.map(reiseRad).join("") : reiseRad()) + '</div><button class="pf-knapp lys liten" type="button" id="e-nyreise">＋ Legg til klubb</button></fieldset>' +
      '<fieldset id="e-tf"><legend>Trener- og frivilligkortet</legend>' +
      '<div class="pf-rad"><label class="pf-felt">År i fotballen<input id="e-tf-aar" inputmode="numeric" maxlength="2" value="' + esc(s.aar) + '"></label></div>' +
      '<p class="pf-tom" style="margin:4px 0 6px">Rollene dine <small>(velg alle som passer)</small></p><div class="pf-tf-valg">' +
      TF_ROLLER.map(function (x) { return '<label class="pf-sjekk"><input type="checkbox" class="e-tf-rolle" value="' + esc(x) + '"' + (tfRoller(p).indexOf(x) >= 0 ? " checked" : "") + "> " + esc(x) + "</label>"; }).join("") + "</div>" +
      '<label class="pf-sjekk pf-tf-klarvalg"><input type="checkbox" id="e-tf-klar"' + (s.klar ? " checked" : "") + "> <b>Klar for nye utfordringer</b> – klubber kan se det, og du kan sende e-post til klubber fra profilen din</label>" +
      '<label class="pf-felt">Det jeg ser etter <small>(valgfritt)</small><textarea id="e-tf-onsker" rows="3" maxlength="300">' + esc(s.onsker) + "</textarea></label></fieldset>" +
      '<fieldset id="e-stat"><legend>Statistikk</legend><div class="pf-rad3">' +
      '<label class="pf-felt">Kamper<input id="e-kamper" maxlength="7" value="' + esc(s.kamper) + '"></label><label class="pf-felt">Mål<input id="e-mal" maxlength="7" value="' + esc(s.mal) + '"></label>' +
      '<label class="pf-felt">Assist<input id="e-assist" maxlength="7" value="' + esc(s.assist) + '"></label><label class="pf-felt">År i fotballen<input id="e-aar" maxlength="4" value="' + esc(s.aar) + '"></label></div>' +
      '<label class="pf-felt" style="max-width:220px">Fotballglede (1–10)<input id="e-glede" type="number" min="1" max="10" value="' + esc(s.glede) + '"></label></fieldset>' +
      '<fieldset><legend>Video <small style="font-weight:500">(lenker til YouTube)</small></legend>' + [0, 1, 2, 3].map(function (i) { return '<input class="e-video" style="font:inherit;border:1px solid #d9d0c4;border-radius:12px;padding:.7rem .8rem" placeholder="https://www.youtube.com/watch?v=…" value="' + esc(vid[i]) + '">'; }).join("") + "</fieldset>" +
      '<fieldset><legend>Synlighet</legend><label class="pf-sjekk"><input type="checkbox" id="e-synlig"' + (p.synlig ? " checked" : "") + "> Andre medlemmer kan se profilen min</label>" +
      '<label class="pf-sjekk"><input type="checkbox" id="e-kart"' + (p.kart ? " checked" : "") + "> Vis meg på kartet – bare kommunen, aldri hvor jeg bor</label>" +
      '<p class="pf-tom" style="font-size:.8rem;margin:6px 0 0">Når du ser på andres spillerkort mens du er logget inn, kan de se at du har vært innom.</p></fieldset>' +
      '<p class="pf-tom" style="margin:0">Når du endrer bilde eller opplysninger, sjekker Liv Laga dem før andre ser endringen.</p>' +
      '<div class="pf-handling"><button class="pf-knapp" type="button" id="e-lagre">Lagre</button><button class="pf-knapp lys" type="button" id="e-avbryt">Avbryt</button></div>' +
      '<p class="pf-status" id="e-status" role="status"></p>' +
      '<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;color:#666">Innstillinger og konto</summary><div class="pf-handling" style="margin-top:10px"><button class="pf-knapp lys liten" type="button" data-logg-ut>Logg ut</button><button class="pf-knapp lys liten" type="button" id="e-slett" style="color:#b3261e">Slett profilen min</button></div></details>' +
      "</div>" + kommuneListe() + klubbListe() + "</div>";
    boks.scrollIntoView({ behavior: "smooth", block: "start" });
    var st = $("#e-status"), nyttBilde = null;
    function visTF() { var tf = ["trener", "leder", "frivillig"].indexOf($("#e-rolle").value) >= 0; $("#e-tf").hidden = !tf; $("#e-stat").hidden = tf; }
    $("#e-rolle").addEventListener("change", visTF); visTF();
    $("#e-nyreise").addEventListener("click", function () { if ($$(".pf-reiserad", boks).length < 15) $("#e-reise").insertAdjacentHTML("beforeend", reiseRad()); });
    boks.addEventListener("click", function (e) { var f = e.target.closest("[data-fjern]"); if (f) f.closest(".pf-reiserad").remove(); });
    $("#e-avbryt").addEventListener("click", function () { boks.hidden = true; $("#pf-innhold", rot).hidden = false; });
    $("#e-bilde").addEventListener("change", function () {
      var fil = this.files && this.files[0]; if (!fil) return;
      var img = new Image(), u = URL.createObjectURL(fil);
      img.onload = function () {
        var W = 600, H = 800, c = document.createElement("canvas"); c.width = W; c.height = H;
        var sk = Math.max(W / img.width, H / img.height), w = img.width * sk, h = img.height * sk;
        c.getContext("2d").drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { nyttBilde = b; var a = $(".pf-bildevalg .pf-ava", boks); a.style.backgroundImage = "url('" + URL.createObjectURL(b) + "')"; a.textContent = ""; status(st, "Bildet blir lagret når du trykker «Lagre»."); }, "image/jpeg", 0.85);
      };
      img.onerror = function () { status(st, "Fikk ikke åpnet bildet. Prøv et annet.", true); };
      img.src = u;
    });
    var slettTrykk = 0;
    $("#e-slett").addEventListener("click", async function () {
      if (!slettTrykk++) { this.textContent = "Trykk igjen for å slette profilen"; return; }
      try {
        var k = await sb();
        if (p.bilde) await k.storage.from("fotball-bilder").remove([p.bilde]);
        var r = await k.from("fotball_profiler").delete().eq("bruker", meg.id); if (r.error) throw r.error;
        location.href = "hjem.html";
      } catch (x) { status(st, feilTekst(x), true); }
    });
    $("#e-lagre").addEventListener("click", async function () {
      var b = this; b.disabled = true; status(st, "Lagrer …");
      try {
        var k = await sb(), fodt = parseInt($("#e-fodt").value, 10) || null;
        if (fodt && fodt > new Date().getFullYear() - 18) throw new Error("Du må være 18 år for å ha en profil i Liv Laga.");
        var vids = $$(".e-video", boks).map(function (i) { return i.value.trim(); }).filter(Boolean);
        for (var i = 0; i < vids.length; i++) if (!ytId(vids[i]) || !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(vids[i])) throw new Error("Video må være en lenke til YouTube.");
        var reise = $$(".pf-reiserad", boks).map(function (r) {
          var o = {}; $$("[data-r]", r).forEach(function (i) { var v = i.value.trim(); if (v) o[i.dataset.r] = v; }); return o;
        }).filter(function (o) { return o.klubb; });
        var stat = {}; [["kamper", "e-kamper"], ["mal", "e-mal"], ["assist", "e-assist"], ["aar", "e-aar"], ["glede", "e-glede"]].forEach(function (x) { var v = $("#" + x[1]).value.trim(); if (v) stat[x[0]] = v; });
        if (["trener", "leder", "frivillig"].indexOf($("#e-rolle").value) >= 0) {
          var aar = $("#e-tf-aar").value.trim(); if (aar && !/^\d{1,2}$/.test(aar)) throw new Error("Skriv år i fotballen som et tall.");
          if (aar) stat.aar = aar; else delete stat.aar;
          var rl = $$(".e-tf-rolle", boks).filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
          if (rl.length) stat.roller = rl;
          if ($("#e-tf-klar").checked) stat.klar = true;
          var on = $("#e-tf-onsker").value.trim(); if (on) stat.onsker = on;
        }
        var klubb = $("#e-klubb").value.trim();
        var ny = {
          navn: $("#e-navn").value.trim(), rolle: $("#e-rolle").value, posisjon: $("#e-pos").value.trim() || null,
          klubb: klubb || null, klubb_id: klubbId(klubb), kommune: $("#e-kommune").value.trim() || null,
          trener: $("#e-trener").value.trim() || null, fodt: fodt, om: $("#e-om").value.trim() || null,
          favorittlag: [$("#e-fav1").value.trim(), $("#e-fav2").value.trim()].filter(Boolean),
          reise: reise, stat: stat, video: vids, synlig: $("#e-synlig").checked, kart: $("#e-kart").checked,
          signert_klubb: $("#e-signert").value.trim() || null, signert_klubb_id: klubbId($("#e-signert").value), signert_dato: $("#e-signertdato").value || null
        };
        if (nyttBilde) {
          var navn = meg.id + "/profil-" + Date.now().toString(36) + ".jpg";
          var up = await k.storage.from("fotball-bilder").upload(navn, nyttBilde, { contentType: "image/jpeg", upsert: true });
          if (up.error) throw up.error;
          if (p.bilde) k.storage.from("fotball-bilder").remove([p.bilde]);
          ny.bilde = navn;
        }
        var r = await k.from("fotball_profiler").update(ny).eq("bruker", meg.id).select().single();
        if (r.error) throw r.error;
        minProfil = r.data;
        location.href = "profil.html";
      } catch (x) { status(st, feilTekst(x), true); b.disabled = false; }
    });
  }

  // Meld fra (fra profil og meldinger)
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-meld]"); if (!b) return;
    var om = b.dataset.meld, mid = b.dataset.melding || "";
    var boks = document.createElement("div");
    boks.className = "pf-boks"; boks.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:90;width:min(420px,calc(100% - 32px));box-shadow:0 30px 80px rgba(0,0,0,.35)";
    boks.innerHTML = "<h2>Meld fra</h2><p class=\"pf-tom\" style=\"margin-bottom:10px\">Liv Laga ser på det. Personen får ikke vite hvem som meldte fra.</p>" +
      '<label class="pf-felt">Hva er galt?<textarea id="mf-grunn" rows="3" maxlength="300"></textarea></label>' +
      '<div class="pf-handling" style="margin-top:10px"><button class="pf-knapp" type="button" id="mf-send">Send</button><button class="pf-knapp lys" type="button" id="mf-lukk">Avbryt</button></div><p class="pf-status" id="mf-status"></p>';
    document.body.appendChild(boks); $("#mf-grunn").focus();
    $("#mf-lukk").onclick = function () { boks.remove(); };
    $("#mf-send").onclick = async function () {
      var g = $("#mf-grunn").value.trim();
      if (g.length < 2) return status($("#mf-status"), "Skriv kort hva som er galt.", true);
      try {
        var k = await sb();
        var r = await k.from("fotball_meld_fra").insert({ om_bruker: om || null, melding: mid || null, grunn: g }); if (r.error) throw r.error;
        boks.innerHTML = "<h2>Takk!</h2><p class=\"pf-tom\">Vi har fått beskjeden.</p>";
        setTimeout(function () { boks.remove(); }, 1600);
      } catch (x) { status($("#mf-status"), feilTekst(x), true); }
    };
  });

  // ---------- Spillere (søk og kart) ----------
  var NIVAA = { E: "Eliteserien", O: "OBOS-ligaen", "2": "2. divisjon", "3": "3. divisjon", "4": "4. divisjon" };
  var SOK_ROLLER = [["spiller", "Spillere"], ["trener", "Trenere"], ["frivillig", "Frivillig"], ["klubb", "Klubber"]];
  function slugg(t) {
    return String(t || "").toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a")
      .replace(/[^a-z0-9_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "");
  }
  function norm(t) { return String(t || "").toLowerCase(); }
  async function siden_spillere(rot) {
    var startR = (location.hash.match(/^#(spiller|trener|frivillig|klubb)$/) || [])[1] || "spiller";
    rot.innerHTML = '<div class="pf-wrap">' +
      (meg ? "" : '<div class="pf-boks pf-lagkort"><div><b>Er du med?</b> Lag spillerkortet ditt – det tar ett minutt.</div><a class="pf-knapp" href="spillerprofiler.html#ditt-kort">Lag spillerkortet ditt</a></div>') +
      '<div class="pf-sokerad"><form class="pf-sok" id="sp-sok" role="search"><input id="sp-q" placeholder="Søk på navn, klubb, kommune eller fylke" aria-label="Søk"><button class="pf-knapp" type="submit">Søk</button></form>' +
      '<div class="pf-filter" id="sp-rolle">' + SOK_ROLLER.map(function (r) { return '<button type="button" data-r="' + r[0] + '" aria-pressed="' + (r[0] === startR) + '">' + r[1] + "</button>"; }).join("") + "</div></div>" +
      finnDegSelvHTML() + '<div style="height:16px"></div>' +
      '<div class="pf-kartrad"><div><div id="sp-valgt"></div><p class="pf-tom" id="sp-info" style="margin-bottom:10px"></p><div id="sp-ekstra"></div><div class="pf-folk" id="sp-liste"></div><div id="sp-stall"></div></div>' +
      '<div class="pf-kart"><svg id="sp-kart" viewBox="0 0 400 640" role="img" aria-label="Kart over Norge med spillere"></svg><p>Hver oransje prikk er en klubb. Pek eller trykk, så kommer klubbkortet opp – og med ett trykk til ser du spillerkortene til hele stallen.</p></div></div></div>';
    var k = await sb(), alle = [], rolle = startR, kom = "", fremhev = [], valgtKlubb = "";
    var r = await k.from("fotball_profiler").select("bruker,navn,rolle,posisjon,klubb,kommune,bilde,kart").order("opprettet", { ascending: false }).limit(1000);
    alle = r.data || [];
    var kommuner = {}; D.kommuner.forEach(function (x) { kommuner[x[0].toLowerCase()] = x; });
    var klubbAv = {}; D.klubber.forEach(function (x) { klubbAv[x[0]] = x; });
    function fylkeFor(kommune) { var x = kommuner[norm(kommune)]; return x ? x[3] || "" : ""; }
    function tegnKart() {
      var tell = {};
      alle.forEach(function (p) { if (p.kart && p.kommune && kommuner[p.kommune.toLowerCase()]) { var n = kommuner[p.kommune.toLowerCase()][0]; tell[n] = (tell[n] || 0) + 1; } });
      var land = D.kommuner.map(function (x) { return '<circle class="land" cx="' + x[1] + '" cy="' + x[2] + '" r="5"/>'; }).join("");
      var pr = Object.keys(tell).map(function (n) {
        var x = kommuner[n.toLowerCase()], rr = Math.min(14, 6 + tell[n] * 1.5);
        return '<g data-kom="' + esc(n) + '" tabindex="0" role="button" aria-label="' + esc(n) + ": " + tell[n] + '"><circle class="prikk' + (kom === n ? " valgt" : "") + '" cx="' + x[1] + '" cy="' + x[2] + '" r="' + rr + '"/>' + (tell[n] > 1 ? '<text x="' + x[1] + '" y="' + (x[2] + 3) + '" text-anchor="middle">' + tell[n] + "</text>" : "") + "</g>";
      }).join("");
      var lys = {}; fremhev.forEach(function (id) { lys[id] = 1; });
      var harStall = {}; (D.stall || []).forEach(function (s) { harStall[s[0]] = 1; });
      var kl = D.klubber.filter(function (x) { return x[7] != null; }).map(function (x) {
        var pa = lys[x[0]] || valgtKlubb === x[0], st = harStall[x[0]], f = st ? draktFarger(x[0]) : null;
        return '<g class="kl' + (pa ? " pa" : "") + (st ? " st" : "") + '" data-klubb="' + esc(x[0]) + '" tabindex="' + (pa || st ? 0 : -1) + '" role="button" aria-label="' + esc(x[1]) + (st ? " – se spillerkortene" : "") + '"><title>' + esc(x[1]) + "</title>" +
          '<circle cx="' + x[7] + '" cy="' + x[8] + '" r="' + (pa ? 8 : st ? 5 : 3.6) + '"/>' +
          (pa && (fremhev.length <= 3 || valgtKlubb === x[0]) ? '<text class="kl-navn" x="' + (x[7] + 11) + '" y="' + (x[8] + 4) + '">' + esc(x[1]) + "</text>" : "") + "</g>";
      });
      kl.sort(function (a, b) { return (a.indexOf(" pa") > 0) - (b.indexOf(" pa") > 0); });
      $("#sp-kart").innerHTML = land + kl.join("") + pr;
    }
    function klubbRad(x, frivillig) {
      return '<div class="pf-klubbrad"><a href="arkiv-' + esc(x[0]) + '.html"><b>' + esc(x[1]) + "</b><small>" + esc([NIVAA[x[2]] || "", x[3], x[4]].filter(Boolean).join(" · ")) + "</small></a>" +
        (frivillig ? (x[5] ? '<a class="pf-knapp liten" href="mailto:' + esc(x[5]) + "?subject=" + encodeURIComponent("Jeg vil gjerne bli frivillig") + '">Send e-post</a>' : '<a class="pf-knapp lys liten" href="arkiv-' + esc(x[0]) + '.html">Se klubben</a>') : "") + "</div>";
    }
    function vis() {
      var q = norm($("#sp-q").value.trim());
      var l = alle.filter(function (p) {
        if (p.rolle !== rolle) return false;
        if (kom && norm(p.kommune) !== norm(kom)) return false;
        if (q && norm([p.navn, p.klubb, p.kommune, fylkeFor(p.kommune), p.posisjon].join(" ")).indexOf(q) < 0) return false;
        return true;
      });
      var klubbTreff = D.klubber.filter(function (x) { return !q || norm([x[1], x[3], x[4], NIVAA[x[2]]].join(" ")).indexOf(q) >= 0; });
      var klubber = (rolle === "klubb" || rolle === "frivillig") ? klubbTreff : [];
      var flereKlubber = (rolle === "spiller" || rolle === "trener") && q ? klubbTreff.slice(0, 6) : [];
      var stall = [];
      if (rolle === "spiller" && q && !kom) stall = (D.stall || []).filter(function (s) {
        var x = klubbAv[s[0]] || []; return norm([s[2], x[1], x[3], x[4]].join(" ")).indexOf(q) >= 0;
      });
      var ny = [];
      stall.forEach(function (x) { if (ny.indexOf(x[0]) < 0) ny.push(x[0]); });
      (rolle === "klubb" || rolle === "frivillig" ? klubber : (q ? klubbTreff.slice(0, 6) : [])).forEach(function (x) { if (ny.indexOf(x[0]) < 0) ny.push(x[0]); });
      if (!q) ny = [];
      if (ny.join() !== fremhev.join()) { fremhev = ny; tegnKart(); }
      var deler = [];
      if (l.length) deler.push(l.length + (l.length === 1 ? " i Liv Laga" : " i Liv Laga"));
      if (stall.length) deler.push(stall.length + " i stallene");
      var nk = klubber.length || (flereKlubber.length ? klubbTreff.length : 0);
      if (nk) deler.push(nk + (nk === 1 ? " klubb" : " klubber"));
      $("#sp-info").innerHTML = (deler.join(" · ") || (q ? "Ingen treff" : "")) + (kom ? " i " + esc(kom) + ' · <a href="#" id="sp-alle">Vis alle</a>' : "");
      $("#sp-ekstra").innerHTML = rolle === "frivillig"
        ? '<div class="pf-boks pf-friv"><b>Vil du bli frivillig?</b> Ta kontakt med klubben din, eller skriv til Liv Laga, så hjelper vi deg. <a class="pf-knapp liten" href="mailto:livlagaasker@gmail.com?subject=' + encodeURIComponent("Jeg vil bli frivillig") + '">Skriv til Liv Laga</a></div>'
        : (rolle === "spiller" && !q ? '<p class="pf-tom">Skriv et navn, en klubb eller et sted – så søker vi også blant ' + (D.stall || []).length + " spillere i stallene fra Eliteserien til 2. divisjon.</p>" : "");
      var html = l.map(personHTML).join("");
      $("#sp-liste").innerHTML = html;
      var under = "";
      if (klubber.length) under += '<div class="pf-klubbliste">' + klubber.slice(0, 80).map(function (x) { return klubbRad(x, rolle === "frivillig"); }).join("") + "</div>" + (klubber.length > 80 ? '<p class="pf-tom">Skriv mer for å finne flere.</p>' : "");
      if (stall.length) under += '<h3 class="pf-sp-h">Spillere i stallene</h3><div class="pf-klubbliste">' + stall.slice(0, 60).map(function (s) {
        var x = klubbAv[s[0]] || [s[0], s[0]];
        return '<a class="pf-klubbrad" href="arkiv-' + esc(s[0]) + ".html#stall-" + esc(slugg(s[2])) + '"><span><b>' + esc(s[2]) + "</b><small>" + esc([x[1], s[1] ? "nr. " + s[1] : "", s[3]].filter(Boolean).join(" · ")) + "</small></span><span aria-hidden=\"true\">›</span></a>";
      }).join("") + "</div>" + (stall.length > 60 ? '<p class="pf-tom">' + (stall.length - 60) + " flere – skriv mer for å finne dem.</p>" : "");
      if (flereKlubber.length) under += '<h3 class="pf-sp-h">Klubber</h3><div class="pf-klubbliste">' + flereKlubber.map(function (x) { return klubbRad(x, false); }).join("") + "</div>" +
        (klubbTreff.length > 6 ? '<button type="button" class="pf-knapp lys liten" id="sp-alleklubber">Se alle ' + klubbTreff.length + " klubber</button>" : "");
      if (!html && !under && q) under = '<p class="pf-tom">Ingen treff på «' + esc($("#sp-q").value.trim()) + "». Prøv et annet navn, en klubb eller et sted.</p>";
      $("#sp-stall").innerHTML = under;
      var a = $("#sp-alle"); if (a) a.onclick = function (e) { e.preventDefault(); kom = ""; tegnKart(); vis(); };
      var ak = $("#sp-alleklubber"); if (ak) ak.onclick = function () { $('#sp-rolle [data-r="klubb"]').click(); };
    }
    $("#sp-sok").addEventListener("submit", function (e) { e.preventDefault(); vis(); });
    $("#sp-q").addEventListener("input", vis);
    $("#sp-rolle").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; rolle = b.dataset.r;
      $$("button", this).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); vis();
    });
    function visKlubb(kid) {
      valgtKlubb = kid; tegnKart();
      var b = $("#sp-valgt"); b.innerHTML = klubbKortPanel(kid) + '<button type="button" class="pf-knapp lys liten" id="sp-lukk">Lukk</button>';
      $("#sp-lukk").onclick = function () { valgtKlubb = ""; b.innerHTML = ""; tegnKart(); };
      b.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // Kartet: finn nærmeste klubb der fingeren eller musa er (lett å treffe), og vis klubbkortet
    var kartSvg = $("#sp-kart"), kartBoks = kartSvg.parentNode, sistType = "mouse";
    var punkter = D.klubber.filter(function (x) { return x[7] != null; });
    function naermest(e, grense) {
      var m = kartSvg.getScreenCTM(); if (!m) return null;
      var pt = kartSvg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; pt = pt.matrixTransform(m.inverse());
      var best = null, bd = Infinity;
      var rang = { E: 0, O: 4, "2": 8, "3": 14, "4": 18 }, harSt = {}; (D.stall || []).forEach(function (s) { harSt[s[0]] = 1; });
      punkter.forEach(function (x) {
        var dx = x[7] - pt.x, dy = x[8] - pt.y, d = dx * dx + dy * dy; if (d > grense * grense) return;
        d += (harSt[x[0]] ? 0 : 10) + (x[2] in rang ? rang[x[2]] : 20);   // to klubber på samme sted: den med stall og høyest nivå først
        if (d < bd) { bd = d; best = x; }
      });
      return best;
    }
    function lastKK() {
      if (window.LL_KK) return Promise.resolve();
      if (!lastKK.p) lastKK.p = new Promise(function (ok) { var sc = document.createElement("script"); sc.src = "assets/klubbkort-data.js?v=20261216"; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
      return lastKK.p;
    }
    var kartKort = document.createElement("div"); kartKort.className = "pf-kartkort"; kartKort.hidden = true; kartBoks.appendChild(kartKort);
    var sist = "", festet = false;
    function visKort(kid, e) {
      var x = klubbRadData(kid); if (!x) return;
      var n = (D.stall || []).filter(function (s) { return s[0] === kid; }).length;
      if (sist !== kid) {
        sist = kid;
        var kk = window.LL_KK && window.LL_KK[kid];
        kartKort.innerHTML = '<div class="pf-kk-kort">' + (kk || '<div class="pf-kk-tom"><b>' + esc(x[1]) + "</b></div>") + "</div>" +
          '<div class="pf-kk-knapper">' + (n ? '<button type="button" class="pf-knapp liten" data-kk-stall="' + esc(kid) + '">Se ' + n + " spillerkort</button>" : "") +
          '<a class="pf-knapp lys liten" href="arkiv-' + esc(kid) + '.html">Til klubben ›</a></div>' +
          '<span class="pf-kk-hint">' + (festet ? "" : n ? "Klikk for å se spillerkortene" : "Klikk for å se klubben") + "</span>";
        kartKort.classList.remove("pf-kk-pop"); void kartKort.offsetWidth; kartKort.classList.add("pf-kk-pop");
      }
      var r = kartBoks.getBoundingClientRect(), w = kartKort.offsetWidth || 200, h = kartKort.offsetHeight || 320;
      var px = e.clientX - r.left, py = e.clientY - r.top;
      var left = px > r.width / 2 ? px - w - 18 : px + 18;
      left = Math.max(6, Math.min(r.width - w - 6, left));
      var top = Math.max(6, Math.min(r.height - h - 6, py - h / 2));
      kartKort.style.left = left + "px"; kartKort.style.top = top + "px";
      kartKort.classList.toggle("festet", festet); kartKort.hidden = false;
      $$("#sp-kart .kl.hover").forEach(function (g) { g.classList.remove("hover"); });
      var g = $('#sp-kart [data-klubb="' + kid + '"]'); if (g) g.classList.add("hover");
    }
    function skjulKort() { kartKort.hidden = true; sist = ""; festet = false; $$("#sp-kart .kl.hover").forEach(function (g) { g.classList.remove("hover"); }); }
    kartSvg.addEventListener("pointerdown", function (e) { sistType = e.pointerType || "mouse"; });
    kartSvg.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch" || festet) return;
      var x = naermest(e, 14);
      if (!x) { kartKort.hidden = true; sist = ""; $$("#sp-kart .kl.hover").forEach(function (g) { g.classList.remove("hover"); }); kartSvg.style.cursor = ""; return; }
      kartSvg.style.cursor = "pointer";
      lastKK().then(function () { if (!festet) visKort(x[0], e); });
    });
    kartSvg.addEventListener("pointerleave", function () { if (!festet) skjulKort(); });
    kartSvg.addEventListener("click", function (e) {
      var g = e.target.closest("[data-kom]");
      if (g) { kom = kom === g.dataset.kom ? "" : g.dataset.kom; tegnKart(); vis(); return; }
      var x = naermest(e, sistType === "touch" ? 24 : 14);
      if (!x) { skjulKort(); return; }
      if (sistType === "touch") { festet = true; sist = ""; lastKK().then(function () { visKort(x[0], e); }); }
      else { skjulKort(); visKlubb(x[0]); }
    });
    kartKort.addEventListener("click", function (e) {
      var b = e.target.closest("[data-kk-stall]"); if (b) { e.preventDefault(); var kid = b.dataset.kkStall; skjulKort(); visKlubb(kid); }
    });
    document.addEventListener("click", function (e) { if (festet && !kartBoks.contains(e.target)) skjulKort(); });
    kartSvg.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault();
      var kg = e.target.closest("[data-klubb]"); if (kg) { visKlubb(kg.dataset.klubb); return; }
      var g = e.target.closest("[data-kom]"); if (g) { kom = kom === g.dataset.kom ? "" : g.dataset.kom; tegnKart(); vis(); }
    });
    setTimeout(lastKK, 1200);
    tegnKart(); vis(); kobleFinnDegSelv();
  }

  // ---------- Meldinger ----------
  var profilCache = {};
  async function profiler(ids) {
    var mangler = ids.filter(function (i) { return !profilCache[i]; });
    if (mangler.length) {
      var k = await sb(), r = await k.from("fotball_profiler").select("bruker,navn,rolle,posisjon,klubb,kommune,bilde").in("bruker", mangler);
      (r.data || []).forEach(function (p) { profilCache[p.bruker] = p; });
      mangler.forEach(function (i) { if (!profilCache[i]) profilCache[i] = { bruker: i, navn: "Medlem", skjult: true }; });
    }
    return ids.map(function (i) { return profilCache[i]; });
  }
  async function samtaler(maks) {
    var k = await sb();
    var r = await k.from("fotball_meldinger").select("id,fra,til,tekst,tid,lest").or("fra.eq." + meg.id + ",til.eq." + meg.id).order("tid", { ascending: false }).limit(400);
    var sett = {}, l = [];
    (r.data || []).forEach(function (m) {
      var annen = m.fra === meg.id ? m.til : m.fra;
      if (!sett[annen]) { sett[annen] = { annen: annen, siste: m, ulest: 0 }; l.push(sett[annen]); }
      if (m.til === meg.id && !m.lest) sett[annen].ulest++;
    });
    if (maks) l = l.slice(0, maks);
    var ps = await profiler(l.map(function (s) { return s.annen; }));
    l.forEach(function (s, i) { s.p = ps[i]; });
    return l;
  }
  function samtaleHTML(s) {
    return '<a class="pf-samtale' + (s.ulest ? " ulest" : "") + '" href="meldinger.html?med=' + esc(s.annen) + '">' + ava(s.p, true) +
      '<span class="t"><b>' + esc(s.p.navn) + "</b><span>" + (s.siste.fra === meg.id ? "Du: " : "") + esc(s.siste.tekst) + "</span></span><small>" + esc(tid(s.siste.tid)) + "</small></a>";
  }
  async function siden_meldinger(rot) {
    if (!meg) { kreverInnlogging(rot, "Logg inn", null); return; }
    var med = param("med");
    rot.innerHTML = '<div class="pf-wrap"><div class="pf-msg' + (med ? " har-traad" : "") + '">' +
      '<div class="pf-boks pf-liste"><h2>Meldinger</h2><div class="liste pf-samtaler" id="ms-liste"><p class="pf-tom">Henter …</p></div></div>' +
      '<div class="pf-boks pf-traadboks" id="ms-traad">' + (med ? "" : '<p class="pf-tom" style="margin:auto">Velg en samtale, eller finn noen under <a href="spillere.html">Spillere</a> og trykk «Send melding».</p>') + "</div></div></div>";
    async function lastListe() {
      try {
        var l = await samtaler();
        $("#ms-liste").innerHTML = l.length ? l.map(samtaleHTML).join("") : '<p class="pf-tom">Ingen meldinger ennå.</p>';
        $$(".pf-samtale", rot).forEach(function (a) { if (a.getAttribute("href").indexOf(med) > -1 && med) a.style.background = "var(--pf-lys)"; });
      } catch (x) { $("#ms-liste").innerHTML = '<p class="pf-tom">' + esc(feilTekst(x)) + "</p>"; }
    }
    await lastListe();
    if (!med) return;
    var p = (await profiler([med]))[0], k = await sb(), siste = null;
    var boks = $("#ms-traad");
    boks.innerHTML = '<div class="pf-traadtopp"><a class="pf-knapp lys liten pf-tilbake" href="meldinger.html">‹</a>' + ava(p, true) +
      '<a class="navn" href="profil.html?id=' + esc(med) + '">' + esc(p.navn) + "</a>" +
      '<span class="pf-mer"><button class="pf-knapp lys liten" type="button" id="ms-mer" aria-label="Mer">•••</button><span class="pf-mer-meny" id="ms-meny" hidden><button type="button" data-meld="' + esc(med) + '">⚑ Meld fra</button><button type="button" class="rod" id="ms-blokk">🚫 Blokker</button></span></span></div>' +
      '<div class="pf-traad" id="ms-bobler" aria-live="polite"></div>' +
      '<form class="pf-skriv" id="ms-skriv"><textarea id="ms-tekst" maxlength="1000" placeholder="Skriv en melding …" aria-label="Melding"' + (p.skjult ? " disabled" : "") + '></textarea><button class="pf-knapp" type="submit"' + (p.skjult ? " disabled" : "") + '>Send</button></form><p class="pf-status" id="ms-status"></p>';
    if (p.skjult) status($("#ms-status"), "Denne personen kan ikke få meldinger.", true);
    async function lastTraad() {
      var r = await k.from("fotball_meldinger").select("id,fra,til,tekst,tid,lest")
        .or("and(fra.eq." + meg.id + ",til.eq." + med + "),and(fra.eq." + med + ",til.eq." + meg.id + ")").order("tid", { ascending: true }).limit(300);
      var l = r.data || [], s = l.length ? l[l.length - 1].id : null;
      if (s === siste) return;
      siste = s;
      var b = $("#ms-bobler");
      b.innerHTML = l.length ? l.map(function (m) { return '<div class="pf-boble' + (m.fra === meg.id ? " meg" : "") + '">' + esc(m.tekst) + "<time>" + esc(tid(m.tid)) + "</time></div>"; }).join("") : '<p class="pf-tom" style="margin:auto;text-align:center">Si hei til ' + esc(String(p.navn).split(" ")[0]) + "!</p>";
      b.scrollTop = b.scrollHeight;
      if (l.some(function (m) { return m.til === meg.id && !m.lest; })) {
        await k.from("fotball_meldinger").update({ lest: true }).eq("til", meg.id).eq("fra", med).eq("lest", false);
        telUleste(); lastListe();
      }
    }
    await lastTraad();
    setInterval(function () { if (!document.hidden) lastTraad(); }, 8000);
    $("#ms-tekst").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#ms-skriv").requestSubmit(); } });
    $("#ms-skriv").addEventListener("submit", async function (e) {
      e.preventDefault();
      var t = $("#ms-tekst").value.trim(); if (!t) return;
      if (!minProfil) return status($("#ms-status"), "Lag spillerkortet ditt først.", true);
      var knapp = $("button", this); knapp.disabled = true;
      try {
        var r = await k.from("fotball_meldinger").insert({ til: med, tekst: t }); if (r.error) throw r.error;
        $("#ms-tekst").value = ""; status($("#ms-status"), ""); await lastTraad(); lastListe();
      } catch (x) { status($("#ms-status"), feilTekst(x), true); }
      knapp.disabled = false; $("#ms-tekst").focus();
    });
    $("#ms-mer").addEventListener("click", function () { var m = $("#ms-meny"); m.hidden = !m.hidden; });
    var bt = 0;
    $("#ms-blokk").addEventListener("click", async function () {
      if (!bt++) { this.textContent = "Trykk igjen for å blokkere"; return; }
      try { var r = await k.from("fotball_blokk").insert({ blokkert: med }); if (r.error && !/duplicate/i.test(r.error.message)) throw r.error; location.href = "meldinger.html"; }
      catch (x) { status($("#ms-status"), feilTekst(x), true); }
    });
  }


  // ---------- Stallen på klubbsidene ----------
  async function siden_stall() {
    var rot = $("[data-stall]"); if (!rot) return;
    var kid = rot.dataset.stall, knavn = rot.dataset.klubbnavn, k = await sb();
    var her = location.pathname.split("/").pop() || ("arkiv-" + kid + ".html");
    var inn = "hjem.html?neste=" + encodeURIComponent(her + "#stall");
    folgKlubbKnapp(rot, kid);
    klubbVideoer(rot, kid);
    hentSok({ klubb: kid }).then(function (l) {
      var b = $("[data-klubb-sok]", rot); if (!b || !l.length) return;
      $("[data-klubb-sokliste]", b).innerHTML = l.map(function (s) { return sokHTML(s, false); }).join(""); b.hidden = false;
    }).catch(function () {});
    $$("[data-stall-legg]", rot).forEach(function (a) {
      a.href = !meg ? "spillerprofiler.html#ditt-kort" : !minProfil ? "hjem.html" : "profil.html?klubb=" + encodeURIComponent(knavn) + "#endre";
      if (minProfil && (minProfil.klubb_id === kid)) { a.textContent = "✓ Du står med " + knavn + " på profilen din"; a.classList.add("lys"); }
    });
    // Godkjente koblinger
    try {
      var r = await k.rpc("fotball_stall_koblet", { k: kid });
      (r.data || []).forEach(function (x) {
        $$("li[data-navn]", rot).forEach(function (li) {
          if (li.dataset.navn === x.navn) {
            li.classList.add("har-kort");
            $(".hvem", li).innerHTML = meg ? '<a class="ar-kortlenke" href="profil.html?id=' + esc(x.bruker) + '">✓ Spillerkort</a>' : '<span class="ar-kortlenke">✓ I Liv Laga</span>';
          }
        });
      });
    } catch (e) {}
    // Mine egne krav som venter
    try {
      var q0 = await k.from("fotball_profiler").select("bruker,navn,rolle,posisjon,klubb,kommune,bilde").eq("klubb_id", kid).limit(60);
      var l0 = q0.data || [], boks0 = $("[data-stall-ll]", rot);
      if (boks0) boks0.innerHTML = l0.length ? l0.map(personHTML).join("") : '<p class="pf-tom">Ingen fra ' + esc(knavn) + " har laget spillerkort ennå. Bli den første!</p>";
    } catch (e) {}
    if (meg) {
      try {
        var mine = await k.from("fotball_stall_krav").select("navn,status").eq("bruker", meg.id).eq("klubb_id", kid);
        (mine.data || []).forEach(function (x) {
          $$("li[data-navn]", rot).forEach(function (li) { if (li.dataset.navn === x.navn && x.status === "venter") $(".hvem", li).innerHTML = '<span class="ar-venter">Sendt – Liv Laga sjekker</span>'; });
        });
      } catch (e) {}
    }
    rot.addEventListener("click", async function (e) {
      var b = e.target.closest("[data-krav]"); if (!b) return;
      if (!meg) { location.href = inn; return; }
      if (!minProfil) { location.href = "hjem.html?neste=" + encodeURIComponent(her + "#stall"); return; }
      var li = b.closest("li");
      if (!b.dataset.bekreft) { b.dataset.bekreft = 1; b.textContent = "Ja, det er meg"; b.classList.add("bekreft"); return; }
      b.disabled = true;
      try {
        var r2 = await k.from("fotball_stall_krav").insert({ klubb_id: kid, navn: li.dataset.navn, nr: li.dataset.nr || null });
        if (r2.error) throw r2.error;
        $(".hvem", li).innerHTML = '<span class="ar-venter">Sendt – Liv Laga sjekker</span>';
      } catch (x) { b.disabled = false; b.textContent = "Er dette deg?"; delete b.dataset.bekreft; $(".hvem", li).insertAdjacentHTML("beforeend", '<small class="ar-feil">' + esc(feilTekst(x)) + "</small>"); }
    });
  }

  // ---------- Finn deg selv i stallene ----------
  function finnDegSelvHTML() {
    return '<div class="pf-boks pf-finn"><h2>Finn deg selv i stallene</h2><p class="pf-tom" style="margin-bottom:10px">Eliteserien, OBOS-ligaen og 2. divisjon 2026. Skriv navnet ditt.</p>' +
      '<div class="pf-sok"><input id="fd-q" placeholder="Navnet ditt" aria-label="Søk etter navnet ditt i stallene" autocomplete="name"></div><div id="fd-svar" class="pf-finnsvar"></div></div>';
  }
  function kobleFinnDegSelv() {
    var kn = {}; D.klubber.forEach(function (x) { kn[x[0]] = x[1]; });
    function sl(t) { return t.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/^-|-$/g, ""); }
    $("#fd-q").addEventListener("input", function () {
      var q = this.value.trim().toLowerCase();
      if (q.length < 3) { $("#fd-svar").innerHTML = ""; return; }
      var l = (D.stall || []).filter(function (x) { return x[2].toLowerCase().indexOf(q) > -1; }).slice(0, 12);
      $("#fd-svar").innerHTML = l.length ? l.map(function (x) {
        return '<a href="arkiv-' + esc(x[0]) + ".html#stall-" + sl(x[2]) + '"><b>' + esc(x[2]) + "</b><span>" + esc(kn[x[0]] || x[0]) + (x[1] ? " · nr. " + esc(x[1]) : "") + " · " + esc(x[3]) + "</span></a>";
      }).join("") : '<p class="pf-tom">Fant ingen med det navnet. Spiller du i 2.–4. divisjon? Lag spillerkortet ditt og velg klubben din, så står du i stallen der.</p>';
    });
  }

  // ---------- Admin: Meld fra ----------
  async function siden_admin(rot) {
    if (!meg) { kreverInnlogging(rot, "Admin", "Logg inn med Liv Lagas e-post."); return; }
    var k = await sb();
    var r = await k.from("fotball_meld_fra").select("*").order("tid", { ascending: false }).limit(200);
    var l = r.data || [];
    var ps = await profiler(l.map(function (x) { return x.om_bruker; }).filter(Boolean).concat(l.map(function (x) { return x.fra; })));
    var pv = await k.from("fotball_profiler").select("*").eq("godkjent", false).order("oppdatert", { ascending: true }).limit(200);
    var venter = pv.data || [];
    var venterHTML = '<div class="pf-boks"><h2>Profiler som venter på godkjenning (' + venter.length + ")</h2>" + (venter.length ? venter.map(function (x) {
      var s2 = x.stat || {};
      return '<div class="pf-boks pf-adm-profil">' + ava(x) + '<div style="flex:1;min-width:0"><p style="margin:0"><b>' + esc(x.navn) + "</b> · " + esc(underlinje(x)) + (x.fodt ? " · født " + esc(x.fodt) : "") + (x.trener ? " · " + esc(x.trener) : "") + "</p>" +
        (x.om ? '<p style="margin:6px 0 0;white-space:pre-wrap">' + esc(x.om) + "</p>" : "") +
        ((x.reise || []).length ? '<p style="margin:6px 0 0;color:#555">Reisen: ' + esc(x.reise.map(function (r) { return [r.klubb, [r.fra, r.til].filter(Boolean).join("–"), r.tekst].filter(Boolean).join(" "); }).join(" · ")) + "</p>" : "") +
        (Object.keys(s2).length ? '<p style="margin:6px 0 0;color:#555">Tall: ' + esc(Object.keys(s2).map(function (n) { return n + " " + s2[n]; }).join(", ")) + "</p>" : "") +
        ((x.video || []).length ? '<p style="margin:6px 0 0;color:#555">Video: ' + esc(x.video.join(" ")) + "</p>" : "") +
        '<div class="pf-handling" style="margin-top:10px"><button class="pf-knapp liten" data-godkjennprofil="' + esc(x.bruker) + '">Godkjenn</button><a class="pf-knapp lys liten" href="profil.html?id=' + esc(x.bruker) + '">Se profilen</a><button class="pf-knapp lys liten" data-slettprofil="' + esc(x.bruker) + '" style="color:#b3261e">Slett profilen</button></div></div></div>';
    }).join("") : '<p class="pf-tom">Ingen venter.</p>') + "</div>";
    var kr = await k.from("fotball_stall_krav").select("*").eq("status", "venter").order("tid", { ascending: true }).limit(200);
    var krav = kr.data || [];
    await profiler(krav.map(function (x) { return x.bruker; }));
    var kravHTML = '<div class="pf-boks"><h2>«Er dette deg?» som venter (' + krav.length + ")</h2>" + (krav.length ? krav.map(function (x) {
      var pp = profilCache[x.bruker] || {};
      return '<div class="pf-boks"><p style="margin:0 0 8px"><b>' + esc(x.navn) + "</b> (nr. " + esc(x.nr || "–") + ') i <a href="arkiv-' + esc(x.klubb_id) + '.html#stall">' + esc(x.klubb_id) + "</a> · sendt av " +
        '<a href="profil.html?id=' + esc(x.bruker) + '">' + esc(pp.navn || "?") + "</a> (" + esc([pp.klubb, pp.kommune].filter(Boolean).join(", ")) + ")</p>" +
        '<div class="pf-handling"><button class="pf-knapp liten" data-godkjenn="' + x.id + '">Godkjenn</button><button class="pf-knapp lys liten" data-avsla="' + x.id + '">Avslå</button></div></div>';
    }).join("") : '<p class="pf-tom">Ingen venter.</p>') + "</div>";
    var sokHTMLadm = await adminSok(k), tvHTMLadm = await adminVideo(k);
    var mr = await k.rpc("fotball_medlemmer_admin"); var med = (mr && mr.data) || [];
    var nbl = med.filter(function (x) { return x.nyhetsbrev && x.epost; });
    var medHTML = '<div class="pf-boks" id="adm-medlemmer"><h2>Medlemmer (' + med.length + ") · nyhetsbrev " + nbl.length + "</h2>" +
      (med.length ? '<div class="pf-handling" style="margin:0 0 10px"><button class="pf-knapp liten" type="button" id="adm-nb-csv"' + (nbl.length ? "" : " disabled") + '>Last ned e-postliste for nyhetsbrev</button></div>' +
        '<div class="pf-adm-tab"><table><thead><tr><th>Nr</th><th>Navn</th><th>E-post</th><th>Medlem siden</th><th>Nyhetsbrev</th></tr></thead><tbody>' +
        med.slice(0, 300).map(function (x) { return "<tr><td>" + esc(medlemNr(x.nr)) + "</td><td>" + esc(x.navn || "–") + "</td><td>" + esc(x.epost || "") + "</td><td>" + esc(medlemDato(x.siden)) + "</td><td>" + (x.nyhetsbrev ? "Ja" : "–") + "</td></tr>"; }).join("") +
        "</tbody></table></div>" : '<p class="pf-tom">Ingen medlemmer ennå.</p>') + "</div>";
    if (!rot.dataset.nbcsv) { rot.dataset.nbcsv = "1"; rot.addEventListener("click", function (e) {
      if (!e.target.closest("#adm-nb-csv")) return;
      var csv = "medlemsnummer;navn;e-post;medlem siden\n" + nbl.map(function (x) { return [medlemNr(x.nr), x.navn || "", x.epost, medlemDato(x.siden)].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(";"); }).join("\n");
      var a2 = document.createElement("a"); a2.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a2.download = "nyhetsbrev-liv-laga.csv"; document.body.appendChild(a2); a2.click(); a2.remove();
    }); }
    rot.innerHTML = '<div class="pf-wrap">' + venterHTML + medHTML + tvHTMLadm + sokHTMLadm + kravHTML + '<div class="pf-boks"><h2>Meld fra (' + l.length + ")</h2>" + (l.length ? l.map(function (m) {
      var om = profilCache[m.om_bruker] || {}, fra = profilCache[m.fra] || {};
      return '<div class="pf-boks"' + (m.ferdig ? ' style="opacity:.55"' : "") + "><p style=\"margin:0 0 6px\"><b>Om:</b> " + (m.om_bruker ? '<a href="profil.html?id=' + esc(m.om_bruker) + '">' + esc(om.navn || m.om_bruker) + "</a>" : "–") +
        " · <b>Fra:</b> " + esc(fra.navn || m.fra) + " · " + esc(new Date(m.tid).toLocaleString("no-NO")) + "</p><p style=\"margin:0 0 10px;white-space:pre-wrap\">" + esc(m.grunn) + "</p>" +
        '<div class="pf-handling"><button class="pf-knapp liten" data-ferdig="' + m.id + '"' + (m.ferdig ? " disabled" : "") + ">Ferdig</button>" +
        (m.om_bruker ? '<button class="pf-knapp lys liten" data-slettprofil="' + esc(m.om_bruker) + '" style="color:#b3261e">Slett profilen</button>' : "") + "</div></div>";
    }).join("") : '<p class="pf-tom">Ingen meldinger. ' + (r.error ? esc(feilTekst(r.error)) : "") + "</p>") + "</div></div>";
    koblYt(rot);
    rot.addEventListener("click", async function (e) {
      var gp = e.target.closest("[data-godkjennprofil]");
      if (gp) { gp.disabled = true; var rp = await k.from("fotball_profiler").update({ godkjent: true }).eq("bruker", gp.dataset.godkjennprofil); if (rp.error) { gp.textContent = feilTekst(rp.error); gp.disabled = false; } else location.reload(); return; }
      var tj = e.target.closest("[data-tvja],[data-tvanb]"), tn = e.target.closest("[data-tvnei]");
      if (tj) { await k.from("fotball_video").update(tj.dataset.tvanb ? { godkjent: true, anbefalt: true } : { godkjent: true }).eq("id", tj.dataset.tvja || tj.dataset.tvanb); location.reload(); return; }
      if (tn) { if (tn.dataset.bekreft) { await k.from("fotball_video").delete().eq("id", tn.dataset.tvnei); location.reload(); } else { tn.dataset.bekreft = 1; tn.textContent = "Trykk igjen for å slette"; } return; }
      var sj = e.target.closest("[data-sokja]"), ss = e.target.closest("[data-sokslett]");
      if (sj) { await k.from("fotball_sok").update({ godkjent: true }).eq("id", sj.dataset.sokja); location.reload(); return; }
      if (ss) { if (ss.dataset.bekreft) { await k.from("fotball_sok").delete().eq("id", ss.dataset.sokslett); location.reload(); } else { ss.dataset.bekreft = 1; ss.textContent = "Trykk igjen for å slette"; } return; }
      var gk = e.target.closest("[data-godkjenn]"), av = e.target.closest("[data-avsla]");
      if (gk || av) { var rr = await k.from("fotball_stall_krav").update({ status: gk ? "godkjent" : "avslatt" }).eq("id", (gk || av).dataset[gk ? "godkjenn" : "avsla"]); if (rr.error) (gk || av).textContent = feilTekst(rr.error); else location.reload(); return; }
      var f = e.target.closest("[data-ferdig]"), s = e.target.closest("[data-slettprofil]");
      if (f) { await k.from("fotball_meld_fra").update({ ferdig: true }).eq("id", f.dataset.ferdig); location.reload(); }
      if (s) { if (s.dataset.bekreft) { await k.from("fotball_profiler").delete().eq("bruker", s.dataset.slettprofil); location.reload(); } else { s.dataset.bekreft = 1; s.textContent = "Trykk igjen for å slette"; } }
    });
  }

  // ---------- Nytt 15.12.2026: som SportsRecruits ----------
  var HVA = { keeper: "Keeper", forsvar: "Forsvar", midtbane: "Midtbane", angrep: "Angrep", spiller: "Spillere", trener: "Trener", frivillig: "Frivillige" };
  var VARSEL_SETT = "livlagafotball.varsler";
  function posKategori(pos) {
    pos = String(pos || "");
    if (/keeper|målvakt|\bmv\b/i.test(pos)) return "keeper";
    if (/forsvar|back|stopper/i.test(pos)) return "forsvar";
    if (/midt|ving|kant/i.test(pos)) return "midtbane";
    if (/spiss|angrep|angriper/i.test(pos)) return "angrep";
    return "";
  }
  function passerMeg(s) {
    if (!minProfil) return false;
    var r = minProfil.rolle;
    if (s.hva === "trener") return r === "trener";
    if (s.hva === "frivillig") return r === "frivillig";
    if (s.hva === "spiller") return r === "spiller";
    return r === "spiller" && s.hva === posKategori(minProfil.posisjon);
  }
  function klubbNavnId(id) { var k = D.klubber.filter(function (x) { return x[0] === id; })[0]; return k ? k[1] : id; }

  // 4) Hvor ferdig er spillerkortet?
  function ferdigListe(p) {
    var s = p.stat || {};
    return [
      [!!p.bilde, "Legg inn et bilde"], erTF(p) ? [tfRoller(p).length > 0, "Velg rollene dine"] : [!!p.posisjon, "Skriv posisjonen din"], [!!p.klubb, "Skriv klubben din"],
      [!!p.kommune, "Skriv kommunen din"], [!!p.om, "Skriv litt om deg selv"], [(p.reise || []).length > 0, "Legg inn fotballreisen"],
      erTF(p) ? [!!s.aar, "Skriv hvor mange år du har vært i fotballen"] : [!!(s.kamper || s.aar), "Legg inn statistikk"], erTF(p) ? [!!(p.trener || s.onsker), "Skriv utdanning eller hva du ser etter"] : [(p.video || []).length > 0, "Legg inn en video"]
    ];
  }
  function ferdigHTML(p) {
    var l = ferdigListe(p), ok = l.filter(function (x) { return x[0]; }).length, pst = Math.round(ok / l.length * 100);
    if (pst >= 100) return "";
    var mangler = l.filter(function (x) { return !x[0]; }).slice(0, 2).map(function (x) { return x[1]; });
    return '<div class="pf-boks pf-ferdig"><div class="pf-ferdig-topp"><b>Spillerkortet ditt er ' + pst + ' % ferdig</b><a class="pf-knapp liten" href="profil.html#endre">Fullfør</a></div>' +
      '<div class="pf-ferdig-bar" role="progressbar" aria-valuenow="' + pst + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pst + '%"></span></div>' +
      '<p class="pf-tom">Neste: ' + esc(mangler.join(" · ")) + ". Et fullt kort blir lettere å finne for klubbene.</p></div>";
  }

  // 5) Del spillerkortet
  function delHTML() { return '<button class="pf-knapp lys" type="button" id="pf-del">📤 Del</button>'; }
  function kobleDel(p) {
    var b = $("#pf-del"); if (!b) return;
    var url = "https://livlagafotball.no/profil.html?id=" + p.bruker, tekst = "Se spillerkortet til " + p.navn + " i Liv Laga Fotball";
    b.addEventListener("click", async function () {
      if (navigator.share) { try { await navigator.share({ title: p.navn + " – Liv Laga Fotball", text: tekst, url: url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      var rad = $("#pf-delrad");
      if (rad) { rad.hidden = !rad.hidden; return; }
      var u = encodeURIComponent(url), t = encodeURIComponent(tekst + " " + url);
      b.closest(".pf-handling").insertAdjacentHTML("afterend", '<div class="pf-delrad" id="pf-delrad">' +
        '<a href="sms:?&body=' + t + '">SMS</a><a href="https://wa.me/?text=' + t + '" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a href="https://www.facebook.com/sharer/sharer.php?u=' + u + '" target="_blank" rel="noopener">Facebook</a>' +
        '<button type="button" id="pf-kopier">Kopier lenke</button></div>');
      $("#pf-kopier").addEventListener("click", async function () {
        try { await navigator.clipboard.writeText(url); this.textContent = "✓ Kopiert"; } catch (e) { prompt("Kopier lenken:", url); }
      });
    });
  }

  // 3) Følg klubber
  async function klubberJegFolger() {
    if (!meg) return [];
    var k = await sb(), r = await k.from("fotball_klubb_folg").select("klubb_id,tid").eq("bruker", meg.id).order("tid", { ascending: false });
    return (r.data || []).map(function (x) { return x.klubb_id; });
  }
  async function folgKlubbKnapp(rot, kid) {
    var plass = $("[data-klubb-folg]", rot); if (!plass) return;
    var k = await sb(), folger = false, antall = 0;
    try { var a = await k.rpc("fotball_klubb_folgere", { k: kid }); antall = a.data || 0; } catch (e) {}
    if (meg) folger = (await klubberJegFolger()).indexOf(kid) >= 0;
    function tegn() {
      plass.innerHTML = '<button class="pf-knapp' + (folger ? " lys" : "") + '" type="button" aria-pressed="' + folger + '">' + (folger ? "★ Følger klubben" : "☆ Følg klubben") + "</button>" +
        (antall ? '<small class="pf-tom">' + antall + (antall === 1 ? " følger" : " følgere") + "</small>" : "");
      $("button", plass).addEventListener("click", async function () {
        if (!meg) { location.href = "hjem.html?neste=" + encodeURIComponent((location.pathname.split("/").pop() || "arkiv.html")); return; }
        this.disabled = true;
        var r = folger ? await k.from("fotball_klubb_folg").delete().eq("bruker", meg.id).eq("klubb_id", kid)
                       : await k.from("fotball_klubb_folg").insert({ klubb_id: kid });
        if (!r.error) { folger = !folger; antall += folger ? 1 : -1; }
        tegn();
      });
    }
    tegn();
  }

  // 1) Klubben søker
  function sokHTML(s, visKlubb) {
    var kid = esc(s.klubb_id), dato = new Date(s.tid).toLocaleDateString("no-NO", { day: "numeric", month: "short" });
    return '<article class="pf-sokkort' + (passerMeg(s) ? " passer" : "") + '" id="sok-' + s.id + '">' +
      '<div class="pf-sokhva">' + esc(HVA[s.hva] || s.hva) + "</div>" +
      "<div><b>" + (visKlubb ? '<a href="arkiv-' + kid + '.html">' + esc(s.klubb) + "</a>" : esc(s.klubb)) + "</b>" + (s.lag ? " · " + esc(s.lag) : "") +
      (passerMeg(s) ? ' <span class="pf-passer">Passer for deg</span>' : "") +
      (s.tekst ? '<p>' + esc(s.tekst) + "</p>" : "") +
      '<small>Lagt ut ' + dato + "</small></div>" +
      '<a class="pf-knapp liten" href="' + (meg ? "meldinger.html?med=" + esc(s.bruker) : "hjem.html?neste=" + encodeURIComponent("meldinger.html?med=" + s.bruker)) + '">Ta kontakt</a></article>';
  }
  async function hentSok(filter) {
    var k = await sb(), q = k.from("fotball_sok").select("id,bruker,klubb_id,klubb,hva,lag,tekst,tid").eq("godkjent", true).eq("aktiv", true)
      .gte("utloper", new Date().toISOString().slice(0, 10)).order("tid", { ascending: false }).limit(200);
    if (filter && filter.klubb) q = q.eq("klubb_id", filter.klubb);
    var r = await q; return r.data || [];
  }
  async function siden_sok(rot) {
    var kanLegge = minProfil && minProfil.godkjent && ["trener", "leder", "klubb"].indexOf(minProfil.rolle) >= 0;
    rot.innerHTML = '<div class="pf-wrap">' +
      '<h1 class="pf-hei">Klubben søker</h1>' +
      '<p class="pf-ingress">Klubber over hele Norge forteller hva de mangler. Finn en som passer, og ta kontakt.</p>' +
      '<div class="pf-filter" role="group" aria-label="Hva søker klubben">' + [["", "Alle"]].concat(Object.keys(HVA).map(function (x) { return [x, HVA[x]]; })).map(function (x, i) {
        return '<button type="button" class="pf-chip' + (i ? "" : " pa") + '" data-hva="' + x[0] + '">' + x[1] + "</button>";
      }).join("") + "</div>" +
      '<div id="sok-liste" class="pf-sokliste"><p class="pf-tom">Henter …</p></div>' +
      '<div class="pf-boks" id="legg-ut"><h2>Legg ut et søk</h2>' + (kanLegge
        ? '<div class="pf-endre"><div class="pf-rad"><label class="pf-felt">Klubb<input id="s-klubb" list="pf-klubber" maxlength="60" value="' + esc(minProfil.klubb || "") + '"></label>' +
          '<label class="pf-felt">Vi søker<select id="s-hva">' + Object.keys(HVA).map(function (x) { return '<option value="' + x + '">' + HVA[x] + "</option>"; }).join("") + "</select></label></div>" +
          '<label class="pf-felt">Lag <small>(valgfritt, f.eks. A-laget eller Damer)</small><input id="s-lag" maxlength="40"></label>' +
          '<label class="pf-felt">Fortell litt <small>(valgfritt)</small><textarea id="s-tekst" rows="3" maxlength="400" placeholder="Hva slags spiller, nivå, når dere trener …"></textarea></label>' +
          '<button class="pf-knapp" type="button" id="s-legg">Legg ut</button><p class="pf-status" id="s-status" role="status"></p>' +
          '<p class="pf-tom">Liv Laga godkjenner søket før det vises. Det ligger ute i 60 dager. Ikke skriv telefonnummer – folk tar kontakt gjennom Liv Laga.</p></div>' + klubbListe() +
          '<div id="s-mine"></div>'
        : '<p class="pf-tom">Trenere, ledere og klubber kan legge ut hva klubben søker. ' + (meg ? (minProfil && !minProfil.godkjent ? "Profilen din må være godkjent først." : 'Sett «Jeg er» til trener, leder eller klubb på <a href="profil.html#endre">profilen din</a>.') : '<a href="hjem.html?neste=klubben-soker.html%23legg-ut">Logg inn</a> for å legge ut.') + "</p>") +
      "</div></div>";
    var alle = [], valgt = "";
    function tegn() {
      var l = alle.filter(function (s) { return !valgt || s.hva === valgt; });
      l.sort(function (a, b) { return passerMeg(b) - passerMeg(a); });
      $("#sok-liste").innerHTML = l.length ? l.map(function (s) { return sokHTML(s, true); }).join("") : '<p class="pf-tom">Ingen søk her akkurat nå. Følg klubber du liker, så får du varsel når de søker.</p>';
      if (location.hash.indexOf("#sok-") === 0) { var el = $(location.hash); if (el) { el.classList.add("lys-opp"); el.scrollIntoView({ block: "center" }); } }
    }
    $$("[data-hva]", rot).forEach(function (b) { b.addEventListener("click", function () { valgt = b.dataset.hva; $$("[data-hva]", rot).forEach(function (x) { x.classList.toggle("pa", x === b); }); tegn(); }); });
    try { alle = await hentSok(); } catch (e) { alle = []; }
    tegn();
    if (!kanLegge) return;
    var k = await sb();
    async function mine() {
      var r = await k.from("fotball_sok").select("*").eq("bruker", meg.id).order("tid", { ascending: false });
      var l = r.data || [];
      $("#s-mine").innerHTML = l.length ? "<h3>Dine søk</h3>" + l.map(function (s) {
        return '<div class="pf-minesok"><span><b>' + esc(HVA[s.hva]) + "</b> · " + esc(s.klubb) + " · " + (s.aktiv ? (s.godkjent ? "Ute" : "Venter på godkjenning") : "Tatt ned") + "</span>" +
          (s.aktiv ? '<button class="pf-knapp lys liten" type="button" data-ned="' + s.id + '">Ta ned</button>' : "") + "</div>";
      }).join("") : "";
      $$("[data-ned]").forEach(function (b) { b.addEventListener("click", async function () { await k.from("fotball_sok").update({ aktiv: false }).eq("id", b.dataset.ned); mine(); }); });
    }
    mine();
    $("#s-legg").addEventListener("click", async function () {
      var st = $("#s-status"), klubb = $("#s-klubb").value.trim(), kid = klubbId(klubb);
      if (!kid) return status(st, "Velg klubben fra lista.", true);
      this.disabled = true; status(st, "Sender …");
      var r = await k.from("fotball_sok").insert({ klubb_id: kid, klubb: klubbNavnId(kid), hva: $("#s-hva").value, lag: $("#s-lag").value.trim() || null, tekst: $("#s-tekst").value.trim() || null });
      this.disabled = false;
      if (r.error) return status(st, feilTekst(r.error), true);
      status(st, "✓ Sendt. Liv Laga sjekker søket, så legges det ut.");
      $("#s-tekst").value = ""; $("#s-lag").value = ""; mine();
    });
  }

  // 6) Varsler
  function varselSiden() { try { return localStorage.getItem(VARSEL_SETT) || new Date(Date.now() - 14 * 864e5).toISOString(); } catch (e) { return new Date(Date.now() - 14 * 864e5).toISOString(); } }
  async function telVarsler() {
    if (!meg || !minProfil) return;
    try {
      var k = await sb(), r = await k.rpc("fotball_varsler", { siden: varselSiden() });
      var n = (r.data || []).length;
      $$("[data-varsel]").forEach(function (el) { el.textContent = n > 9 ? "9+" : String(n); el.hidden = !n; });
    } catch (e) {}
  }
  function varselHTML(v, ny) {
    var t = v.type === "folger" ? "<b>" + esc(v.navn) + "</b> følger deg nå"
      : v.type === "visning" ? "<b>" + esc(v.tekst) + "</b> " + (v.tekst === "1" ? "person" : "personer") + " har sett spillerkortet ditt"
      : v.type === "sok" ? "<b>" + esc(v.navn) + "</b> søker " + esc((HVA[v.tekst] || v.tekst).toLowerCase())
      : "<b>" + esc(v.navn) + "</b> har signert for " + esc(v.tekst);
    var ik = { folger: "👋", visning: "👀", sok: "📣", signert: "✍️" }[v.type] || "•";
    return '<a class="pf-varsel' + (ny ? " ny" : "") + '" href="' + esc(v.lenke) + '"><span class="pf-vik" aria-hidden="true">' + ik + "</span><span>" + t + "<small>" + esc(tid(v.tid)) + "</small></span></a>";
  }
  async function hjemNytt(k) {
    // Varsler
    var siden = varselSiden();
    k.rpc("fotball_varsler", { siden: new Date(Date.now() - 30 * 864e5).toISOString() }).then(function (r) {
      var l = r.data || [], b = $("#hj-varsler"); if (!b) return;
      b.innerHTML = l.length ? l.slice(0, 8).map(function (v) { return varselHTML(v, v.tid > siden); }).join("") : '<p class="pf-tom">Ingen varsler ennå. Her ser du nye følgere, hvem som har sett kortet ditt og klubber som søker.</p>';
      try { localStorage.setItem(VARSEL_SETT, new Date().toISOString()); } catch (e) {}
      $$("[data-varsel]").forEach(function (el) { el.hidden = true; });
    }).catch(function () {});
    // Hvem har sett kortet ditt
    k.rpc("fotball_mine_visninger").then(function (r) {
      var l = r.data || [], b = $("#hj-visninger"); if (!b) return;
      var uke = l.length ? l[0].uke : 0, mnd = l.length ? l[0].maaned : 0, folk = l.filter(function (x) { return x.av; });
      b.innerHTML = '<p class="pf-sett"><b>' + uke + "</b> siste 7 dager <span>·</span> <b>" + mnd + "</b> siste 30 dager</p>" +
        (folk.length ? '<div class="pf-folk">' + folk.slice(0, 6).map(function (x) { return personHTML({ bruker: x.av, navn: x.navn, rolle: x.rolle, klubb: x.klubb }); }).join("") + "</div>" : "") +
        '<p class="pf-tom" style="font-size:.78rem">Du ser navnet til dem som er logget inn og har en synlig profil.</p>';
    }).catch(function () {});
    // Klubber som søker – det som passer deg først
    hentSok().then(function (l) {
      var b = $("#hj-sok"); if (!b) return;
      l.sort(function (a, c) { return passerMeg(c) - passerMeg(a); });
      b.innerHTML = l.length ? l.slice(0, 3).map(function (s) { return sokHTML(s, true); }).join("") : '<p class="pf-tom">Ingen klubber søker akkurat nå.</p>';
    }).catch(function () {});
    // Klubbene du følger
    klubberJegFolger().then(function (ids) {
      var b = $("#hj-klubber"); if (!b) return;
      b.innerHTML = ids.length ? '<div class="pf-grp">' + ids.slice(0, 12).map(function (id) { return '<a href="arkiv-' + esc(id) + '.html">★ ' + esc(klubbNavnId(id)) + "</a>"; }).join("") + "</div>"
        : '<p class="pf-tom">Følg klubbene du er interessert i, så samles de her. <a href="arkiv.html">Finn klubber</a></p>';
    }).catch(function () {});
  }
  async function adminSok(k) {
    var r = await k.from("fotball_sok").select("*").eq("godkjent", false).eq("aktiv", true).order("tid").limit(100);
    var l = r.data || [];
    return '<div class="pf-boks"><h2>«Klubben søker» som venter (' + l.length + ")</h2>" + (l.length ? l.map(function (s) {
      return '<div class="pf-boks"><p style="margin:0 0 6px"><b>' + esc(s.klubb) + "</b> søker <b>" + esc(HVA[s.hva]) + "</b>" + (s.lag ? " · " + esc(s.lag) : "") +
        ' · fra <a href="profil.html?id=' + esc(s.bruker) + '">profilen</a></p>' + (s.tekst ? '<p style="margin:0 0 10px;white-space:pre-wrap">' + esc(s.tekst) + "</p>" : "") +
        '<div class="pf-handling"><button class="pf-knapp liten" data-sokja="' + s.id + '">Godkjenn</button><button class="pf-knapp lys liten" data-sokslett="' + s.id + '" style="color:#b3261e">Slett</button></div></div>';
    }).join("") : '<p class="pf-tom">Ingen venter.</p>') + "</div>";
  }

  // ---------- 15.12 kveld: finn deg selv på kortet, alle spillere, klubbfarger ----------
  var POS = { GK: "Keeper", DF: "Forsvar", MF: "Midtbane", FW: "Angrep", Keeper: "Keeper", Forsvar: "Forsvar", Midtbane: "Midtbane", Angrep: "Angrep" };
  function lys(hex) { var h = String(hex || "").replace("#", ""); if (h.length !== 6) return 0; var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function draktFarger(id) {
    var k = D && D.klubber.filter(function (x) { return x[0] === id; })[0], d = k && k[6];
    if (!d) return null;
    var farger = [d[0], d[1], d[3]].filter(function (f) { return f && lys(f) < 0.88; });
    var hoved = farger[0] || "#121212", andre = farger[1] || hoved;
    return { trøye: d[0], hoved: hoved, andre: andre };
  }
  function brukDrakt(el, id) {
    var f = id ? draktFarger(id) : null;
    ["--lk-d1", "--lk-d2", "--lk-trøye"].forEach(function (v) { el.style.removeProperty(v); });
    if (!f) return;
    el.style.setProperty("--lk-d1", f.hoved); el.style.setProperty("--lk-d2", f.andre); el.style.setProperty("--lk-trøye", f.trøye);
  }
  function stallSok(q, maks) {
    q = norm(q).trim(); if (q.length < 2 || !D || !D.stall) return [];
    var ord = q.split(/\s+/);
    return D.stall.filter(function (s) { var n = norm(s[2]); return ord.every(function (o) { return n.indexOf(o) >= 0; }); }).slice(0, maks || 6);
  }
  function klubbRadData(id) { return D.klubber.filter(function (x) { return x[0] === id; })[0]; }

  // Byggeren på spillerprofiler.html: skriv navnet, så kommer forslag fra stallene. Ikke på lista? Velg klubben.
  function kortFinnDeg() {
    var ny = $(".lk-ny"); if (!ny || !D || !D.stall) return;
    var form = ny.closest("form"), fn = $("#fornavn"), en = $("#etternavn"), kl = $("#klubb"), dv = $("#divisjon"), ps = $("#posisjon");
    if (!fn || !en || !kl) return;
    var panel = document.createElement("div");
    panel.className = "lk-forslag"; panel.setAttribute("role", "listbox"); panel.hidden = true;
    ny.closest(".lk-scene").after(panel);
    var valgt = null;
    function sett(el, v) { if (el) { el.value = v || ""; el.dispatchEvent(new Event("input", { bubbles: true })); } }
    function velgKlubb(id) {
      var k = klubbRadData(id); if (!k) return;
      sett(kl, k[1]); sett(dv, NIVAA[k[2]] || ""); brukDrakt(ny, id); ny.dataset.klubb = id;
    }
    function lagreValg() {
      try { var u = JSON.parse(localStorage.getItem(UTKAST) || "{}") || {}; u.stall = valgt; u.klubb_id = ny.dataset.klubb || null; localStorage.setItem(UTKAST, JSON.stringify(u)); } catch (e) {}
    }
    function velgSpiller(s) {
      var deler = s[2].split(" "), et = deler.pop();
      sett(fn, deler.join(" ")); sett(en, et); velgKlubb(s[0]); sett(ps, POS[s[3]] || "");
      var chip = form && form.querySelector('input[name="Trives best"][value="' + ({ Keeper: "Keeper", Forsvar: "Forsvar", Midtbane: "Midtbane", Angrep: "Spiss" }[POS[s[3]]] || "") + '"]');
      if (chip) { chip.checked = true; chip.dispatchEvent(new Event("change", { bubbles: true })); }
      valgt = { k: s[0], nr: s[1] || null, navn: s[2] }; lagreValg();
      panel.innerHTML = '<p class="lk-koblet">✓ Du står i stallen til <b>' + esc(klubbRadData(s[0])[1]) + "</b>. Kortet ditt kobles til stallen når du lagrer – Liv Laga bekrefter det. " +
        '<button type="button" data-angre>Ikke meg</button></p>';
      panel.hidden = false;
    }
    function klubbVelger(q) {
      var l = D.klubber.filter(function (x) { return !q || norm(x[1] + " " + x[3] + " " + x[4]).indexOf(norm(q)) >= 0; }).slice(0, 8);
      return '<p class="lk-f-h">Velg klubben din</p>' + l.map(function (x) {
        var f = draktFarger(x[0]);
        return '<button type="button" class="lk-f-rad" data-klubb="' + esc(x[0]) + '"><span class="lk-f-drakt" style="background:' + esc(f ? f.trøye : "#eee") + ";border-color:" + esc(f ? f.hoved : "#ccc") + '"></span><span><b>' + esc(x[1]) + "</b><small>" + esc([NIVAA[x[2]], x[3]].filter(Boolean).join(" · ")) + "</small></span></button>";
      }).join("") + (l.length ? "" : '<p class="lk-f-tom">Ingen klubb med det navnet. Skriv klubben rett på kortet.</p>');
    }
    function visForslag() {
      if (valgt) return;
      var q = (fn.value + " " + en.value).trim(), l = stallSok(q, 6);
      if (q.length < 2) { panel.hidden = true; return; }
      panel.innerHTML = (l.length ? '<p class="lk-f-h">Er dette deg?</p>' + l.map(function (s, i) {
        var k = klubbRadData(s[0]) || [s[0], s[0]];
        return '<button type="button" class="lk-f-rad" data-i="' + i + '"><span class="lk-f-nr">' + esc(s[1] || "–") + "</span><span><b>" + esc(s[2]) + "</b><small>" + esc([k[1], POS[s[3]]].filter(Boolean).join(" · ")) + "</small></span></button>";
      }).join("") : "") + '<button type="button" class="lk-f-ikke" data-ikke>Jeg står ikke her – velg klubben min ›</button>';
      panel._liste = l; panel.hidden = false;
    }
    fn.addEventListener("input", visForslag); en.addEventListener("input", visForslag);
    kl.addEventListener("input", function (e) {
      if (!e.isTrusted) return;
      delete ny.dataset.klubb; brukDrakt(ny, null);
      var id = klubbId(kl.value); if (id) { velgKlubb(id); lagreValg(); panel.hidden = true; return; }
      if (kl.value.trim().length >= 2) { panel.innerHTML = klubbVelger(kl.value); panel.hidden = false; }
    });
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.i != null) { velgSpiller(panel._liste[+b.dataset.i]); return; }
      if (b.hasAttribute("data-ikke")) { panel.innerHTML = klubbVelger(""); setTimeout(function () { kl.focus(); }, 0); return; }
      if (b.dataset.klubb) { velgKlubb(b.dataset.klubb); lagreValg(); panel.hidden = true; return; }
      if (b.hasAttribute("data-angre")) { valgt = null; lagreValg(); panel.hidden = true; }
    });
    // Kommer fra «Lag kortet» i en stalliste: ?spiller=<klubb>~<navn-slug>
    var sp = param("spiller");
    if (sp) {
      var del = sp.split("~"), s = D.stall.filter(function (x) { return x[0] === del[0] && slugg(x[2]) === del[1]; })[0];
      if (s) setTimeout(function () { velgSpiller(s); var m = $("#ditt-kort"); if (m) m.scrollIntoView({ block: "start" }); }, 100);
    }
  }

  // Ferdige spillerkort for spillerne i stallene (kartet på Spillere)
  function stallKortHTML(s) {
    var k = klubbRadData(s[0]) || [s[0], s[0]], f = draktFarger(s[0]);
    var kort = kortHTML({ navn: s[2], posisjon: POS[s[3]] || s[3], klubb: k[1], rolle: "spiller" })
      .replace(/<div class="lk-foto pf-ini" aria-hidden="true">[^<]*<\/div>/, '<div class="lk-foto pf-ini lk-nrfoto" aria-hidden="true"><span>' + esc(s[1] || "") + "</span></div>");
    return '<a class="pf-stallkort" href="spillerprofiler.html?spiller=' + esc(s[0]) + "~" + esc(slugg(s[2])) + '#ditt-kort"' +
      (f ? ' style="--lk-d1:' + esc(f.hoved) + ";--lk-d2:" + esc(f.andre) + ";--lk-d1b:" + esc(f.hoved) + ";--lk-trøye:" + esc(f.trøye) + '"' : "") + ">" + kort +
      '<span class="pf-sk-cta">Er dette deg? <b>Gjør kortet ditt ›</b></span></a>';
  }
  function klubbKortPanel(kid) {
    var k = klubbRadData(kid); if (!k) return "";
    var l = (D.stall || []).filter(function (s) { return s[0] === kid; }), f = draktFarger(kid);
    return '<div class="pf-boks pf-klubbpanel" style="--lk-d1:' + esc(f ? f.hoved : "#121212") + '"><div class="pf-kp-topp"><div><h2>' + esc(k[1]) + "</h2><small>" +
      esc([NIVAA[k[2]], k[3], k[4]].filter(Boolean).join(" · ")) + '</small></div><a class="pf-knapp lys liten" href="arkiv-' + esc(kid) + '.html">Til klubben ›</a></div>' +
      (l.length ? '<p class="pf-tom">' + l.length + " spillere i stallen 2026. Trykk på kortet ditt for å gjøre det til ditt eget.</p>" +
        '<div class="pf-stallkort-grid">' + l.map(stallKortHTML).join("") + "</div>"
        : '<p class="pf-tom">Vi har ikke stallen til ' + esc(k[1]) + ' ennå. Spiller du her? Lag kortet ditt og velg klubben.</p><a class="pf-knapp" href="spillerprofiler.html#ditt-kort">Lag spillerkortet ditt</a>') + "</div>";
  }

  // «Spillere» på Klubber-siden: alle spillerne i alle stallene, gruppert etter klubb
  function alleSpillere() {
    var rot = $("[data-alle-spillere]"); if (!rot || !D || !D.stall) return;
    var perKlubb = {}, rekke = [];
    D.stall.forEach(function (s) { if (!perKlubb[s[0]]) { perKlubb[s[0]] = []; rekke.push(s[0]); } perKlubb[s[0]].push(s); });
    var ordning = { E: 0, O: 1, "2": 2, "3": 3, "4": 4 };
    rekke.sort(function (a, b) { var ka = klubbRadData(a) || [], kb = klubbRadData(b) || []; return (ordning[ka[2]] - ordning[kb[2]]) || String(ka[1]).localeCompare(kb[1], "nb"); });
    rot.innerHTML = '<div class="ar-sp-topp"><form class="pf-sok" role="search" onsubmit="return false"><input id="ar-sp-q" placeholder="Søk på navnet ditt eller en klubb" aria-label="Søk blant spillerne"></form>' +
      '<div class="pf-filter" id="ar-sp-niva">' + [["", "Alle"], ["E", "Eliteserien"], ["O", "OBOS-ligaen"], ["2", "2. divisjon"]].map(function (x, i) { return '<button type="button" class="pf-chip' + (i ? "" : " pa") + '" data-n="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<p class="pf-tom" id="ar-sp-info"></p></div><div class="ar-sp-grid" id="ar-sp-grid"></div>' +
      '<div class="ar-sp-ikke"><div><b>Står du ikke her?</b> Spiller du i 2., 3. eller 4. divisjon, eller et annet lag? Velg klubben din og lag kortet selv.</div><a class="knapp knapp-oransje" href="spillerprofiler.html#ditt-kort">Lag spillerkortet ditt</a></div>';
    var niva = "";
    function vis() {
      var q = norm($("#ar-sp-q").value.trim()), n = 0, html = "";
      rekke.forEach(function (kid) {
        var k = klubbRadData(kid) || [kid, kid, ""]; if (niva && k[2] !== niva) return;
        var klubbTreff = q && norm(k[1] + " " + k[3] + " " + k[4]).indexOf(q) >= 0;
        var l = perKlubb[kid].filter(function (s) { return !q || klubbTreff || norm(s[2]).indexOf(q) >= 0; });
        if (!l.length) return; n += l.length;
        var f = draktFarger(kid);
        html += '<section class="ar-sp-klubb" style="--lk-d1:' + esc(f ? f.hoved : "#121212") + '"><a class="ar-sp-kh" href="arkiv-' + esc(kid) + '.html#stall"><b>' + esc(k[1]) + "</b><small>" + esc(NIVAA[k[2]] || "") + " · " + perKlubb[kid].length + " spillere</small></a><ul>" +
          l.map(function (s) {
            return '<li><span class="ar-sp-nr">' + esc(s[1] || "") + '</span><a href="arkiv-' + esc(kid) + ".html#stall-" + esc(slugg(s[2])) + '">' + esc(s[2]) + '</a><span class="ar-sp-pos">' + esc(POS[s[3]] || "") + '</span><a class="ar-sp-kort" href="spillerprofiler.html?spiller=' + esc(kid) + "~" + esc(slugg(s[2])) + '#ditt-kort" title="Er dette deg? Lag spillerkortet ditt">Er dette deg?</a></li>';
          }).join("") + "</ul></section>";
      });
      $("#ar-sp-grid").innerHTML = html || '<p class="pf-tom">Ingen treff. Står du ikke i en stall ennå, kan du lage kortet selv.</p>';
      $("#ar-sp-info").textContent = n + (n === 1 ? " spiller" : " spillere");
    }
    $("#ar-sp-q").addEventListener("input", vis);
    $("#ar-sp-niva").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; niva = b.dataset.n;
      $$("button", this).forEach(function (x) { x.classList.toggle("pa", x === b); }); vis();
    });
    vis();
  }

  // ---------- Akademi-TV (15.12.2026): YouTube spilles inne på siden, ingen videofiler lagres ----------
  var TV_KAT = { ballkontroll: "Ballkontroll", forstetouch: "Førstetouch", pasning: "Pasninger", finter: "Finter og 1 mot 1", mental: "Selvtillit med ball",
    egentrening: "Egentrening", akademiet: "Akademiet", trener: "For trenere", historier: "Spillerhistorier", keeper: "Keepertrening",
    skudd: "Skuddtrening", fysisk: "Fysisk trening", bredde: "Breddefotball", eliteserien: "Tippeligaen og Eliteserien", obos: "OBOS-ligaen", cupen: "Cupfinaler og cupeventyr", spiller: "Fra spillerne" };
  var TV_REKKE = ["ballkontroll", "forstetouch", "pasning", "finter", "mental", "egentrening", "akademiet", "trener", "historier", "keeper"];
  var TV_OVELSE = ["ballkontroll", "forstetouch", "pasning", "finter", "egentrening"];
  var TV_TYPE = { highlight: "Highlights", trening: "Trening", kamp: "Kamp" };
  var TV_ALDER = { barn: "Barn", ungdom: "Ungdom", voksen: "Voksen" };
  var TV_ADMIN = "livlagaasker@gmail.com";
  function tvKanFjerne(v) { return !!(meg && (String(meg.email || "").toLowerCase() === TV_ADMIN || v.bruker === meg.id || v.spiller === meg.id)); }
  function tvLagret() { try { return JSON.parse(localStorage.getItem("livlaga.tv.lagret") || "[]"); } catch (e) { return []; } }
  function tvLagre(l) { try { localStorage.setItem("livlaga.tv.lagret", JSON.stringify(l.slice(0, 200))); } catch (e) {} }
  function tvKortHTML(v, navn, o) {
    var y = ytId(v.url); if (!y) return ""; o = o || {};
    var hvem = navn && navn[v.spiller || v.bruker] ? navn[v.spiller || v.bruker] : "";
    var klubb = v.klubb_id ? klubbNavnId(v.klubb_id) : "", lagret = tvLagret().indexOf(v.id) >= 0;
    var merke = v.spiller_ok === false ? '<span class="tv-merke venter">Venter på spilleren</span>' : (v.godkjent === false ? '<span class="tv-merke venter">Venter på Liv Laga</span>' : "");
    return '<article class="tv-kort" id="v-' + v.id + '"><button type="button" class="tv-bilde" data-yt="' + esc(y) + '" style="background-image:url(https://i.ytimg.com/vi/' + esc(y) + '/hqdefault.jpg)" aria-label="Spill av: ' + esc(v.tittel) + '"><span class="tv-play" aria-hidden="true">▶</span>' +
      (v.type ? '<span class="tv-merke">' + esc(TV_TYPE[v.type] || "") + "</span>" : "") + merke + "</button>" +
      '<div class="tv-tekst">' + (o.utenKat ? "" : '<a class="tv-kat" href="fotball-tv.html#kat=' + esc(v.kategori) + '">' + esc(TV_KAT[v.kategori] || "") + (v.alder ? " · " + esc(TV_ALDER[v.alder]) : "") + "</a>") +
      "<b>" + esc(v.tittel) + "</b>" + (v.tekst ? "<p>" + esc(v.tekst) + "</p>" : "") +
      "<small>" + (hvem ? '<a href="profil.html?id=' + esc(v.spiller || v.bruker) + '">' + esc(hvem) + "</a>" : "") + (hvem && klubb ? " · " : "") + (klubb ? '<a href="arkiv-' + esc(v.klubb_id) + '.html">' + esc(klubb) + "</a>" : "") + "</small>" +
      (o.utenHandling || !v.id ? "" : '<div class="tv-handling"><button type="button" data-tvlagre="' + v.id + '" aria-pressed="' + lagret + '">' + (lagret ? "★ Lagret" : "☆ Lagre") + '</button><button type="button" data-tvdel="' + v.id + '">🔗 Del</button></div>') +
      "</div></article>";
  }
  // «Kinoen»: stor spiller med tittel og tekst, og «Neste»-liste ved siden av (som på SportsRecruits)
  // Bakgrunnsfilm i toppen: Coerver «The inside Cut», uten lyd og uten knapper
  var TV_BG = "Ve_r-lvf_wI";
  function tvBakgrunn() {
    var bilde = ' style="background-image:url(https://i.ytimg.com/vi/' + TV_BG + '/hqdefault.jpg)"';
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return '<div class="tv-bg" aria-hidden="true"' + bilde + "></div>";
    return '<div class="tv-bg" aria-hidden="true"' + bilde + '><iframe src="https://www.youtube-nocookie.com/embed/' + TV_BG + "?autoplay=1&mute=1&loop=1&playlist=" + TV_BG +
      '&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '" title="Bakgrunnsfilm" tabindex="-1" allow="autoplay; encrypted-media"></iframe></div>';
  }
  // Bakgrunnsfilmen vises først når YouTube faktisk spiller. Starter den ikke (Safari, iPhone, iPad, strømsparing), brukes vår egen film.
  function bgVakt(boks) {
    var f = boks && boks.querySelector("iframe"); if (!f) return;
    var ok = false, t;
    function svar(e) {
      if (e.source !== f.contentWindow) return; var d;
      try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch (x) { return; }
      if (d && d.info && (d.info.playerState === 1 || d.info.currentTime > 0)) { ok = true; boks.classList.add("spiller"); clearInterval(t); removeEventListener("message", svar); }
    }
    addEventListener("message", svar);
    function lytt() { try { f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "tvbg", channel: "widget" }), "*"); } catch (x) {} }
    f.addEventListener("load", lytt); t = setInterval(lytt, 700);
    setTimeout(function () {
      clearInterval(t); if (ok) return; removeEventListener("message", svar);
      var v = document.createElement("video"); v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.poster = "assets/film-dribling.jpg"; v.src = "assets/film-dribling.mp4";
      boks.style.backgroundImage = "url(assets/film-dribling.jpg)"; f.remove(); boks.appendChild(v); var p = v.play && v.play(); if (p && p.catch) p.catch(function () {});
    }, 4500);
  }
  function kinoHTML(l, o) {
    o = o || {}; if (!l.length) return "";
    return '<div class="tv-kino" data-kino><div class="tv-scene"><div class="tv-skjerm" data-kino-skjerm></div><div class="tv-info" data-kino-info></div></div>' +
      '<aside class="tv-liste" aria-label="Neste videoer"><div class="tv-liste-hode"><b>' + esc(o.tittel || "Neste") + "</b><small>" + l.length + (l.length === 1 ? " video" : " videoer") + '</small></div><div class="tv-liste-rull">' +
      l.map(function (v, i) {
        var y = ytId(v.url); if (!y) return "";
        return '<button type="button" class="tv-li" data-kino-id="' + v.id + '"><span class="tv-li-bilde" style="background-image:url(https://i.ytimg.com/vi/' + esc(y) + '/mqdefault.jpg)"><span>' + (i + 1) + "</span></span>" +
          '<span class="tv-li-tekst"><b>' + esc(v.tittel) + "</b><small>" + esc(v.type ? TV_TYPE[v.type] : TV_KAT[v.kategori] || "") + (v.alder ? " · " + esc(TV_ALDER[v.alder]) : "") + "</small></span></button>";
      }).join("") + "</div></aside></div>";
  }
  function kinoStart(kino, l, navn, o) {
    if (!kino) return; o = o || {};
    kino._l = l; kino._navn = navn || {}; kino._merke = o.merke || {};
    kinoVis(kino, o.forst || l[0], false);
  }
  function kinoVis(kino, v, spill) {
    if (!kino || !v) return; kino._v = v;
    var y = ytId(v.url), sk = $("[data-kino-skjerm]", kino), hvem = kino._navn[v.spiller || v.bruker], lagret = tvLagret().indexOf(v.id) >= 0;
    sk.innerHTML = spill
      ? '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(y) + '?autoplay=1&rel=0&modestbranding=1" title="' + esc(v.tittel) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'
      : '<button type="button" class="tv-stor" data-kino-play style="background-image:url(https://i.ytimg.com/vi/' + esc(y) + '/hqdefault.jpg)" aria-label="Spill av: ' + esc(v.tittel) + '"><span class="tv-play" aria-hidden="true">▶</span></button>';
    var klubb = v.klubb_id ? klubbNavnId(v.klubb_id) : "", merke = kino._merke[v.id];
    $("[data-kino-info]", kino).innerHTML = (merke ? '<span class="tv-dagmerke">' + esc(merke) + "</span>" : "") +
      '<a class="tv-kat" href="fotball-tv.html#kat=' + esc(v.kategori) + '">' + esc(TV_KAT[v.kategori] || "") + (v.type ? " · " + esc(TV_TYPE[v.type]) : "") + (v.alder ? " · " + esc(TV_ALDER[v.alder]) : "") + "</a>" +
      "<h2>" + esc(v.tittel) + "</h2>" + (v.tekst ? "<p>" + esc(v.tekst) + "</p>" : "") +
      '<div class="tv-info-bunn"><small>' + (hvem ? '<a href="profil.html?id=' + esc(v.spiller || v.bruker) + '">' + esc(hvem) + "</a>" : "") + (hvem && klubb ? " · " : "") + (klubb ? '<a href="arkiv-' + esc(v.klubb_id) + '.html">' + esc(klubb) + "</a>" : "") + "</small>" +
      '<div class="tv-handling"><button type="button" data-tvlagre="' + v.id + '" aria-pressed="' + lagret + '">' + (lagret ? "★ Lagret" : "☆ Lagre") + '</button><button type="button" data-tvdel="' + v.id + '" data-tittel="' + esc(v.tittel) + '">🔗 Del</button>' + (tvKanFjerne(v) ? '<button type="button" data-tvfjern="' + v.id + '">🗑 Fjern</button>' : "") + "</div></div>";
    $$("[data-kino-id]", kino).forEach(function (b) {
      var p = +b.dataset.kinoId === v.id; b.setAttribute("aria-current", p);
      if (p) { var r = b.parentNode; if (b.offsetTop < r.scrollTop || b.offsetTop + b.offsetHeight > r.scrollTop + r.clientHeight) r.scrollTop = b.offsetTop - 6; }
    });
  }
  function koblYt(rot) {
    if (rot.dataset.tvkoblet) return; rot.dataset.tvkoblet = 1;
    rot.addEventListener("click", function (e) {
      var ki = e.target.closest("[data-kino-id]"), kp = e.target.closest("[data-kino-play]"), yt = e.target.closest("[data-yt]");
      if (ki || kp) {
        var kino = (ki || kp).closest("[data-kino]");
        var v = ki ? kino._l.filter(function (x) { return x.id === +ki.dataset.kinoId; })[0] : kino._v;
        kinoVis(kino, v, true);
        if (ki && innerWidth < 900) kino.scrollIntoView({ block: "start", behavior: "smooth" });
        return;
      }
      if (yt) {
        var k2 = $("[data-kino]", rot), v2 = k2 && k2._l ? k2._l.filter(function (x) { return x.id === +yt.dataset.vid; })[0] : null;
        if (v2) { kinoVis(k2, v2, true); k2.scrollIntoView({ block: "start", behavior: "smooth" }); }
        else spillYt(yt);
        return;
      }
      var l = e.target.closest("[data-tvlagre]"), d = e.target.closest("[data-tvdel]"), fj = e.target.closest("[data-tvfjern]");
      if (fj) {
        if (!fj.dataset.bekreft) { fj.dataset.bekreft = 1; fj.textContent = "Trykk igjen for å fjerne"; return; }
        fj.disabled = true;
        sb().then(function (k) { return k.from("fotball_video").delete().eq("id", fj.dataset.tvfjern); }).then(function (r) {
          if (r && r.error) { fj.textContent = feilTekst(r.error); return; }
          var kort = fj.closest(".tv-kino") || fj.closest(".tv-kort"); if (kort) { kort.style.opacity = ".35"; }
          fj.textContent = "✓ Fjernet";
          setTimeout(function () { location.reload(); }, 600);
        });
        return;
      }
      if (l) {
        var id = +l.dataset.tvlagre, ls = tvLagret(), i = ls.indexOf(id);
        if (i >= 0) ls.splice(i, 1); else ls.unshift(id); tvLagre(ls);
        $$('[data-tvlagre="' + id + '"]').forEach(function (b) { b.setAttribute("aria-pressed", i < 0); b.textContent = i < 0 ? "★ Lagret" : "☆ Lagre"; });
      }
      if (d) {
        var url = "https://livlagafotball.no/fotball-tv.html#v-" + d.dataset.tvdel, t = d.closest(".tv-kort"), tittel = d.dataset.tittel || (t ? $("b", t).textContent : "Akademi-TV");
        if (navigator.share) navigator.share({ title: tittel, url: url }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { d.textContent = "✓ Lenken er kopiert"; setTimeout(function () { d.textContent = "🔗 Del"; }, 2500); });
      }
    });
  }
  function spillYt(b) {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.yt + "?autoplay=1&rel=0";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = b.getAttribute("aria-label") || "Video"; f.className = "tv-iframe";
    b.replaceWith(f);
  }
  var TV_FELT = "id,bruker,spiller,url,tittel,tekst,kategori,type,alder,klubb_id,anbefalt,godkjent,spiller_ok,tid";
  async function hentVideo(filter) {
    var k = await sb(), q = k.from("fotball_video").select(TV_FELT).eq("godkjent", true).eq("spiller_ok", true).order("tid", { ascending: false }).limit(filter.grense || 60);
    if (filter.kategori) q = q.eq("kategori", filter.kategori);
    if (filter.spiller) q = q.eq("spiller", filter.spiller);
    if (filter.klubb) q = q.eq("klubb_id", filter.klubb);
    var r = await q; return r.data || [];
  }
  async function navnFor(l) {
    var ids = l.map(function (v) { return v.spiller || v.bruker; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
    if (!ids.length) return {};
    var k = await sb(), r = await k.from("fotball_profiler").select("bruker,navn").in("bruker", ids), m = {};
    (r.data || []).forEach(function (p) { m[p.bruker] = p.navn; }); return m;
  }
  function tvSkjema(id, kategorier, o) {
    o = o || {};
    return '<div class="pf-endre" id="' + id + '">' + (o.spillervalg ? '<label class="pf-felt">Spilleren<input id="' + id + '-spiller" list="' + id + '-spillere" placeholder="Skriv navnet på spilleren" autocomplete="off"><datalist id="' + id + '-spillere"></datalist></label>' : "") +
      '<label class="pf-felt">Lenke til YouTube<input id="' + id + '-url" inputmode="url" placeholder="https://www.youtube.com/watch?v=…"></label>' +
      '<label class="pf-felt">Tittel<input id="' + id + '-tittel" maxlength="80"></label>' +
      '<label class="pf-felt">Beskrivelse <small>(valgfritt)</small><textarea id="' + id + '-tekst" rows="2" maxlength="400"></textarea></label><div class="pf-rad">' +
      (kategorier ? '<label class="pf-felt">Kategori<select id="' + id + '-kat">' + kategorier.map(function (x) { return '<option value="' + x + '">' + esc(TV_KAT[x]) + "</option>"; }).join("") + "</select></label>" +
        '<label class="pf-felt">Alder<select id="' + id + '-alder"><option value="">Alle aldre</option><option value="barn">Barn</option><option value="ungdom">Ungdom</option><option value="voksen">Voksen</option></select></label>'
        : '<label class="pf-felt">Type<select id="' + id + '-type"><option value="highlight">Highlights</option><option value="trening">Trening</option><option value="kamp">Kamp</option></select></label>') + "</div>" +
      (o.anbefal ? '<label class="pf-sjekk"><input type="checkbox" id="' + id + '-anb"> Vis under «Anbefalt»</label>' : "") +
      '<button class="pf-knapp" type="button" id="' + id + '-send">' + esc(o.knapp || "Legg inn") + '</button><p class="pf-status" id="' + id + '-status" role="status"></p>' + (o.notis ? '<p class="pf-tom">' + o.notis + "</p>" : "") + "</div>";
  }
  async function tvSend(id, ekstra) {
    var st = $("#" + id + "-status"), url = $("#" + id + "-url").value.trim(), tittel = $("#" + id + "-tittel").value.trim();
    if (!ytId(url) || !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(url)) { status(st, "Lim inn en lenke til YouTube.", true); return false; }
    if (tittel.length < 2) { status(st, "Skriv en tittel.", true); return false; }
    var rad = Object.assign({ url: url.slice(0, 200), tittel: tittel, tekst: $("#" + id + "-tekst").value.trim() || null }, ekstra);
    if ($("#" + id + "-kat")) { rad.kategori = $("#" + id + "-kat").value; rad.alder = $("#" + id + "-alder").value || null; }
    if ($("#" + id + "-type")) rad.type = $("#" + id + "-type").value;
    var knapp = $("#" + id + "-send"); knapp.disabled = true; status(st, "Sender …");
    var k = await sb(), r = await k.from("fotball_video").insert(rad).select().single();
    knapp.disabled = false;
    if (r.error) { status(st, feilTekst(r.error), true); return false; }
    if ($("#" + id + "-anb") && $("#" + id + "-anb").checked && r.data) await k.from("fotball_video").update({ anbefalt: true }).eq("id", r.data.id);
    ["url", "tittel", "tekst", "spiller"].forEach(function (f) { var el = $("#" + id + "-" + f); if (el) el.value = ""; });
    return true;
  }
  async function siden_tv(rot) {
    var erAdmin = !!(meg && String(meg.email || "").toLowerCase() === TV_ADMIN);
    var kanForeslaa = !!(minProfil && minProfil.godkjent && ["trener", "leder", "klubb"].indexOf(minProfil.rolle) >= 0);
    var erSpiller = !!(minProfil && minProfil.rolle === "spiller");
    rot.classList.add("tv-side");
    if (!$("#tv-font")) { var fl = document.createElement("link"); fl.id = "tv-font"; fl.rel = "stylesheet"; fl.href = "https://fonts.googleapis.com/css2?family=Mona+Sans:wght@500..900&display=swap"; document.head.appendChild(fl); }
    rot.innerHTML = '<div class="tv-helt">' + tvBakgrunn() + '<div class="pf-wrap tv-helt-inn"><div class="glass tv-glass"><span class="tv-eyebrow">Liv Laga Fotball · Akademi-TV</span><h1>Akademi-TV</h1>' +
      "<p>Ballkontroll, førstetouch, pasninger, finter og selvtillit med ball.</p>" +
      '<div class="tv-helt-bunn"><span class="tv-pille" id="tv-antall">Videoer</span><span class="tv-pille">Coerver Coaching</span><span class="tv-pille">Gratis</span><a class="tv-legg" href="#del">＋ Legg inn video</a></div></div></div></div>' +
      '<div class="pf-wrap tv-kinowrap"><div id="tv-kinoplass"><div class="tv-kino tv-laster"></div></div></div>' +
      '<div class="tv-filter"><div class="pf-wrap"><nav class="tv-chips" aria-label="Kategorier"><button type="button" data-tvkat="" aria-pressed="true">Alle</button>' +
      TV_REKKE.map(function (x) { return '<button type="button" data-tvkat="' + x + '" aria-pressed="false">' + esc(TV_KAT[x]) + "</button>"; }).join("") +
      '<button type="button" data-tvkat="spiller" aria-pressed="false">Fra spillerne</button><button type="button" data-tvkat="lagret" aria-pressed="false">★ Min treningsliste</button></nav>' +
      '<div class="tv-sok"><input type="search" id="tv-sok" placeholder="Søk i videoene" aria-label="Søk i videoene"><select id="tv-alder" aria-label="Alder"><option value="">Alle aldre</option><option value="barn">Barn</option><option value="ungdom">Ungdom</option><option value="voksen">Voksen</option></select></div></div></div>' +
      '<div class="pf-wrap"><div id="tv-innhold"></div>' +
      '<section class="pf-boks tv-del" id="del"><h2>Legg inn video</h2><div id="tv-skjema"></div><div id="tv-mine"></div></section>' +
      '<p class="tv-om">Øvelsene er fra <a href="https://www.youtube.com/@PlayGreatSoccer/videos" target="_blank" rel="noopener">Coerver Coaching på YouTube</a> og er på engelsk. Liv Laga lagrer ingen videofiler. Alt ligger på YouTube, og vi viser bare videoer som er offentlige der. Ser du noe som ikke hører hjemme her? <a href="mailto:livlagaasker@gmail.com?subject=Akademi-TV">Si fra</a>.</p></div>';
    bgVakt(rot.querySelector(".tv-bg"));
    var alle = []; try { alle = await hentVideo({ grense: 400 }); } catch (e) {}
    if ($("#tv-antall")) $("#tv-antall").textContent = alle.length + " videoer";
    var navn = await navnFor(alle).catch(function () { return {}; });
    var kat = "", alder = "", sok = "";
    function filtrert(kt) {
      var ls = tvLagret();
      return alle.filter(function (v) {
        if (kt === "lagret") { if (ls.indexOf(v.id) < 0) return false; } else if (kt && v.kategori !== kt) return false;
        if (alder && v.alder && v.alder !== alder) return false;
        if (sok && (v.tittel + " " + (v.tekst || "") + " " + (TV_KAT[v.kategori] || "")).toLowerCase().indexOf(sok) < 0) return false;
        return true;
      });
    }
    function rad(l, kl) { return '<div class="' + (kl || "tv-grid") + '">' + l.map(function (v) { return tvKortHTML(v, navn); }).join("") + "</div>"; }
    var dagensId = null;
    function vis(forst) {
      $$("[data-tvkat]", rot).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tvkat === kat); });
      var inn = $("#tv-innhold"), kp = $("#tv-kinoplass"), h = "", kh = "", kinoL = [], merke = {};
      if (kat || sok) {
        kinoL = filtrert(kat);
        kh = '<div class="tv-sidehode"><span class="tv-eyebrow">' + esc(kat === "lagret" ? "Lagret på denne enheten" : sok ? "Søk" : "Kategori") + "</span><h2>" + esc(kat === "lagret" ? "Min treningsliste" : kat ? TV_KAT[kat] : sok) + "</h2><p>" + kinoL.length + (kinoL.length === 1 ? " video" : " videoer") + "</p></div>" +
          (kinoL.length ? kinoHTML(kinoL, { tittel: kat === "lagret" ? "Treningslista" : "Neste" }) : '<p class="pf-tom tv-tom">' + (kat === "lagret" ? "Trykk ☆ Lagre på en video, så havner den her." : "Ingen videoer her ennå.") + "</p>");
        if (kinoL.length > 1) h = '<section class="tv-seksjon"><div class="tv-hode"><h2>Alle i ' + esc(kat === "lagret" ? "treningslista" : kat ? TV_KAT[kat].toLowerCase() : "søket") + "</h2></div>" + rad(kinoL) + "</section>";
      } else {
        var alleF = filtrert("");
        var ov = alleF.filter(function (v) { return TV_OVELSE.indexOf(v.kategori) >= 0; }).sort(function (a, b) { return a.id - b.id; });
        var dag = Math.floor(Date.now() / 864e5), dagens = ov.length ? ov[dag % ov.length] : null;
        var anb = alleF.filter(function (v) { return v.anbefalt && (!dagens || v.id !== dagens.id); });
        dagensId = dagens ? dagens.id : null;
        kinoL = (dagens ? [dagens] : []).concat(anb).concat(alleF.filter(function (v) { return !v.anbefalt && (!dagens || v.id !== dagens.id); }));
        if (dagens) merke[dagens.id] = "Dagens øvelse";
        anb.forEach(function (v) { merke[v.id] = "Anbefalt"; });
        kh = kinoHTML(kinoL, { tittel: "Neste" });
        TV_REKKE.concat(["spiller"]).forEach(function (x) {
          var l = filtrert(x); if (!l.length) return;
          h += '<section class="tv-seksjon"><div class="tv-hode"><h2>' + esc(TV_KAT[x]) + '</h2><button type="button" class="tv-alle" data-tvkat="' + x + '">' + (l.length > 1 ? "Se alle " + l.length + " →" : "Åpne →") + "</button></div>" + rad(l, "tv-strip") + "</section>";
        });
        if (!kinoL.length) kh = '<p class="pf-tom tv-tom">Ingen videoer ennå.</p>';
      }
      kp.innerHTML = kh; inn.innerHTML = h; koblYt(rot);
      kinoStart($("[data-kino]", kp), kinoL, navn, { merke: merke, forst: forst });
    }
    function fraHash() {
      var m = location.hash.match(/^#kat=([a-z]+)/); if (m) { kat = TV_KAT[m[1]] || m[1] === "lagret" ? m[1] : ""; vis(); $("#tv-kinoplass").scrollIntoView({ block: "start" }); return; }
      var v = location.hash.match(/^#v-(\d+)/);
      if (v) {
        var x = alle.filter(function (y) { return y.id === +v[1]; })[0];
        if (x) { kat = x.kategori; vis(x); var k = $("[data-kino]"); if (k) k.scrollIntoView({ block: "start" }); }
      }
    }
    rot.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tvkat]"); if (!b) return;
      kat = b.dataset.tvkat; history.replaceState(null, "", kat ? "#kat=" + kat : location.pathname); vis();
      if (b.classList.contains("tv-alle")) $("#tv-kinoplass").scrollIntoView({ block: "start" });
    });
    var tid; $("#tv-sok").addEventListener("input", function () { var s = this; clearTimeout(tid); tid = setTimeout(function () { sok = s.value.trim().toLowerCase(); vis(); }, 200); });
    $("#tv-alder").addEventListener("change", function () { alder = this.value; vis(); });
    $$(".tv-chips [data-tvkat]", rot).forEach(function (b) { var k = b.dataset.tvkat; if (k && k !== "lagret" && !alle.some(function (v) { return v.kategori === k; })) b.hidden = true; });
    vis(); fraHash(); window.addEventListener("hashchange", fraHash);
    // Legg inn video
    var sk = $("#tv-skjema");
    if (!meg || !minProfil) {
      sk.innerHTML = '<p class="pf-tom">Logg inn for å bygge videoprofilen din – highlights, trening og kamp. Trenere og klubber kan foreslå øvelser og videoer til spillerne sine.</p><a class="pf-knapp" href="hjem.html?neste=' + encodeURIComponent("fotball-tv.html#del") + '">Logg inn</a>';
      return;
    }
    var faner = [];
    if (erAdmin) faner.push(["adm", "Ny video i Akademi-TV"]);
    if (erSpiller) faner.push(["meg", "Min videoprofil"]);
    if (kanForeslaa) faner.push(["ovelse", "Legg inn en øvelse"], ["tilspiller", "Video til en spiller"]);
    if (!erAdmin && !kanForeslaa && !erSpiller) faner.push(["meg", "Min videoprofil"]);
    sk.innerHTML = (faner.length > 1 ? '<div class="tv-faner" role="tablist">' + faner.map(function (f, i) { return '<button type="button" role="tab" data-tvfane="' + f[0] + '" aria-selected="' + (i === 0) + '">' + esc(f[1]) + "</button>"; }).join("") + "</div>" : "") +
      faner.map(function (f, i) {
        var h = f[0] === "adm" ? tvSkjema("tvadm", TV_REKKE, { anbefal: true, knapp: "Legg inn", notis: "Vises med en gang." })
          : f[0] === "meg" ? tvSkjema("tvmeg", null, { knapp: "Legg til i videoprofilen", notis: "Highlights, trening og kamp fra YouTube vises på profilen din med en gang. Del bare videoer du har lov til å dele." })
          : f[0] === "ovelse" ? tvSkjema("tvov", TV_REKKE, { knapp: "Legg inn øvelsen", notis: "Øvelsen vises i Akademi-TV med en gang. Del bare videoer du har lov til å dele." })
          : tvSkjema("tvsp", null, { spillervalg: true, knapp: "Send til spilleren", notis: "Spilleren får forslaget og bestemmer selv. Videoen vises på profilen når spilleren har sagt ja." });
        return '<div data-tvpanel="' + f[0] + '"' + (i ? " hidden" : "") + ">" + h + "</div>";
      }).join("");
    $$("[data-tvfane]", sk).forEach(function (b) { b.addEventListener("click", function () {
      $$("[data-tvfane]", sk).forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $$("[data-tvpanel]", sk).forEach(function (p) { p.hidden = p.dataset.tvpanel !== b.dataset.tvfane; });
    }); });
    var k = await sb(), spillere = {};
    if ($("#tvsp-spiller")) {
      var rs = await k.from("fotball_profiler").select("bruker,navn,klubb").eq("rolle", "spiller").eq("godkjent", true).order("navn").limit(1000);
      $("#tvsp-spillere").innerHTML = (rs.data || []).map(function (p) { var t = p.navn + (p.klubb ? " – " + p.klubb : ""); spillere[t] = p.bruker; return '<option value="' + esc(t) + '">'; }).join("");
    }
    async function mine() {
      var r = await k.from("fotball_video").select(TV_FELT).eq("bruker", meg.id).order("tid", { ascending: false }).limit(100);
      var l = r.data || [];
      $("#tv-mine").innerHTML = l.length ? "<h3>Det du har lagt inn</h3>" + l.map(function (v) {
        var st = v.spiller_ok === false ? "Venter på spilleren" : !v.godkjent ? "Venter på Liv Laga" : "Vises";
        return '<div class="pf-minesok"><span><b>' + esc(v.tittel) + "</b> · " + esc(TV_KAT[v.kategori] || "") + " · " + st + '</span><button class="pf-knapp lys liten" type="button" data-tvslett="' + v.id + '">Slett</button></div>';
      }).join("") : "";
      $$("[data-tvslett]", $("#tv-mine")).forEach(function (b) { b.addEventListener("click", async function () {
        if (!b.dataset.bekreft) { b.dataset.bekreft = 1; b.textContent = "Trykk igjen"; return; }
        await k.from("fotball_video").delete().eq("id", b.dataset.tvslett); mine();
      }); });
    }
    mine();
    function kobl(id, ekstra, ok) {
      var knapp = $("#" + id + "-send"); if (!knapp) return;
      knapp.addEventListener("click", async function () {
        var e = ekstra(); if (!e) return;
        if (await tvSend(id, e)) { status($("#" + id + "-status"), ok); mine(); if (id !== "tvsp") { alle = await hentVideo({ grense: 400 }); navn = await navnFor(alle).catch(function () { return navn; }); vis(); } }
      });
    }
    kobl("tvadm", function () { return {}; }, "✓ Lagt inn og vises i Akademi-TV.");
    kobl("tvmeg", function () { return { kategori: "spiller", spiller: meg.id, klubb_id: minProfil.klubb_id || klubbId(minProfil.klubb) || null }; }, "✓ Videoen ligger nå på profilen din.");
    kobl("tvov", function () { return {}; }, "✓ Øvelsen ligger nå i Akademi-TV.");
    kobl("tvsp", function () {
      var id = spillere[$("#tvsp-spiller").value]; if (!id) { status($("#tvsp-status"), "Velg spilleren fra lista.", true); return null; }
      return { kategori: "spiller", spiller: id, klubb_id: minProfil.klubb_id || klubbId(minProfil.klubb) || null };
    }, "✓ Sendt. Spilleren bestemmer selv om videoen skal vises.");
  }
  // Videoprofilen på en spillerprofil (highlights, trening, kamp) + forslag fra klubben som venter på spilleren
  async function profilVideoer(rot, p, egen) {
    var b = $("#pf-tv", rot); if (!b) return;
    var l = [], forslag = [], k;
    try {
      k = await sb();
      var q = k.from("fotball_video").select(TV_FELT).eq("spiller", p.bruker).eq("kategori", "spiller").order("tid", { ascending: false });
      if (!egen) q = q.eq("godkjent", true).eq("spiller_ok", true);
      var alle = (await q).data || [];
      l = alle.filter(function (v) { return v.spiller_ok !== false; });
      forslag = egen ? alle.filter(function (v) { return v.spiller_ok === false; }) : [];
    } catch (e) {}
    if (!l.length && !forslag.length && !egen) { b.hidden = true; return; }
    var navn = forslag.length ? await profiler(forslag.map(function (v) { return v.bruker; })).then(function () { var m = {}; forslag.forEach(function (v) { m[v.bruker] = (profilCache[v.bruker] || {}).navn || "En trener"; }); return m; }).catch(function () { return {}; }) : {};
    var rek = { highlight: 0, kamp: 1, trening: 2 };
    var kinoL = l.slice().sort(function (x, y) { return (rek[x.type] || 0) - (rek[y.type] || 0); });
    b.innerHTML = '<h2>Videoprofil <a href="fotball-tv.html">Akademi-TV</a></h2>' +
      (forslag.length ? '<div class="tv-forslag" id="tv-forslag"><h3>Forslag til videoprofilen din (' + forslag.length + ")</h3><p class=\"pf-tom\">Du bestemmer selv. Ingenting vises før du sier ja.</p><div class=\"tv-grid\">" + forslag.map(function (v) {
        return '<div class="tv-forslagrad">' + tvKortHTML(v, {}, { utenKat: true, utenHandling: true }) + '<p class="pf-tom">Fra ' + esc(navn[v.bruker] || "en trener") + '</p><div class="pf-handling"><button class="pf-knapp liten" type="button" data-tvgodta="' + v.id + '">Ja, vis på profilen min</button><button class="pf-knapp lys liten" type="button" data-tvavsla="' + v.id + '">Nei takk</button></div></div>';
      }).join("") + "</div></div>" : "") +
      (kinoL.length ? kinoHTML(kinoL, { tittel: "Highlights, kamp og trening" }) : '<p class="pf-tom">' + (egen ? "Legg inn highlights, trening og kamp fra YouTube." : "") + "</p>") +
      (egen ? '<a class="pf-knapp lys liten" href="fotball-tv.html#del">＋ Legg til video</a>' : "");
    kinoStart($("[data-kino]", b), kinoL, {}, {});
    b.hidden = false; koblYt(b);
    if (location.hash === "#tv-forslag" && $("#tv-forslag")) $("#tv-forslag").scrollIntoView({ block: "start" });
    $$("[data-tvgodta],[data-tvavsla]", b).forEach(function (x) { x.addEventListener("click", async function () {
      x.disabled = true;
      var r = x.dataset.tvgodta ? await k.from("fotball_video").update({ spiller_ok: true }).eq("id", x.dataset.tvgodta) : await k.from("fotball_video").delete().eq("id", x.dataset.tvavsla);
      if (r.error) { x.textContent = feilTekst(r.error); x.disabled = false; return; }
      profilVideoer(rot, p, egen);
    }); });
  }
  // Varsel på Hjem når en trener eller klubb har foreslått en video
  async function tvForslagVarsel(el) {
    if (!el || !meg) return;
    try {
      var k = await sb(), r = await k.from("fotball_video").select("id").eq("spiller", meg.id).eq("spiller_ok", false);
      var n = (r.data || []).length; if (!n) return;
      el.innerHTML = '<a class="pf-venter tv-varsel" href="profil.html#tv-forslag">▶ <b>' + (n === 1 ? "Du har fått et videoforslag" : "Du har fått " + n + " videoforslag") + "</b> fra en trener eller klubb. Du bestemmer selv om det skal vises på profilen din ›</a>";
      el.hidden = false;
    } catch (e) {}
  }
  // Videoer fra klubben på klubbsiden
  async function klubbVideoer(rot, kid) {
    var b = $("[data-klubb-tv]", rot); if (!b) return;
    var l = []; try { l = await hentVideo({ klubb: kid, grense: 12 }); } catch (e) {}
    if (!l.length) return;
    var navn = await navnFor(l).catch(function () { return {}; });
    b.innerHTML = '<h3>Videoer fra ' + esc(klubbNavnId(kid)) + '</h3>' + kinoHTML(l, { tittel: "Klubbens videoer" }) + '<a class="ar-stall-kilde" href="fotball-tv.html">Mer på Akademi-TV ›</a>';
    b.hidden = false; koblYt(b); kinoStart($("[data-kino]", b), l, navn, {});
  }
  async function adminVideo(k) {
    var r = await k.from("fotball_video").select(TV_FELT).eq("godkjent", false).order("tid").limit(100), l = r.data || [];
    await profiler(l.map(function (v) { return v.bruker; }).concat(l.map(function (v) { return v.spiller; })).filter(Boolean)).catch(function () {});
    return '<div class="pf-boks"><h2>Videoer som venter (' + l.length + ') <a href="fotball-tv.html#del">Legg inn video</a></h2>' + (l.length ? '<div class="tv-grid">' + l.map(function (v) {
      var fra = (profilCache[v.bruker] || {}).navn || "?", til = v.spiller && v.spiller !== v.bruker ? (profilCache[v.spiller] || {}).navn || "?" : "";
      return '<div>' + tvKortHTML(v, {}, { utenHandling: true }) + '<p class="pf-tom" style="font-size:.8rem">Fra <a href="profil.html?id=' + esc(v.bruker) + '">' + esc(fra) + "</a>" + (til ? " til " + esc(til) + (v.spiller_ok ? " (har sagt ja)" : " (spilleren har ikke svart)") : "") + '</p><div class="pf-handling">' +
        '<button class="pf-knapp liten" data-tvja="' + v.id + '">Godkjenn</button><button class="pf-knapp lys liten" data-tvanb="' + v.id + '">Godkjenn og anbefal</button><button class="pf-knapp lys liten" data-tvnei="' + v.id + '" style="color:#b3261e">Slett</button></div></div>';
    }).join("") + "</div>" : '<p class="pf-tom">Ingen venter.</p>') + "</div>";
  }

  // ---------- Start ----------
  var SIDER = { hjem: siden_hjem, profil: siden_profil, spillere: siden_spillere, meldinger: siden_meldinger, admin: siden_admin, sok: siden_sok, tv: siden_tv };
  async function start() {
    var rot = document.getElementById("pf");
    var trengerSb = rot || harToken() || $("[data-grp]") || $("[data-stall]");
    kortUtkast();
    try { kortFinnDeg(); alleSpillere(); } catch (e) {}
    if (rot && lenkeInn(rot)) return;
    var fraGoogle = /access_token=|[?&]code=/.test(location.hash + location.search);
    if (!trengerSb && !fraGoogle) return;
    try { await hentMeg(); } catch (e) {
      if (rot) rot.innerHTML = '<div class="pf-wrap"><div class="pf-boks"><p class="pf-tom">' + esc(feilTekst(e)) + "</p></div></div>";
      return;
    }
    if (fraGoogle && meg) { var nn = null; try { nn = localStorage.getItem(NESTE); } catch (e) {} if (nn) { gaaVidere(); return; } history.replaceState(null, "", location.pathname); }
    if (meg) { telUleste(); setInterval(telUleste, 60000); if (!rot || rot.dataset.pf !== "hjem") { telVarsler(); setInterval(telVarsler, 120000); } }
    if (rot && SIDER[rot.dataset.pf]) {
      try { await SIDER[rot.dataset.pf](rot); }
      catch (e) { rot.innerHTML = '<div class="pf-wrap"><div class="pf-boks"><p class="pf-tom">' + esc(feilTekst(e)) + "</p></div></div>"; }
    }
    siden_grupper();
    siden_stall().catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.LLPF = { kortHTML: kortHTML };
})();
