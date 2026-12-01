/* Motion layer for the browsing pages (home, shop, product).
   The cart, checkout and the roastery view don't load this — a form
   you're halfway through paying on should never slide around.

   One move: the bag tiles wipe in once as the grid scrolls, the way
   a shelf gets faced in the morning. 500ms, expo-out, then still.
   The hover turn lives in motion.css. The roast board is not
   animated — it's a board.

   Nothing is hidden until this file has run, so with JS off (or an
   old browser without IntersectionObserver) the page is just the
   plain shop, fully readable. prefers-reduced-motion means no wipe:
   the coffee simply sits there, which is what those folks asked for. */

(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  if (!('IntersectionObserver' in window)) return;

  var tiles = document.querySelectorAll('.bag-card');
  if (!tiles.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('wiped');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  tiles.forEach(function (tile) {
    tile.classList.add('wipe-armed');
    io.observe(tile);
  });
})();
