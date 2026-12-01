/* Motion layer for the browsing pages (home, shop, product).
   The cart, checkout and the roastery view don't load this — a form
   you're halfway through paying on should never slide around.

   One move: the bag tiles wipe in once as the grid scrolls, the way
   a shelf gets faced in the morning. 500ms, expo-out, then still.
   The hover turn lives in motion.css. The roast board is not
   animated — it's a board.

   The wipe runs through the Web Animations API on purpose: a tile
   that sat around with clip-path already applied would report
   itself as never intersecting (the clip empties its visible rect)
   and would swallow clicks even once "shown". Animating the clip
   only at the moment the tile arrives keeps the tile fully present
   — and clickable — before and after its half-second of theatre.

   prefers-reduced-motion means no wipe: the coffee simply sits
   there, which is what those folks asked for. */

(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  if (!('IntersectionObserver' in window)) return;

  var tiles = document.querySelectorAll('.bag-card');
  if (!tiles.length) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var tile = entry.target;
      io.unobserve(tile);
      if (tile.animate) {
        tile.animate(
          [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }],
          { duration: 500, easing: 'cubic-bezier(0.16,1,0.3,1)' }
        );
      }
    });
  }, { threshold: 0.12 });

  tiles.forEach(function (tile) { io.observe(tile); });
})();
