/* Motion layer for the browsing pages (home, shop, product).
   The cart, checkout and the roastery view don't load this — a form
   you're halfway through paying on should never slide around.

   Rules it follows:
   - One clock. Lenis is driven from gsap.ticker, never its own raf,
     or scroll and animation drift apart and everything judders.
   - Nothing is hidden until this file has run and found GSAP alive.
     If the CDN is down the page is just the plain shop, fully readable.
   - prefers-reduced-motion means no smooth scroll, no reveals —
     the coffee simply sits there, which is what those folks asked for. */

(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 0.85 });

  /* ---------- smooth scroll ---------- */

  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // the "Help me pick" panel has its own scrollbar — keep Lenis out
  // of it, or the wheel gets stuck over the chat log
  document.querySelectorAll('.chat-panel, .chat-log').forEach(function (el) {
    el.setAttribute('data-lenis-prevent', '');
  });

  /* ---------- photo frames ---------- */

  // Wrap a framed photo's img so the scale and drift stay inside the
  // kraft frame instead of spilling over the page.
  function wrapPhoto(img) {
    var wrap = document.createElement('span');
    wrap.className = 'ph-clip';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    return wrap;
  }

  /* ---------- hero ---------- */

  // Split the headline into lines and wrap each in a mask, so the lines
  // can rise up from behind it. Words stay identical — the orange
  // "Tuesdays & Fridays" span keeps its colour — and the h1 keeps its
  // full text as an aria-label for screen readers.
  function splitToLines(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);

    var words = [];
    function collect(nodeText, stamped) {
      nodeText.split(/\s+/).forEach(function (w) {
        if (!w) return;
        var s = document.createElement('span');
        s.className = stamped ? 'w-word stamp' : 'w-word';
        s.textContent = w;
        words.push(s);
      });
    }
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) collect(node.textContent, false);
      else if (node.nodeType === 1) collect(node.textContent, node.classList.contains('stamp'));
    });

    el.innerHTML = '';
    words.forEach(function (s) {
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
    });

    // group the words into the lines they actually landed on
    var lines = [], line = [], top = null;
    words.forEach(function (s) {
      if (top === null || Math.abs(s.offsetTop - top) <= 2) {
        line.push(s);
      } else {
        lines.push(line);
        line = [s];
      }
      top = s.offsetTop;
    });
    if (line.length) lines.push(line);

    el.innerHTML = '';
    return lines.map(function (lineWords) {
      var mask = document.createElement('span');
      mask.className = 'w-mask';
      mask.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.className = 'w-inner';
      lineWords.forEach(function (s, i) {
        if (i) inner.appendChild(document.createTextNode(' '));
        inner.appendChild(s);
      });
      mask.appendChild(inner);
      el.appendChild(mask);
      return inner;
    });
  }

  var heroH1 = document.querySelector('.hero h1');
  var heroPhoto = document.querySelector('.hero-photo');
  var heroCopy = document.querySelector('.hero .wrap > div');
  var heroRest = heroCopy ? heroCopy.querySelectorAll(':scope > *:not(h1)') : [];

  if (heroRest.length) {
    gsap.set(heroRest, { opacity: 0, y: 22 });
    gsap.to(heroRest, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, delay: 0.35 });
  }

  if (heroPhoto) {
    var heroImg = heroPhoto.querySelector('img');
    if (heroImg) wrapPhoto(heroImg);
    gsap.fromTo(heroPhoto,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.out', delay: 0.15 });
    if (heroImg) {
      gsap.fromTo(heroImg, { scale: 1.18 }, { scale: 1, duration: 1.2, ease: 'expo.out', delay: 0.15 });
    }
  }

  if (heroH1) {
    // hide it until the split is ready so it doesn't flash unsplit first;
    // fonts change line breaks, so split after they've loaded
    gsap.set(heroH1, { opacity: 0 });
    var splitDone = false;
    var runSplit = function () {
      if (splitDone) return;
      splitDone = true;
      var inners = splitToLines(heroH1);
      gsap.set(heroH1, { opacity: 1 });
      gsap.fromTo(inners,
        { yPercent: 115 },
        { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.04 });
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runSplit);
      setTimeout(runSplit, 900); // fonts.ready is reliable, but never gate the headline on it
    } else {
      runSplit();
    }
  }

  /* ---------- section reveals ---------- */

  // Everything animated registers here first, so a block and its children
  // never get two animations stacked on top of each other.
  var claimed = new Set();
  function claim(el) {
    if (claimed.has(el)) return false;
    claimed.add(el);
    return true;
  }
  function insideClaimed(el) {
    var found = false;
    claimed.forEach(function (c) { if (c !== el && c.contains(el)) found = true; });
    return found;
  }
  function hasClaimedInside(el) {
    var found = false;
    claimed.forEach(function (c) { if (c !== el && el.contains(c)) found = true; });
    return found;
  }

  var HIDDEN = { opacity: 0, y: 30 };

  // grouped things — the coffee cards, the inbox quotes, the bands —
  // rise together with a small stagger rather than one lonely fade each
  var groups = [
    { box: '#featured', item: '.card' },
    { box: '#grid', item: '.card' },
    { box: '.quotes', item: 'blockquote' },
    { box: '.story-beats', item: '.beat' },
    { box: '.stats', item: '.stat' },
    { box: '.roast-band .wrap', item: ':scope > *' },
    { box: '.sub-band .wrap', item: ':scope > *' }
  ];
  groups.forEach(function (g) {
    document.querySelectorAll(g.box).forEach(function (box) {
      var items = Array.prototype.filter.call(box.querySelectorAll(g.item), claim);
      if (!items.length) return;
      gsap.set(items, HIDDEN);
      ScrollTrigger.batch(items, {
        start: 'top 80%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 });
        }
      });
    });
  });

  // everything else — section heads, the freshness note — fades up
  // on its own as it arrives
  var singles = [];
  // the collage fades in as one piece — its photos carry hand-set tilts
  // in the CSS, and a per-photo transform from GSAP would wipe them out
  ['.section-head', '.batch-note', '.collage'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (claimed.has(el) || insideClaimed(el) || hasClaimedInside(el)) return;
      claim(el);
      singles.push(el);
    });
  });
  singles.forEach(function (el) {
    gsap.set(el, HIDDEN);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      once: true,
      onEnter: function () { gsap.to(el, { opacity: 1, y: 0, duration: 0.85 }); }
    });
  });

  /* ---------- story collage parallax ---------- */

  // Each collage photo drifts at its own rate (data-drift on the figure)
  // as the story section passes — staggered, like the prints were pinned
  // up one at a time. The drift stays inside the kraft frame.
  document.querySelectorAll('.col-photo').forEach(function (fig) {
    var img = fig.querySelector('img');
    if (!img) return;
    wrapPhoto(img);
    var drift = parseFloat(fig.getAttribute('data-drift') || '6', 10);
    gsap.set(img, { scale: 1.18 });
    gsap.fromTo(img, { yPercent: -drift }, {
      yPercent: drift,
      ease: 'none',
      scrollTrigger: {
        trigger: fig.closest('.collage'),
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  /* ---------- product page ---------- */

  // The two columns walk in together on load — the page is short, so
  // there's nothing to scroll-trigger up top. The big photo then
  // drifts a little as you scroll past it, kept inside its frame.
  var product = document.getElementById('product');
  if (product && product.children.length) {
    var cols = product.querySelectorAll(':scope > *');
    gsap.set(cols, { opacity: 0, y: 26 });
    gsap.to(cols, { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, delay: 0.1 });

    var pimg = product.querySelector('.ph img');
    if (pimg) {
      wrapPhoto(pimg);
      gsap.set(pimg, { scale: 1.18 });
      gsap.fromTo(pimg, { yPercent: -8 }, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: product.querySelector('.ph'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    }
  }
})();
