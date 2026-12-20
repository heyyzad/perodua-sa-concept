# Perodua Setia Alam SA: lead website concept

Pitch concept of a personal lead website for a Perodua Sales Advisor (Setia Alam outlet).
Plain HTML/CSS/JS, no build step. Open `index.html` through any static server.

## Pages (hash routes)
- `#/` home: hero with model tabs (6 models, auto-slides every 4 s, pauses while the pointer is on the offer text, swipe on phones, official campaign photo + key figures), 4 quick actions, "Kenapa Perodua" strip, this month's offers, model showcase (drag to spin 360°, colour + variant switcher), instalment calculator with quick send (name + WhatsApp number), process and loan document checklist, meet the SA, past customers (sample photos and reviews), trade-in, Q&A (search, categories, ask your own), location
- `#/kereta/<id>` model page: 360° view and colour switcher, variants with promo price and rebate, official banner, interior gallery, specs
- `#/borang` one-page lead form (test drive / quote / trade-in). Only name and WhatsApp number are required (plus the old car for trade-in); car, test-drive day/time and buying timeline are optional taps. Submit opens WhatsApp with the message; lead saved in `localStorage`
- `#/terima/<ref>` thank-you page with the documents to prepare
- `#/pengurus` manager view: KPIs, leads per week, leads by source, tracking links, lead list with quality and status, CSV export
- `#/kredit` image sources

Add `?src=tiktok|mudah|google|facebook|kawan` to the URL and the form records that source automatically.

## What is real and what is sample
- Only the 6 models in the SA's catalogue: Axia, Myvi, Ativa, Traz, Alza, Aruz.
- Real: promo prices, rebates and monthly figures from the SA's November 2026 posters; specs from perodua.com.my (checked 2026-12-20); booking fee RM300; SA phone and photo from the client (the SA is shown as "Zuhri"); TikTok follower and like counts (5,641 / 18.7K) from the link preview.
- Sample: "420+ cars delivered", the past-customer photos (Perodua campaign images, each tagged "Contoh"), names and reviews, outlet opening hours, every lead in the manager view. The "Kenapa Perodua" claims (5-year / 150,000 km warranty etc.) should be confirmed with the dealer before going live. Traz rebate is "RM2,xxx" on the poster, so the site shows it only on the variant rows.
- The concept does not send anything: WhatsApp opens with the message and no number, and leads stay in the browser.
- Instalments use the reducing-balance formula (hire-purchase rule since 1 June 2026). Defaults: 0% down, 9 years, 5.0% p.a.

## Images
Car images and the logo come from perodua.com.my (Perodua copyright), for the pitch only; the live site needs the dealer's OK.
- `img/car/` studio photo per colour on white (frame 6 of the official 360 sprite sheets, floor shadow faded at the edges) and `img/spin/` the full 50-frame sprite per colour (5 × 10, loaded on first drag). Scripts lived in the session scratchpad; regenerate from `img/official/`.
- `img/hero/<id>.jpg` official banners (model page), `<id>-w.jpg` hero crops without Perodua's spec box (1400 × 840; the page fades the left edge into the dark text panel, nothing is stretched), `myvi-boot.jpg` trade-in band; `img/int/` interiors.
- `img/cust/` sample "customer" photos cropped from Perodua campaign images. Replace with real key-handover photos.
- `img/brand/` Perodua logo (colour, white, badge).
- `img/official/` raw downloads (~79 MB, git-ignored except `SOURCES.md`, which lists every source URL).
- `img/sa-zuhri.jpg` the SA's photo, supplied by the client.

The site is `noindex`. "Perodua" is a trademark of its owner; this is an SA's personal page, not an official Perodua site.
