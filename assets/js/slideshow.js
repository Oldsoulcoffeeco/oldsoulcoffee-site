/* Photo slideshow: one large photo, arrows, swipe, and a thumbnail bar.
   <div data-slideshow="listName"> reads that list from data/gallery.json. */
(function () {
  const { esc, loadJSON } = window.OS;
  document.querySelectorAll("[data-slideshow]").forEach(async (root) => {
    const data = await loadJSON("data/gallery.json").catch(() => ({}));
    const photos = data[root.dataset.slideshow] || data.photos || [];
    if (!photos.length) { root.remove(); return; }
    let at = 0;

    root.innerHTML = `
      <div class="slide-stage">
        ${photos.map((p, i) => `<img src="${esc(p.src)}" alt="${esc(p.alt)}" ${i ? 'loading="lazy"' : ""} class="${i ? "" : "is-current"}" aria-hidden="${i ? "true" : "false"}"${p.position ? ` style="object-position:${esc(p.position)}"` : ""}>`).join("")}
        ${photos.length > 1 ? `
          <button type="button" class="slide-arrow prev" aria-label="Previous photo">‹</button>
          <button type="button" class="slide-arrow next" aria-label="Next photo">›</button>
          <span class="slide-count" aria-live="polite"></span>` : ""}
      </div>
      ${photos.length > 1 ? `<div class="slide-thumbs">${photos.map((p, i) =>
        `<button type="button" data-i="${i}" aria-label="Show photo ${i + 1}: ${esc(p.alt)}"><img src="${esc(p.thumb || p.src.replace(/w=\d+/, "w=240"))}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}`;

    const imgs = [...root.querySelectorAll(".slide-stage img")];
    const thumbs = [...root.querySelectorAll(".slide-thumbs button")];
    const count = root.querySelector(".slide-count");

    const go = (i) => {
      at = (i + photos.length) % photos.length;
      imgs.forEach((img, n) => { img.classList.toggle("is-current", n === at); img.setAttribute("aria-hidden", String(n !== at)); });
      thumbs.forEach((t, n) => t.setAttribute("aria-current", String(n === at)));
      const strip = root.querySelector(".slide-thumbs"), t = thumbs[at];
      if (strip && t) { // scroll only the thumbnail bar, never the page
        const l = t.offsetLeft - strip.offsetLeft, r = l + t.offsetWidth;
        if (l < strip.scrollLeft) strip.scrollLeft = l - 8;
        else if (r > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = r - strip.clientWidth + 8;
      }
      if (count) count.textContent = `${at + 1} / ${photos.length}`;
    };
    go(0);

    root.querySelector(".prev")?.addEventListener("click", () => go(at - 1));
    root.querySelector(".next")?.addEventListener("click", () => go(at + 1));
    thumbs.forEach((t) => t.addEventListener("click", () => go(Number(t.dataset.i))));
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") go(at - 1);
      if (e.key === "ArrowRight") go(at + 1);
    });

    // Swipe on phones
    const stage = root.querySelector(".slide-stage");
    let x0 = null;
    stage.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    stage.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1));
    });
  });
})();
