/* Order page: pickup link (SkyTab now, Square later) and delivery apps, all from config.js. */
(function () {
  const { C, esc } = window.OS;
  const btn = document.getElementById("order-btn");
  btn.innerHTML = C.orderUrl
    ? `<a class="btn btn--order" href="${esc(C.orderUrl)}" target="_blank" rel="noopener">Start a pickup order</a>`
    : `<p class="note">Online ordering link coming soon. In the meantime, stop by and order at the counter.</p>`;
  const live = (C.delivery || []).filter((d) => d.url);
  document.getElementById("delivery-btns").innerHTML = live.length
    ? live.map((d) => `<a class="btn btn--ghost" href="${esc(d.url)}" target="_blank" rel="noopener">Order on ${esc(d.name)}</a>`).join("")
    : `<p class="note">Delivery links coming soon.</p>`;
})();
