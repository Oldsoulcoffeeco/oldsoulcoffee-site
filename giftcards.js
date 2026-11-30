/* Gift Cards page buttons, from config.js. */
(function () {
  const { C, esc } = window.OS;
  const gc = C.giftCards || {};
  document.getElementById("gc-buttons").innerHTML = gc.buyUrl
    ? `<a class="btn" href="${esc(gc.buyUrl)}" target="_blank" rel="noopener">Buy a gift card</a>`
    : `<p class="note">Online gift cards are coming soon. Ask about gift cards at the counter.</p>`;
  if (gc.balanceUrl) {
    document.getElementById("gc-balance").innerHTML = `<a href="${esc(gc.balanceUrl)}" target="_blank" rel="noopener">Check your balance online</a>, or ask any barista.`;
  }
})();
