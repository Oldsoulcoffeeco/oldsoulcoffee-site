/* Google reviews on the home page. Reads data/reviews.json, which a daily GitHub Action refreshes. */
(function () {
  const { esc, loadJSON, C } = window.OS;
  const root = document.getElementById("reviews");
  if (!root) return;
  const head = document.getElementById("reviews-summary");

  const stars = (n) => "★★★★★".slice(0, Math.round(n || 0)) + "☆☆☆☆☆".slice(0, 5 - Math.round(n || 0));
  const trim = (s, n) => (s.length > n ? s.slice(0, s.lastIndexOf(" ", n)) + "…" : s);

  loadJSON("data/reviews.json").then((data) => {
    const url = data.url || C.googleReviewsUrl;
    const all = (data.reviews || []).filter((r) => r.text && r.rating >= 4).slice(0, 3);

    if (head) {
      head.innerHTML = (data.rating ? `<span class="rating-summary"><span class="num">${Number(data.rating).toFixed(1)}</span><span><span class="stars" aria-hidden="true">${stars(data.rating)}</span><br><span class="small">${data.total ? esc(data.total) + " reviews on Google" : "on Google"}</span></span></span>` : "") +
        (url ? `<a class="btn btn--ghost" href="${esc(url)}" target="_blank" rel="noopener">See all reviews on Google</a>` : "");
    }

    if (!all.length) {
      root.innerHTML = `<p class="empty-state">${url
        ? `Read what guests are saying about Old Soul on <a href="${esc(url)}" target="_blank" rel="noopener">Google</a>.`
        : "Google reviews will show here once the shop's Google listing is connected."}</p>`;
      return;
    }

    root.className = "reviews";
    root.innerHTML = all.map((r) => `
      <a class="review" href="${esc(r.link || url || "#")}" target="_blank" rel="noopener" aria-label="Review by ${esc(r.author)} on Google">
        <span class="stars" aria-label="${r.rating} out of 5 stars">${stars(r.rating)}</span>
        <p class="review-text">${esc(trim(r.text, 240))}</p>
        <span class="review-meta"><strong>${esc(r.author)}</strong>${r.when ? ", " + esc(r.when) : ""}<br>Google review</span>
      </a>`).join("");
  }).catch(() => {
    root.innerHTML = "";
  });
})();
