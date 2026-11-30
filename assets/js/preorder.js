/* Pre-Order menu picker: builds the item list from data/menu.json and keeps a running summary. */
(function () {
  const { esc, money, C } = window.OS;
  const picker = document.getElementById("picker");
  if (!picker) return;
  const summary = document.getElementById("summary-list");
  const totalEl = document.getElementById("summary-total");
  const hidden = document.querySelector('input[name="items"]');
  const pickup = document.getElementById("pickup");

  // Earliest pickup = now + lead time
  if (pickup) {
    const min = new Date(Date.now() + (C.preorderLeadHours || 24) * 3600000);
    min.setMinutes(Math.ceil(min.getMinutes() / 15) * 15, 0, 0);
    const pad = (n) => String(n).padStart(2, "0");
    pickup.min = `${min.getFullYear()}-${pad(min.getMonth() + 1)}-${pad(min.getDate())}T${pad(min.getHours())}:${pad(min.getMinutes())}`;
    const hint = document.getElementById("pickup-hint");
    if (hint) hint.textContent = `Please order at least ${C.preorderLeadHours || 24} hours ahead.`;
  }

  const state = []; // { key, cat, name, sizeIndex, sizes, price, qty }

  window.OS.menu.load().then((menu) => {
    let idx = 0;
    picker.innerHTML = menu.categories.map((c, ci) => {
      const items = c.items.filter((i) => i.preorder !== false);
      if (!items.length) return "";
      return `<details ${ci === 0 ? "open" : ""} data-cat="${esc(c.id)}">
        <summary>${esc(c.name)}<span class="count" data-count></span></summary>
        <ul class="pick-list">${items.map((i) => {
          const k = idx++;
          const sizes = Array.isArray(i.sizes) && i.sizes.length ? i.sizes : null;
          state[k] = { key: k, cat: c.id, name: i.name, sizes, sizeIndex: 0, price: sizes ? sizes[0].price : i.price, qty: 0 };
          return `<li class="pick" data-k="${k}">
            <span class="pick-name">${esc(i.name)}<span class="price">${sizes ? sizes.map((s) => s.name + " " + money(s.price)).join(", ") : money(i.price)}</span></span>
            ${sizes && sizes.length > 1 ? `<select class="pick-size" aria-label="Size for ${esc(i.name)}">${sizes.map((s, si) => `<option value="${si}">${esc(s.name)}</option>`).join("")}</select>` : `<span class="pick-size"></span>`}
            <span class="stepper" role="group" aria-label="Quantity of ${esc(i.name)}">
              <button type="button" data-step="-1" aria-label="One less ${esc(i.name)}">−</button>
              <output aria-live="polite">0</output>
              <button type="button" data-step="1" aria-label="One more ${esc(i.name)}">+</button>
            </span>
          </li>`;
        }).join("")}</ul>
      </details>`;
    }).join("");
    render();
  }).catch(() => {
    picker.innerHTML = `<p class="muted">The menu didn't load. Please refresh, or list your order in the notes below.</p>`;
  });

  picker.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (!b) return;
    const row = b.closest(".pick");
    const s = state[row.dataset.k];
    s.qty = Math.max(0, Math.min(50, s.qty + Number(b.dataset.step)));
    row.querySelector("output").textContent = s.qty;
    render();
  });
  picker.addEventListener("change", (e) => {
    if (e.target.tagName !== "SELECT") return;
    const s = state[e.target.closest(".pick").dataset.k];
    s.sizeIndex = Number(e.target.value);
    s.price = s.sizes[s.sizeIndex].price;
    render();
  });

  function render() {
    const chosen = state.filter((s) => s && s.qty > 0);
    const line = (s) => `${s.qty} × ${s.name}${s.sizes && s.sizes.length > 1 ? " (" + s.sizes[s.sizeIndex].name + ")" : ""}`;
    summary.innerHTML = chosen.length
      ? chosen.map((s) => `<li><span>${esc(line(s))}</span><span>${money(s.qty * s.price)}</span></li>`).join("")
      : `<li class="muted"><span>Nothing added yet.</span></li>`;
    const total = chosen.reduce((t, s) => t + s.qty * (s.price || 0), 0);
    totalEl.textContent = money(total);
    hidden.value = chosen.map((s) => `${line(s)}  ${money(s.qty * s.price)}`).join("\n") + (chosen.length ? `\nEstimated total: ${money(total)}` : "");
    picker.querySelectorAll("details").forEach((d) => {
      const n = state.filter((s) => s && s.cat === d.dataset.cat).reduce((t, s) => t + s.qty, 0);
      d.querySelector("[data-count]").textContent = n ? `${n} added` : "";
    });
  }

  // Clear the picker after a successful send
  document.querySelector('form[data-form="pre-order"]')?.addEventListener("os:sent", () => {
    state.forEach((s) => { if (s) s.qty = 0; });
    picker.querySelectorAll("output").forEach((o) => (o.textContent = "0"));
    render();
  });
})();
