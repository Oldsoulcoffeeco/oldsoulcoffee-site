// Pulls the shop's rating and latest Google reviews into data/reviews.json.
// Runs once a day from .github/workflows/reviews.yml: one Places API call per day.
// Needs two GitHub secrets: GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID.
import { writeFile } from "node:fs/promises";

const key = process.env.GOOGLE_PLACES_API_KEY;
const placeId = process.env.GOOGLE_PLACE_ID;
if (!key || !placeId) {
  console.log("GOOGLE_PLACES_API_KEY or GOOGLE_PLACE_ID not set; skipping.");
  process.exit(0);
}

const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
  headers: {
    "X-Goog-Api-Key": key,
    "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews"
  }
});
if (!res.ok) {
  console.error("Places API error", res.status, await res.text());
  process.exit(1);
}
const place = await res.json();

const out = {
  _howto: "Filled in automatically once a day by .github/workflows/reviews.yml (see README). Don't type reviews in by hand.",
  rating: place.rating ?? null,
  total: place.userRatingCount ?? null,
  url: place.googleMapsUri ?? null,
  updated: new Date().toISOString(),
  reviews: (place.reviews || []).map((r) => ({
    author: r.authorAttribution?.displayName || "Google user",
    link: r.authorAttribution?.uri || r.googleMapsUri || null,
    rating: r.rating,
    when: r.relativePublishTimeDescription || "",
    text: r.text?.text || r.originalText?.text || ""
  }))
};

await writeFile(new URL("../data/reviews.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(`Saved ${out.reviews.length} reviews (rating ${out.rating}).`);
