# Cup & Crust · Sip. Slice. Socialize.

Concept demo website for **Cup & Crust**, resto café in Saida (Instagram `@cup_crust`, 70 333 380).

Plain HTML/CSS/JS with no build step and no 3D engine: a cinematic photo site built from their real photos.

## What's inside
- **Logo intro**: the line-drawn badge becomes the real logo and wordmark, then the screen lifts away (plays once per visit, tap to skip).
- **Film of full-screen shots**: Hero → I Sip → II Slice → III Socialize. Each shot is exactly one screen and plays out when it arrives; the next shot slides over the last like a cut, and the covered one dims and recedes.
  - Hero: arch frame with a slow crossfade of Sip / Slice / Socialize photos.
  - Sip: croissant and coffee photo revealed with a mask and slow zoom, plus a framed Spanish Latte card on a nearer layer.
  - Slice: their pizza descends and settles while turning, with a giant outlined "Slice" behind it.
  - Socialize: the dessert tray floats in warm light with rising gold dust.
- **Premium direction**: Instrument Serif headings, brass accents, signature item lists (tap to order), no emojis.
- **Ordering**: 110 items in 10 categories with real photos, search, sticky tabs, coffee add-ons, cart, Delivery/Pickup, location pin, WhatsApp order message.

## Go live
In `menu-data.js`, set `"whatsapp": "96170333380"` (the number is already in `whatsappLive`). Until then, orders run in **demo mode** and show the exact message without sending it.
Remove the `noindex` meta and the "Concept demo" tag in `index.html` when the client signs.

## Edit the menu
`menu-data.js` → `items` (id, cat, name, price, desc, img). Photos are in `assets/menu/<id>.webp`.
