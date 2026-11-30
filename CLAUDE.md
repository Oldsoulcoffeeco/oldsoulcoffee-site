# Old Soul Coffee Co. website

A plain static site: HTML pages, one stylesheet, small JavaScript files and JSON data. No framework and no build step. Netlify publishes whatever is on the `main` branch.

## Where things live
- `assets/js/config.js`: links and contact details (ordering link, gift card link, socials, hours, phone, form endpoint, Google Calendar). Most everyday changes happen here.
- `data/menu.json`: every menu item and price. Used by the Menu page, the home page favorites ("featured": true) and the Pre-Order page board ("preorder": false hides an item there).
- `data/gallery.json`: Gallery photos. Put new images in `assets/img/gallery/`.
- `data/events.json`: fallback events, used only until the Google Calendar is connected in config.js.
- `data/reviews.json`: written automatically by `.github/workflows/reviews.yml`. Don't edit by hand.
- `apps-script/`: the Google Apps Script that receives form submissions (Sheet + email).
- `assets/css/style.css`: all styling. Colors are CSS variables at the top (Behr Midnight in NY #4E5A59, walnut, cream, brass).
- Header, footer, social rail and map are drawn by `assets/js/site.js` so they only need changing in one place.

## Rules for changes
- Keep it simple: no frameworks, no build tools, no new services unless the owner asks.
- Prices and items change only in `data/menu.json`.
- Never invent facts (hours, prices, policies, reviews). Leave a value null in config.js until the owner provides it.
- Keep the look: dark Midnight in NY background, walnut menu boards, Libre Caslon headings with Libre Franklin text.
- After a change, check the page on a phone-sized screen.

## Switching ordering from SkyTab to Square
Change `orderUrl` in config.js to the Square Online link (the Order Now and Pre-Order buttons both use it), and `giftCards.buyUrl` to the Square eGift card page. Nothing else changes.
