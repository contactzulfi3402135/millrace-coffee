# Millrace Coffee

Website for Millrace Coffee, a small roastery in Portland, OR. Plain HTML/CSS/JS, no build step.

Run it:

    python3 -m http.server 8000

then open http://localhost:8000

Pages: shop, product pages (product.html?id=...), cart, checkout, about, wholesale.
Owner view is at orders.html (footer link says "Roastery login").

Data lives in the browser (localStorage): cart, orders, subscriptions, wholesale
inquiries. Nothing leaves the machine. Checkout doesn't take real payment — the
site emails a payment link, which is how the shop actually runs it.

First visit seeds two sample orders and one wholesale inquiry so the owner view
isn't empty. Clear site data to reset.
