# Millrace Coffee — design notes for the bag-label rebuild

Written before the build, per the house method (research first, one
direction, build still, check with a real purchase). Source research:
`~/workspace/research_notes/design-mastery-20261201/report.md` and
`direction-millrace.md` in the same folder.

## The one job

Sell this week's roast. A visitor should leave having bought a bag (or
joined The Regulars) that is days off roast — and know exactly which
roast it came from and when the next one is.

## Idea sentence

**On this page, the coffee bag's label becomes the design system —
every product, price and fact is set the way it's printed on the bag,
and the roast board tells you what happens this week.**

Competitor-swap test: a generic roaster can print "small-batch craft
coffee" on anything. It cannot typeset its whole shop as bag labels
and run a board computed from its real roast calendar without becoming
Millrace. Passes.

## Subject inventory (facts only this shop has)

- Roasts Tuesday & Friday in 12-kilo batches; ships the day after roast
- Green coffee comes in Monday; cupping Wednesday & Saturday; Thursday
  is for fixing the roaster (it always breaks on a Thursday)
- A bag more than ten days off roast is not sold
- 214 SE Ankeny, Portland; the building sits where a millrace ran
- Mara roasts, June packs and fixes the stamp, Devon delivers
- Eight coffees with real origins / processes / altitudes (the catalogue)
- The Regulars: standing orders, 10% off, roasted the week it ships
- $6 shipping, free at $40, and the cart says how far you are from free

## Direction decisions

- **Structural DNA:** the Bag Label + the Roast Board. Product
  information is typeset as bag labels (ruled fields: origin / process /
  altitude / roast). Time information lives on the Roast Board.
- **Layout:** products are the hero — three bags at large scale on the
  plain ground under the roast-day line set huge. No split hero, no
  lifestyle photo up top. Shop = orchestrated grid at two zoom levels.
  Product page = the bag, big, its label fields, one in-context photo.
  Cart / checkout / roastery view: untouched (credibility-limit zone).
- **Type:** Zilla Slab committed — hero line at
  `clamp(3.25rem, 8vw, 7rem)`, weight 700, leading 0.95. Label fields
  in Archivo 11–13px, uppercase, tracked +0.06em — because labels are.
  Prices tabular Archivo bold. Body Archivo 16.5px.
- **Colour — two-colour discipline plus one rationed accent:**
  - Ground: kraft paper `#F3EDE3`
  - Ink: `#2A2019` (coffee-near-black, warmed)
  - Label stock: `#FBF8F1` (the sticker on the bag)
  - Burnt orange `#C2531F` in exactly three roles: **prices**, **the
    roast-day line** (today's marker + the board's order line), and
    **the buy button**. Nothing else is orange. Links, stamps, rules,
  borders and the chat are ink.
- **Imagery:** the bag is the portrait — each coffee rendered as a flat
  bag on the plain ground, its printed label carrying the facts. Process
  photographs (roaster, cooling tray, cupping, green) appear only in
  the story chapter and on the product page, all under one warm grade.
  No photograph of a coffee the shop didn't make sits next to a price.
- **The one signature element: the live Roast Board.** Computed in
  `store.js` from the real calendar and the real catalogue — the week's
  seven days with real dates, what's roasting (real coffee names, a
  rotation computed from the catalogue), what's cupping, what ships,
  and a computed order-by line. Today's row is lit when you arrive; a
  board doesn't animate. Full board at the top of the shop, a strip on
  home. **The marquee is deleted** — its facts were operational
  information doing decoration duty; they stand still on the board now.
- **Motion:** roastery pace — unhurried, mechanical. Bag tiles get one
  short clip wipe (500ms, expo-out) as the grid scrolls, once. Hover =
  the bag turns slightly (200ms, hover-capable only). No Lenis, no
  GSAP, no parallax, no fade-up on text. The libraries leave with the
  marquee. Reduced motion = everything simply sits there.

## Sections, in order

**Home:** 1 · Hero — roast-day line huge, three bags, lede, board
strip · 2 · The short version of us (graded collage + dated beats) ·
3 · From the inbox · 4 · Asked a lot · 5 · The Regulars

**Shop:** 1 · The Roast Board (full week) · 2 · All eight coffees —
freshness note, then the orchestrated bag grid · 3 · The Regulars strip

**Product:** the bag big · label fields · batch note · buy form
(functionally identical) · one graded in-context photograph

## Open questions — answered with the direction's defaults

1. Marquee deleted for the standing Roast Board? **Yes.**
2. Bag imagery as a consistent rendered pack set on kraft? **Yes.**
3. Orange rationed to price / roast / buy only? **Yes.**

## Protected, do not touch

Cart maths ($6 under $40, free at exactly $40), checkout + MC- order
numbers, the owner flow New → Packed → Shipped, Help-me-pick (Filter →
Fruity & bright → Regular → Ethiopia Guji), The Regulars signup,
catalogue facts. Every number on the board is computed from the
catalogue and the calendar — nothing hard-coded, nothing invented.
