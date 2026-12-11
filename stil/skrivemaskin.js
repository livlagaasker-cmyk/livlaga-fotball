/* Liv Laga Fotball – overskrifter som skrives bokstav for bokstav, som på en skrivemaskin, om og om igjen.
   Bruk: <h1 data-skriv>Tekst</h1>. Hele teksten står i plassholderen, så siden ikke hopper.
   Ved «Reduser bevegelse» står teksten ferdig skrevet. */
(function () {
  var rolig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function start(el) {
    var tekst = el.textContent.replace(/\s+/g, " ").trim();
    if (!tekst) return;
    el.setAttribute("aria-label", tekst);
    el.classList.add("skriv");
    el.innerHTML = "";
    var plass = document.createElement("span");
    plass.className = "skriv-plass";
    plass.setAttribute("aria-hidden", "true");
    plass.textContent = tekst;
    var ut = document.createElement("span");
    ut.className = "skriv-ut";
    ut.setAttribute("aria-hidden", "true");
    var skrevet = document.createElement("span");
    var markor = document.createElement("span");
    markor.className = "skriv-markor";
    ut.appendChild(skrevet);
    ut.appendChild(markor);
    el.appendChild(plass);
    el.appendChild(ut);
    if (rolig) { skrevet.textContent = tekst; return; }
    var fart = parseFloat(el.getAttribute("data-skriv-fart") || "1") || 1;
    var i = 0;
    function neste() {
      if (i <= tekst.length) {
        skrevet.textContent = tekst.slice(0, i);
        var t = tekst.charAt(i - 1);
        i++;
        var vent = 85 + Math.random() * 70;
        if (t === " ") vent += 60;
        if (t === "." || t === ",") vent += 380;
        setTimeout(neste, vent / fart);
      } else {
        setTimeout(function () {
          el.classList.add("skriv-blekner");
          setTimeout(function () {
            skrevet.textContent = "";
            el.classList.remove("skriv-blekner");
            i = 0;
            setTimeout(neste, 500);
          }, 600);
        }, 3800);
      }
    }
    setTimeout(neste, 500);
  }
  function kjor() { document.querySelectorAll("[data-skriv]").forEach(start); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kjor);
  else kjor();
})();
