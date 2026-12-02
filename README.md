# Cup & Crust · Sip. Slice. Socialize.

Concept demo website for **Cup & Crust**, resto café in Saida (Instagram `@cup_crust`, 70 333 380).

Plain HTML/CSS/JS with no build step, plus Three.js (vendored in `assets/vendor`).

## What's inside
- **Logo intro**: line-drawn badge → real logo → 3D coin flip → checkerboard wipe (plays once per visit, Skip button).
- **3 cinematic 3D scenes** (`assets/stage.js`), driven by free scroll:
  1. **Sip**: logo cup with live crema shader and real steam; checker tiles flip in, croissant slides in, coffee beans drop with physics.
  2. **Slice**: "Pizza Mode" switch. The pizza rolls along the pill and flips it ON, then a slice pulls out with stretchy cheese strings that snap.
  3. **Socialize**: their dessert tray with chocolate and caramel drips from above, plus floating gold dust.
- **Their photos** throughout: feed mosaic plus 110 menu photos cropped from their menu.
- **Ordering**: 110 items in 10 categories, search, sticky tabs, product sheet with coffee add-ons, cart, Delivery/Pickup, pin location, WhatsApp order message.
- **Phones**: lighter 3D tier (capped DPR, fewer particles, standard materials); text becomes bottom captions so the 3D stays visible.

## Go live
In `menu-data.js`, set `"whatsapp": "96170333380"` (the number is already in `whatsappLive`). Until then, orders run in **demo mode** and show the exact message without sending it.
Remove the `noindex` meta and the "Concept demo" tag in `index.html` when the client signs.

## Edit the menu
`menu-data.js` → `items` (id, cat, name, price, desc, img). Photos are in `assets/menu/<id>.webp`.
