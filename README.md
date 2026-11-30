# Old Soul Coffee Co. website

Live site files for Old Soul Coffee Co., Manalapan, NJ. Hosted on Netlify from this repo: any change pushed to `main` goes live in about a minute.

## Before launch checklist
- [ ] Real menu and prices in `data/menu.json` (then delete the `"sample": true` line)
- [ ] `assets/js/config.js`: SkyTab ordering link, phone, hours, TikTok/Instagram/Facebook links, Google reviews link
- [ ] Forms switched on (`apps-script/SETUP.md`) and `formEndpoint` set
- [ ] Events: public Google Calendar on oldsoulcoffeeco@gmail.com, `calendar.id` and `calendar.apiKey` set; sample events removed from `data/events.json`
- [ ] Google reviews: add repo secrets `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID` (Settings → Secrets and variables → Actions), then run "Refresh Google reviews" once from the Actions tab
- [ ] Swap stock photos for real ones (`assets/img/`, `data/gallery.json`, and the image links in each page)
- [ ] Domain released by Shift4 and pointed at Netlify

## Making changes
Ask Claude, connected to this repo, in plain words: "change the oat milk charge to $1", "add a Valentine's latte to Signature Lattes", "add this photo to the gallery". See `CLAUDE.md` for how the site is organized.

## Preview on a computer
From this folder: `python3 -m http.server 8000`, then open http://localhost:8000.
