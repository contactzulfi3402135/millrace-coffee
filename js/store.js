// Millrace Coffee — catalog, cart, orders. Everything lives in localStorage;
// there's no backend, the shop is too small to bother with one.

var MILLRACE = (function () {

  var COFFEES = [
    {
      id: 'house', name: 'Millrace House Blend',
      origin: 'Brazil Cerrado + Colombia Huila', process: 'Natural / washed blend',
      altitude: '1,100–1,800 m', roast: 'Medium',
      notes: 'Milk chocolate, toasted hazelnut, a soft plum thing at the end.',
      blurb: 'The one we drink at the roastery. Built to taste good in a drip machine at 6am, not just in a cupping bowl.',
      price250: 16, price1kg: 54,
      img: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=900&q=80&auto=format&fit=crop',
      brew: ['espresso', 'filter', 'press'], flavour: ['chocolate', 'nutty'], caffeine: 'regular'
    },
    {
      id: 'guji', name: 'Ethiopia Guji',
      origin: 'Guji Zone, Ethiopia', process: 'Washed',
      altitude: '2,000–2,200 m', roast: 'Light',
      notes: 'White peach, bergamot, cane sugar. Floral, but not perfume-y.',
      blurb: 'Our lightest roast and the one that sells out first. If you brew pour-over and like bright coffee, start here.',
      price250: 21, price1kg: 72,
      img: 'https://images.unsplash.com/photo-1524350876685-274059332603?w=900&q=80&auto=format&fit=crop',
      brew: ['filter'], flavour: ['fruity', 'bright'], caffeine: 'regular'
    },
    {
      id: 'huila', name: 'Colombia Huila',
      origin: 'Huila, Colombia', process: 'Washed',
      altitude: '1,500–1,800 m', roast: 'Medium',
      notes: 'Panela, red apple, cocoa underneath everything.',
      blurb: 'Sweet and steady. The coffee we recommend when someone says "just give me something good" and means it.',
      price250: 18, price1kg: 62,
      img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=80&auto=format&fit=crop',
      brew: ['filter', 'press', 'espresso'], flavour: ['chocolate', 'bright'], caffeine: 'regular'
    },
    {
      id: 'sumatra', name: 'Sumatra Mandheling',
      origin: 'Lintong, Sumatra', process: 'Wet-hulled',
      altitude: '1,100–1,500 m', roast: 'Medium-dark',
      notes: 'Dark chocolate, cedar, a little pipe tobacco. Earthy and heavy in the cup.',
      blurb: 'The darkest we go, and we stop before second crack. If you like it ashy, this is not your roaster — no hard feelings.',
      price250: 18, price1kg: 62,
      img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=900&q=80&auto=format&fit=crop',
      brew: ['press', 'espresso'], flavour: ['earthy', 'chocolate'], caffeine: 'regular'
    },
    {
      id: 'nightshift', name: 'Night Shift Espresso',
      origin: 'Brazil + Ethiopia', process: 'Natural / washed blend',
      altitude: '1,200–2,100 m', roast: 'Medium',
      notes: 'Dark chocolate, molasses, black cherry in milk.',
      blurb: 'Pulled as a double it is syrupy and forgiving. Built for home machines that run a bit hot or a bit fast — most of them.',
      price250: 17, price1kg: 58,
      img: 'https://images.unsplash.com/photo-1512568400610-62da28bc8a13?w=900&q=80&auto=format&fit=crop',
      brew: ['espresso'], flavour: ['chocolate', 'fruity'], caffeine: 'regular'
    },
    {
      id: 'cerrado', name: 'Brazil Cerrado',
      origin: 'Cerrado Mineiro, Brazil', process: 'Natural',
      altitude: '900–1,250 m', roast: 'Medium',
      notes: 'Peanut brittle, milk chocolate, low acid. Hard to brew badly.',
      blurb: 'Low altitude, low drama. The bag we send to parents and office kitchens, and the one they reorder.',
      price250: 16, price1kg: 54,
      img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&q=80&auto=format&fit=crop',
      brew: ['espresso', 'press', 'filter'], flavour: ['nutty', 'chocolate'], caffeine: 'regular'
    },
    {
      id: 'nyeri', name: 'Kenya Nyeri AA — Seasonal',
      origin: 'Nyeri, Kenya', process: 'Washed, double soak',
      altitude: '1,600–1,950 m', roast: 'Light-medium',
      notes: 'Blackcurrant, grapefruit pith, brown sugar.',
      blurb: 'Small lot, 14 bags of green left when this page was written. When it is gone it is gone until next harvest.',
      price250: 22, price1kg: 76,
      img: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=900&q=80&auto=format&fit=crop',
      brew: ['filter'], flavour: ['fruity', 'bright'], caffeine: 'regular', seasonal: true
    },
    {
      id: 'decaf', name: 'Decaf — Colombia Sugarcane',
      origin: 'Huila, Colombia', process: 'Sugarcane EA decaf',
      altitude: '1,500–1,750 m', roast: 'Medium',
      notes: 'Milk chocolate, graham cracker, dried fig. Tastes like coffee, because it is.',
      blurb: 'Decaffeinated in Colombia at origin, not shipped around the world twice. Most people cannot tell, and we have tested this on smug friends.',
      price250: 17, price1kg: 58,
      img: 'https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=900&q=80&auto=format&fit=crop',
      brew: ['espresso', 'filter', 'press'], flavour: ['chocolate', 'nutty'], caffeine: 'decaf'
    }
  ];

  function coffee(id) {
    for (var i = 0; i < COFFEES.length; i++) if (COFFEES[i].id === id) return COFFEES[i];
    return null;
  }

  // the label fields printed on every bag — origin, process, altitude,
  // roast, straight from the catalogue entry. Typeset as ruled label
  // rows, not chips: this is the text off the bag itself.
  function specChips(c) {
    function row(k, v) { return '<span class="lf"><i>' + k + '</i><b>' + v + '</b></span>'; }
    return '<span class="label-fields">' +
      row('Origin', c.origin) +
      row('Process', c.process) +
      row('Altitude', c.altitude) +
      row('Roast', c.roast) + '</span>';
  }

  function price(c, size) { return size === '1kg' ? c.price1kg : c.price250; }

  // ---- roast days: Tuesday (2) and Friday (5) ----
  function lastRoast(from) {
    var d = new Date(from); d.setHours(0, 0, 0, 0);
    for (var i = 0; i < 7; i++) {
      var day = d.getDay();
      if (day === 2 || day === 5) return new Date(d);
      d.setDate(d.getDate() - 1);
    }
    return d;
  }
  function nextRoast(from) {
    var d = new Date(from); d.setHours(0, 0, 0, 0);
    for (var i = 0; i < 8; i++) {
      var day = d.getDay();
      if (day === 2 || day === 5) return new Date(d);
      d.setDate(d.getDate() + 1);
    }
    return d;
  }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(d) { return DAYS[d.getDay()] + ' ' + MONTHS[d.getMonth()] + ' ' + d.getDate(); }
  var FULLDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // ---- the roast board ----
  // The week, computed from the real calendar and the real catalogue.
  // Nothing here is typed in by hand: the dates come from Date, the
  // coffee names come from COFFEES, and the rhythm (green Monday, roast
  // Tuesday & Friday, cupping Wednesday & Saturday, fix-it Thursday)
  // is how the roastery already describes its own week.
  function mondayOf(from) {
    var d = new Date(from); d.setHours(0, 0, 0, 0);
    var back = (d.getDay() + 6) % 7; // Mon = 0 ... Sun = 6
    d.setDate(d.getDate() - back);
    return d;
  }
  // which coffees roast on which day rotates week to week through the
  // catalogue, so both roast days always name real bags from the list
  function roastLists(monday) {
    var epoch = new Date(2025, 0, 6); // a Monday
    var weeks = Math.round((monday - epoch) / (7 * 24 * 60 * 60 * 1000));
    var tue = [], fri = [];
    COFFEES.forEach(function (c, i) {
      ((i + weeks) % 2 === 0 ? tue : fri).push(c.name);
    });
    return { tue: tue, fri: fri };
  }
  function weekBoard(from) {
    var monday = mondayOf(from);
    var lists = roastLists(monday);
    var today = new Date(from); today.setHours(0, 0, 0, 0);
    var plan = [
      { events: ['Green coffee comes in'], coffees: null },
      { events: ['Roast day — 12-kilo batches'], coffees: lists.tue },
      { events: ['Cupping — Tuesday\u2019s roast gets tasted', 'Tuesday\u2019s roast ships'], coffees: null },
      { events: ['Fix the roaster. It always breaks on a Thursday.'], coffees: null },
      { events: ['Roast day — 12-kilo batches', 'Counter open 9–2'], coffees: lists.fri },
      { events: ['Cupping — Friday\u2019s roast gets tasted', 'Friday\u2019s roast ships', 'Counter open 9–2'], coffees: null },
      { events: ['No roast. Orders wait for Tuesday.'], coffees: null }
    ];
    return plan.map(function (p, i) {
      var date = new Date(monday); date.setDate(monday.getDate() + i);
      return {
        date: date, dow: date.getDay(), day: FULLDAYS[date.getDay()],
        events: p.events, coffees: p.coffees,
        roast: !!p.coffees, today: date.getTime() === today.getTime()
      };
    });
  }
  // the one line the board speaks with — where today sits in the week
  // and what ordering now gets you, from the same calendar maths
  function boardLine(from) {
    var now = new Date(from); now.setHours(0, 0, 0, 0);
    var day = FULLDAYS[now.getDay()];
    var next = nextRoast(now);
    if (next.getTime() === now.getTime()) {
      var after = new Date(now); after.setDate(after.getDate() + 1);
      return 'Today is ' + day + ' — roast day. Order today and your bag ships tomorrow. ' +
        'Miss it and the next roast is ' + fmtDate(nextRoast(after)) + '.';
    }
    var tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
    if (next.getTime() === tomorrow.getTime()) {
      return 'Today is ' + day + '. Roasting tomorrow, ' + fmtDate(next) +
        ' — order tonight and yours is in that roast, shipped the day after.';
    }
    return 'Today is ' + day + '. Next roast ' + fmtDate(next) +
      ' — order before it and yours is in that batch, shipped the day after.';
  }

  // ---- storage ----
  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  // ---- cart ----
  function getCart() { return read('millrace_cart', []); }
  function saveCart(c) { write('millrace_cart', c); }
  function cartKey(id, size, grind) { return id + '|' + size + '|' + grind; }
  function addToCart(id, size, grind, qty) {
    var cart = getCart(), k = cartKey(id, size, grind);
    for (var i = 0; i < cart.length; i++) {
      if (cartKey(cart[i].id, cart[i].size, cart[i].grind) === k) { cart[i].qty += qty; saveCart(cart); return cart; }
    }
    cart.push({ id: id, size: size, grind: grind, qty: qty });
    saveCart(cart); return cart;
  }
  function cartCount() { return getCart().reduce(function (n, i) { return n + i.qty; }, 0); }
  function cartSubtotal() {
    return getCart().reduce(function (sum, i) { return sum + price(coffee(i.id), i.size) * i.qty; }, 0);
  }
  function shippingFor(subtotal) { return subtotal === 0 || subtotal >= 40 ? 0 : 6; }

  function money(n) { return '$' + n.toFixed(2).replace(/\.00$/, '.00'); }

  // ---- orders / subs / wholesale ----
  function getOrders() { return read('millrace_orders', []); }
  function saveOrder(o) { var a = getOrders(); a.unshift(o); write('millrace_orders', a); }
  function getSubs() { return read('millrace_subs', []); }
  function saveSub(s) { var a = getSubs(); a.unshift(s); write('millrace_subs', a); }
  function getLeads() { return read('millrace_wholesale', []); }
  function saveLead(l) { var a = getLeads(); a.unshift(l); write('millrace_wholesale', a); }

  // seed a couple of orders so the roastery view looks like a working shop
  function seed() {
    if (localStorage.getItem('millrace_seeded')) return;
    write('millrace_orders', [
      { num: 'MC-1041', name: 'Dana Whitfield', email: 'dana.w@example.com', city: 'Portland, OR', items: [{ id: 'guji', size: '250g', grind: 'Whole bean', qty: 2 }], subtotal: 42, shipping: 0, total: 42, status: 'Packed', when: 'Mon Nov 30' },
      { num: 'MC-1038', name: 'Marcus Yuen', email: 'myuen@example.com', city: 'Beaverton, OR', items: [{ id: 'house', size: '1kg', grind: 'Espresso', qty: 1 }], subtotal: 54, shipping: 0, total: 54, status: 'New', when: 'Sun Nov 29' }
    ]);
    write('millrace_subs', [
      { name: 'Priya Nair', email: 'priya.n@example.com', coffee: 'huila', freq: 'Every 2 weeks', when: 'Sat Nov 28' }
    ]);
    write('millrace_wholesale', [
      { biz: 'Juniper Bakery', contact: 'Sam Okafor', email: 'sam@juniperbakery.example', volume: '10–15 kg / month', msg: 'We go through a lot of drip coffee. Looking for a house blend price.', when: 'Fri Nov 27' }
    ]);
    localStorage.setItem('millrace_seeded', '1');
  }

  return {
    COFFEES: COFFEES, coffee: coffee, price: price, specChips: specChips,
    lastRoast: lastRoast, nextRoast: nextRoast, fmtDate: fmtDate,
    weekBoard: weekBoard, boardLine: boardLine,
    getCart: getCart, saveCart: saveCart, addToCart: addToCart,
    cartCount: cartCount, cartSubtotal: cartSubtotal, shippingFor: shippingFor,
    money: money, getOrders: getOrders, saveOrder: saveOrder,
    getSubs: getSubs, saveSub: saveSub, getLeads: getLeads, saveLead: saveLead,
    seed: seed, read: read, write: write
  };
})();

// node export for the test harness; browsers ignore this
if (typeof module !== 'undefined' && module.exports) module.exports = MILLRACE;
