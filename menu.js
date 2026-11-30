/* Menu rendering: full menu page and the home page favorites board. Reads data/menu.json. */
(function () {
  const { esc, loadJSON } = window.OS;
  const num = (n) => (typeof n === "number" ? n.toFixed(2) : "");

  const priceText = (item) => {
    if (Array.isArray(item.sizes) && item.sizes.length) return item.sizes.map((s) => num(s.price)).join(" / ");
    return num(item.price);
  };
  const sizeText = (item) => (Array.isArray(item.sizes) && item.sizes.length > 1 ? item.sizes.map((s) => s.name).join(" / ") : "");

  const itemHTML = (item, tagNames) => {
    const tags = (item.tags || []).map((t) => tagNames[t] || t).join(", ");
    const sizes = sizeText(item);
    const desc = [item.desc, sizes].filter(Boolean).join(" ");
    return `<li class="item">
      <div class="item-line"><span class="item-name">${esc(item.name)}</span><span class="item-dots" aria-hidden="true"></span><span class="item-price">${esc(priceText(item))}</span></div>
      ${desc ? `<p class="item-desc">${esc(desc)}</p>` : ""}
      ${tags ? `<p class="item-tags">${esc(tags)}</p>` : ""}
    </li>`;
  };

  window.OS.menu = { load: () => loadJSON("data/menu.json"), priceText };

  /* ---- full menu page ---- */
  const page = document.getElementById("menu-root");
  if (page) {
    loadJSON("data/menu.json").then((menu) => {
      const tags = menu.tags || {};
      const nav = document.getElementById("menu-nav-list");
      nav.innerHTML = menu.categories.map((c) => `<li><a href="#${esc(c.id)}">${esc(c.name)}</a></li>`).join("") +
        (menu.addons?.length ? `<li><a href="#addons">Add-ons</a></li>` : "");

      page.innerHTML =
        (menu.sample ? `<p class="sample-note">Sample menu for review. Final items and prices from Old Soul are coming.</p>` : "") +
        `<div class="menu-sections">` +
        menu.categories.map((c) => `
          <section class="board menu-section" id="${esc(c.id)}" aria-labelledby="h-${esc(c.id)}">
            <div class="board-title"><h2 id="h-${esc(c.id)}">${esc(c.name)}</h2>${c.note ? `<span class="board-note">${esc(c.note)}</span>` : ""}</div>
            <ul class="items">${c.items.map((i) => itemHTML(i, tags)).join("")}</ul>
          </section>`).join("") +
        (menu.addons?.length ? `
          <section class="board menu-section" id="addons" aria-labelledby="h-addons">
            <div class="board-title"><h2 id="h-addons">Add-ons</h2><span class="board-note">For any drink</span></div>
            <div class="addons">${menu.addons.map((g) => `
              <div><h3>${esc(g.name)}</h3><ul>${g.options.map((o) => `<li><span>${esc(o.name)}</span><span>${num(o.price)}</span></li>`).join("")}</ul></div>`).join("")}
            </div>
          </section>` : "") +
        `</div>` +
        (Object.keys(tags).length ? `<p class="legend">Have an allergy? Let us know when you order and we'll help you choose.</p>` : "");

      /* highlight the category in view */
      const links = [...nav.querySelectorAll("a")];
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
          const active = links.find((a) => a.classList.contains("is-active"));
          active?.scrollIntoView({ block: "nearest", inline: "nearest" });
        });
      }, { rootMargin: "-40% 0px -55% 0px" });
      page.querySelectorAll(".menu-section").forEach((s) => io.observe(s));
    }).catch(() => {
      page.innerHTML = `<p class="muted">The menu didn't load. Please refresh the page.</p>`;
    });
  }

  /* ---- home page favorites ---- */
  const fav = document.getElementById("favorites");
  if (fav) {
    loadJSON("data/menu.json").then((menu) => {
      const tags = menu.tags || {};
      const items = menu.categories.flatMap((c) => c.items.filter((i) => i.featured));
      fav.innerHTML = items.map((i) => itemHTML(i, tags)).join("");
    }).catch(() => { fav.closest("section")?.remove(); });
  }
})();
