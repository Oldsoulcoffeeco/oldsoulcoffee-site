/* Pre-Order page: button to SkyTab scheduled ordering, plus a board of items
   that are good to order ahead (pastries and toast from data/menu.json). */
(function () {
  const { C, esc, loadJSON } = window.OS;
  const url = C.preorderUrl || C.orderUrl;
  document.getElementById("preorder-btn").innerHTML = url
    ? `<a class="btn btn--order" href="${esc(url)}" target="_blank" rel="noopener">Start a pre-order</a>`
    : `<p class="note">Online pre-ordering is coming soon. Call or stop by and we'll set it up for you.</p>`;

  const list = document.getElementById("preorder-picks");
  loadJSON("data/menu.json").then((menu) => {
    const items = menu.categories
      .filter((c) => c.id === "sweets" || c.id === "toast")
      .sort((a, b) => (a.id === "sweets" ? -1 : 1))
      .flatMap((c) => c.items)
      .filter((i) => i.preorder !== false && typeof i.price === "number")
      .slice(0, 8);
    list.innerHTML = items.map((i) => `<li class="item">
      <div class="item-line"><span class="item-name">${esc(i.name)}</span><span class="item-dots" aria-hidden="true"></span><span class="item-price">${i.price.toFixed(2)}</span></div>
    </li>`).join("");
  }).catch(() => list.closest(".board")?.remove());
})();
