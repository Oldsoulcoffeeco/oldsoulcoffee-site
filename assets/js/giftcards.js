/* Gift Cards page. Set giftCards.buyUrl in config.js (SkyTab gift card shop now, Square eGift page later)
   and the page switches from "at the counter" to online buying. */
(function () {
  const { C, esc } = window.OS;
  const gc = C.giftCards || {};
  const copy = document.getElementById("gc-copy");
  const btns = document.getElementById("gc-buttons");
  const facts = document.getElementById("gc-facts");
  const fact = (t, d) => `<li><strong>${t}</strong>${d}</li>`;
  const balance = gc.balanceUrl
    ? `<a href="${esc(gc.balanceUrl)}" target="_blank" rel="noopener">Check your balance online</a>, or ask any barista.`
    : "Ask any barista and we'll look it up for you.";

  if (gc.buyUrl) {
    copy.textContent = "Pick an amount, add a personal note, and we'll email it straight to them. Perfect for birthdays, thank-yous and the coffee lover who has everything.";
    btns.innerHTML = `<a class="btn btn--order" href="${esc(gc.buyUrl)}" target="_blank" rel="noopener">Buy an eGift card</a>`;
    facts.innerHTML =
      fact("Sent by email", "It lands in their inbox, ready to use.") +
      fact("Easy to use", "Just show the card at the counter.") +
      fact("Check a balance", balance);
  } else {
    copy.textContent = "Online gift cards are coming soon, so you can send one straight to someone's inbox. In the meantime, ask about gift cards at the counter.";
    btns.innerHTML = `<a class="btn btn--ghost" href="${esc(window.OS.mapsDirections())}" target="_blank" rel="noopener">Get directions</a>` +
      (C.phone ? `<a class="btn btn--ghost" href="tel:${esc(C.phone.replace(/[^\d+]/g, ""))}">Call ${esc(C.phone)}</a>` : "");
    facts.innerHTML =
      fact("Ask in the shop", "Our baristas can help next time you're in.") +
      fact("Check a balance", balance);
  }
})();
