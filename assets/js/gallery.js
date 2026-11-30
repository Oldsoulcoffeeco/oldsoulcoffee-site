/* Gallery grid + full-screen viewer. Photos are listed in data/gallery.json. */
(function () {
  const { esc, loadJSON } = window.OS;
  const grid = document.getElementById("gallery");
  if (!grid) return;
  const box = document.getElementById("lightbox");
  const img = box.querySelector("img");
  const cap = box.querySelector("p");
  let photos = [], at = 0;

  const open = (i) => {
    at = (i + photos.length) % photos.length;
    img.src = photos[at].src; img.alt = photos[at].alt || "";
    cap.textContent = photos[at].alt || "";
    if (!box.open) box.showModal();
  };

  loadJSON("data/gallery.json").then((data) => {
    photos = data.photos || [];
    grid.innerHTML = photos.map((p, i) =>
      `<button type="button" data-i="${i}" aria-label="View larger: ${esc(p.alt)}"><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy"></button>`
    ).join("");
  });

  grid.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) open(Number(b.dataset.i)); });
  box.querySelector(".lightbox-close").addEventListener("click", () => box.close());
  box.querySelector(".prev").addEventListener("click", () => open(at - 1));
  box.querySelector(".next").addEventListener("click", () => open(at + 1));
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") open(at - 1);
    if (e.key === "ArrowRight") open(at + 1);
  });
})();
