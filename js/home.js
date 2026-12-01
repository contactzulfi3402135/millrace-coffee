// Home page bits that only live here: the inbox carousel and the FAQ.
// Plain DOM, no library — if this file fails to load, both still read
// fine as static content (the first email shows, the questions show).

(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- inbox carousel ---------- */

  var car = document.getElementById('inbox-carousel');
  if (car) {
    var slides = car.querySelectorAll('.slide');
    var count = document.getElementById('car-count');
    var idx = 0, timer = null;

    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
      if (count) count.textContent = (idx + 1) + ' of ' + slides.length;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      // reduced-motion folks get no auto-advance; the arrows still work
      if (reduced || slides.length < 2) return;
      timer = setInterval(function () { show(idx + 1); }, 6000);
    }

    document.getElementById('car-prev').addEventListener('click', function () { show(idx - 1); start(); });
    document.getElementById('car-next').addEventListener('click', function () { show(idx + 1); start(); });
    car.addEventListener('mouseenter', stop);
    car.addEventListener('mouseleave', start);
    car.addEventListener('focusin', stop);
    car.addEventListener('focusout', start);
    start();
  }

  /* ---------- faq accordion ---------- */

  var faq = document.getElementById('faq');
  if (faq) {
    var items = faq.querySelectorAll('.faq-item');
    items.forEach(function (item) {
      var btn = item.querySelector('.faq-q');
      btn.addEventListener('click', function () {
        var opening = !item.classList.contains('open');
        items.forEach(function (other) {
          other.classList.remove('open');
          other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        });
        if (opening) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }
})();
