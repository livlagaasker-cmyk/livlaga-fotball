// Ja/Nei under kronikkene: anonyme svar med prosent (Liv Lagas Supabase)
(function () {
  var URL = "https://bukohtyltelhyjbcfopm.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable_8GkD3rU5CqvxOcE0OE9TAA_3JE1zeov";
  function rpc(navn, data) {
    return fetch(URL + navn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw r; return r.json(); });
  }
  function lagre(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function hent(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var nokkel = hent("llf.avst.nokkel");
  if (!nokkel) {
    nokkel = "";
    for (var i = 0; i < 24; i++) nokkel += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
    lagre("llf.avst.nokkel", nokkel);
  }
  document.querySelectorAll("[data-avst]").forEach(function (liste) {
    var sak = liste.getAttribute("data-avst");
    var tall = {};
    function vis(li) {
      var nr = li.getAttribute("data-nr");
      var mitt = hent("llf.avst." + sak + "." + nr);
      li.querySelectorAll("button").forEach(function (b) {
        var valgt = b.getAttribute("data-svar") === mitt;
        b.classList.toggle("valgt", valgt);
        b.setAttribute("aria-pressed", valgt ? "true" : "false");
      });
      if (!mitt) return;
      var t = tall[nr] || { ja: 0, nei: 0 };
      var sum = t.ja + t.nei;
      var ja = sum ? Math.round(t.ja * 100 / sum) : (mitt === "ja" ? 100 : 0);
      var res = li.querySelector(".jn-resultat");
      res.hidden = false;
      res.querySelector(".jn-ja").style.width = ja + "%";
      res.querySelector(".jn-tall").textContent = "Ja " + ja + " % · Nei " + (100 - ja) + " %" + (sum ? " · " + sum + (sum === 1 ? " svar" : " svar") : "");
    }
    function oppdater(rader) {
      tall = {};
      (rader || []).forEach(function (r) { tall[r.nr] = { ja: +r.ja, nei: +r.nei }; });
      liste.querySelectorAll("li.jn").forEach(vis);
    }
    rpc("fotball_avstemning_tall", { p_sak: sak }).then(oppdater).catch(function () { oppdater([]); });
    liste.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-svar]");
      if (!b) return;
      var li = b.closest("li.jn"), nr = li.getAttribute("data-nr"), svar = b.getAttribute("data-svar");
      lagre("llf.avst." + sak + "." + nr, svar);
      vis(li);
      rpc("fotball_stem", { p_sak: sak, p_nr: +nr, p_svar: svar === "ja", p_nokkel: nokkel })
        .then(oppdater).catch(function () {});
    });
  });
})();
