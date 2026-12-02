# Cup & Crust · Sip. Slice. Socialize.

Concept demo website for **Cup & Crust**, resto café in Saida (Instagram `@cup_crust`, 70 333 380).

Plain HTML/CSS/JS with no build step, plus Three.js (vendored in `assets/vendor`).

## What's inside
- **Logo intro**: line-drawn badge → real logo and wordmark → the screen lifts away (plays once per visit, tap to skip).
- **3 cinematic 3D scenes** (`assets/stage.js`). Each scene is exactly one screen and plays out on its own when it arrives:
  1. **Sip**: logo cup with live crema shader and real steam; the diamond checker table rises in, the croissant glides in, coffee beans settle.
  2. **Slice**: the pizza descends onto a dark set while turning, steam rises, and one slice lifts out with stretching cheese.
  3. **Socialize**: their dessert tray with chocolate and caramel drizzle from above, plus warm floating dust.
- **Premium direction**: Instrument Serif headings, brass accents, signature item lists, and no emojis.
- **Their photos** throughout: feed mosaic plus 110 menu photos cropped from their menu.
- **Ordering**: 110 items in 10 categories, search, sticky tabs, product sheet with coffee add-ons, cart, Delivery/Pickup, pin location, WhatsApp order message.
- **Phones**: lighter 3D tier (capped DPR, fewer particles, standard materials); text sits at the bottom of each scene so the 3D stays visible.

## Go live
In `menu-data.js`, set `"whatsapp": "96170333380"` (the number is already in `whatsappLive`). Until then, orders run in **demo mode** and show the exact message without sending it.
Remove the `noindex` meta and the "Concept demo" tag in `index.html` when the client signs.

## Edit the menu
`menu-data.js` → `items` (id, cat, name, price, desc, img). Photos are in `assets/menu/<id>.webp`.
