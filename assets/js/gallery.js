/* Gallery grid + full-screen viewer. Photos and videos are listed in data/gallery.json.
   A video entry looks like: { "type": "video", "src": "assets/video/x.mp4", "poster": "assets/video/x.jpg", "alt": "..." } */
(function () {
  const { esc, loadJSON } = window.OS;
  const grid = document.getElementById("gallery");
  if (!grid) return;
  const box = document.getElementById("lightbox");
  const img = box.querySelector("img");
  const vid = box.querySelector("video");
  const cap = box.querySelector("p");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let items = [], at = 0;

  const open = (i) => {
    at = (i + items.length) % items.length;
    const it = items[at];
    if (it.type === "video") {
      img.hidden = true; vid.hidden = false;
      vid.src = it.src; vid.poster = it.poster || ""; vid.play().catch(() => {});
    } else {
      vid.pause(); vid.removeAttribute("src"); vid.hidden = true; img.hidden = false;
      img.src = it.src; img.alt = it.alt || "";
    }
    cap.textContent = it.alt || "";
    if (!box.open) box.showModal();
  };

  loadJSON("data/gallery.json").then((data) => {
    items = data.photos || [];
    grid.innerHTML = items.map((p, i) => p.type === "video"
      ? `<button type="button" data-i="${i}" class="is-video" aria-label="Play video: ${esc(p.alt)}">
           <video src="${esc(p.src)}" poster="${esc(p.poster || "")}" muted loop playsinline preload="none" aria-hidden="true"></video>
           <span class="play-badge" aria-hidden="true">▶</span></button>`
      : `<button type="button" data-i="${i}" aria-label="View larger: ${esc(p.alt)}"><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy"></button>`
    ).join("");
    // Videos play silently in the grid only while on screen
    if (!reduce && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
      }), { threshold: 0.4 });
      grid.querySelectorAll("video").forEach((v) => io.observe(v));
    }
  });

  grid.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) open(Number(b.dataset.i)); });
  box.addEventListener("close", () => vid.pause());
  box.querySelector(".lightbox-close").addEventListener("click", () => box.close());
  box.querySelector(".prev").addEventListener("click", () => open(at - 1));
  box.querySelector(".next").addEventListener("click", () => open(at + 1));
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") open(at - 1);
    if (e.key === "ArrowRight") open(at + 1);
  });
})();
