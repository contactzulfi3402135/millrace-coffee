// Shared header/footer + the "Help me pick" chat. Injected on every page so
// hours and the phone number can't drift between pages (learned that the hard way).

(function () {
  var M = MILLRACE;
  M.seed();

  var header = '' +
    '<div class="topstrip"><div class="wrap">' +
    '<span>Roast days: <b>Tuesday &amp; Friday</b> · we ship the day after roast</span>' +
    '<span>Roastery: (503) 555-0119 · <a href="wholesale.html">Wholesale</a></span>' +
    '</div></div>' +
    '<header class="site-header"><div class="wrap">' +
    '<a class="wordmark" href="index.html">Millrace<span class="dot">.</span><small>COFFEE ROASTERS · PORTLAND, OR</small></a>' +
    '<nav class="main-nav">' +
    '<a href="shop.html">Shop coffee</a>' +
    '<a href="about.html">About</a>' +
    '<a href="wholesale.html">Wholesale</a>' +
    '<a class="cart-link" href="cart.html">Cart (<span id="cart-count">' + M.cartCount() + '</span>)</a>' +
    '</nav></div></header>';

  var footer = '' +
    '<footer class="site-footer"><div class="wrap"><div class="cols">' +
    '<div><h4>Millrace Coffee Roasters</h4><p style="margin:0">214 SE Ankeny St<br>Portland, OR 97214<br>(503) 555-0119<br>hello@millracecoffee.example</p></div>' +
    '<div><h4>Shop</h4><ul><li><a href="shop.html">All coffee</a></li><li><a href="shop.html#subscribe">Subscriptions</a></li><li><a href="cart.html">Cart</a></li></ul></div>' +
    '<div><h4>The roastery</h4><ul><li><a href="about.html">About &amp; roast days</a></li><li><a href="wholesale.html">Wholesale</a></li><li><a href="orders.html">Roastery login</a></li></ul></div>' +
    '<div><h4>Good to know</h4><ul><li>Roasted Tue &amp; Fri, shipped next day</li><li>Free shipping over $40</li><li>Stale bag? We replace it.</li></ul></div>' +
    '</div><div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' Millrace Coffee Roasters.</span>' +
    '<span>Prices include the bag, the stamp, and strong opinions about grind size.</span></div></div></footer>';

  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', footer);

  window.millraceRefreshCartCount = function () {
    var el = document.getElementById('cart-count');
    if (el) el.textContent = MILLRACE.cartCount();
  };

  // ---------- Help me pick chat ----------
  var fab = document.createElement('button');
  fab.className = 'chat-fab'; fab.textContent = 'Help me pick a coffee';
  var panel = document.createElement('div');
  panel.className = 'chat-panel';
  panel.innerHTML =
    '<div class="chat-head"><span>Help me pick</span><button id="chat-close" aria-label="Close">×</button></div>' +
    '<div class="chat-log" id="chat-log"></div>' +
    '<div class="chips" id="chat-chips"></div>';
  document.body.appendChild(fab);
  document.body.appendChild(panel);

  var log = panel.querySelector('#chat-log');
  var chips = panel.querySelector('#chat-chips');
  var answers = {}, step = 0, started = false;

  function say(text, who) {
    var d = document.createElement('div');
    d.className = 'msg ' + (who || 'bot'); d.textContent = text;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    return d;
  }
  function ask(text, options) {
    say(text);
    chips.innerHTML = '';
    options.forEach(function (o) {
      var b = document.createElement('button');
      b.textContent = o.label;
      b.onclick = function () { answer(o); };
      chips.appendChild(b);
    });
  }
  function answer(o) {
    say(o.label, 'me');
    chips.innerHTML = '';
    if (step === 0) { answers.brew = o.value; step = 1; setTimeout(q2, 350); }
    else if (step === 1) { answers.flavour = o.value; step = 2; setTimeout(q3, 350); }
    else if (step === 2) { answers.caffeine = o.value; step = 3; setTimeout(finish, 450); }
  }
  function q1() { ask('How do you brew at home?', [
    { label: 'Espresso machine', value: 'espresso' },
    { label: 'Filter / pour-over', value: 'filter' },
    { label: 'French press', value: 'press' } ]); }
  function q2() { ask('What do you like in the cup?', [
    { label: 'Fruity & bright', value: 'fruity' },
    { label: 'Chocolate & nuts', value: 'chocnut' },
    { label: 'Dark & earthy', value: 'earthy' },
    { label: 'No idea, surprise me', value: 'any' } ]); }
  function q3() { ask('Caffeine situation?', [
    { label: 'Regular', value: 'regular' },
    { label: 'Decaf', value: 'decaf' } ]); }

  function finish() {
    var r = PICKER.recommend(M.COFFEES, answers);
    if (!r) { say('That stumped us. Come by the roastery and we will cup three and sort it out.'); return; }
    var c = r.coffee;
    say(r.why);
    var card = document.createElement('div');
    card.className = 'chat-rec';
    card.innerHTML = '<img src="' + c.img + '" alt="">' +
      '<div><div class="n">' + c.name + '</div>' +
      '<div style="font-size:14px;color:var(--ink-soft)">' + c.notes + '</div>' +
      '<div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn small" id="chat-add">Add 250g — ' + M.money(c.price250) + '</button>' +
      '<a class="btn small ghost" href="product.html?id=' + c.id + '">See the bag</a></div></div>';
    log.appendChild(card); log.scrollTop = log.scrollHeight;
    card.querySelector('#chat-add').onclick = function () {
      M.addToCart(c.id, '250g', 'Whole bean', 1);
      window.millraceRefreshCartCount();
      say('Added a 250g bag of ' + c.name + ', whole bean. It is in your cart — checkout whenever.');
      chips.innerHTML = '';
      var again = document.createElement('button');
      again.textContent = 'Start over';
      again.onclick = function () { step = 0; answers = {}; say('Fresh start.'); q1(); };
      chips.appendChild(again);
    };
  }

  fab.onclick = function () {
    panel.classList.add('open');
    if (!started) {
      started = true;
      say('Two minutes, three questions, one bag. We roast on Tuesdays and Fridays, so whatever you pick is fresh.');
      q1();
    }
  };
  panel.querySelector('#chat-close').onclick = function () { panel.classList.remove('open'); };
})();
