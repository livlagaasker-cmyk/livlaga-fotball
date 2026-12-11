/* Liv Laga Fotball – levende titler.
   .fly-tittel: ordene flyr inn raskt, ett og ett, og gjentar seg rolig.
   .hand-ord: utvalgte ord skrives fram med håndskrift, mens resten står i ro.
   Ved «Reduser bevegelse» står alt stille og ferdig. */
(function () {
  var rolig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rolig) return;
  function gjenta(el, klasse, hvert) {
    el.classList.add(klasse.replace("-pa", "-klar"));
    requestAnimationFrame(function () { el.classList.add(klasse); });
    setInterval(function () {
      el.classList.remove(klasse);
      void el.offsetWidth;
      el.classList.add(klasse);
    }, hvert);
  }
  function kjor() {
    document.querySelectorAll(".fly-tittel").forEach(function (el) { gjenta(el, "fly-pa", 9000); });
    document.querySelectorAll(".hand-linje").forEach(function (el) { gjenta(el, "hand-pa", 8000); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kjor);
  else kjor();
})();
