/* Shared header, footer, social rail and helpers for every page. */
(function () {
  const C = window.OLD_SOUL || {};

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => (typeof n === "number" ? "$" + n.toFixed(2) : "");
  const loadJSON = async (path) => {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + " " + res.status);
    return res.json();
  };
  const fmtTime = (hhmm) => {
    if (!hhmm) return "";
    const [h, m] = hhmm.split(":").map(Number);
    const ap = h >= 12 ? "pm" : "am";
    const h12 = ((h + 11) % 12) + 1;
    return m ? `${h12}:${String(m).padStart(2, "0")}${ap}` : `${h12}${ap}`;
  };
  const fullAddress = () => C.address ? `${C.address.line1}, ${C.address.city}, ${C.address.state} ${C.address.zip || ""}`.trim() : "";
  const mapsSearch = () => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.mapQuery || fullAddress());
  const mapsDirections = () => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(C.mapQuery || fullAddress());
  const orderHref = () => C.orderUrl || "order.html";

  window.OS = { esc, money, loadJSON, fmtTime, fullAddress, mapsSearch, mapsDirections, orderHref, C };

  /* ---------- icons ---------- */
  const ICONS = {
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.82a4.28 4.28 0 0 1-1.04-2.82h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.77.12V9.77a5.7 5.7 0 1 0 4.93 5.63V9.1a7.33 7.33 0 0 0 4.29 1.38V7.4a4.3 4.3 0 0 1-3.25-1.58z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.76A3.06 3.06 0 1 1 15.06 12 3.07 3.07 0 0 1 12 15.06zM16.9 6a1.1 1.1 0 1 0 1.1 1.1A1.1 1.1 0 0 0 16.9 6zM21.95 8.1a6.1 6.1 0 0 0-.38-2.03 4.25 4.25 0 0 0-2.43-2.43A6.1 6.1 0 0 0 17.1 3.26C16.2 3.22 15.92 3.2 12 3.2s-4.2.02-5.1.06a6.1 6.1 0 0 0-2.03.38 4.25 4.25 0 0 0-2.43 2.43A6.1 6.1 0 0 0 2.06 8.1C2.02 9 2 9.28 2 12s.02 3 .06 3.9a6.1 6.1 0 0 0 .38 2.03 4.25 4.25 0 0 0 2.43 2.43 6.1 6.1 0 0 0 2.03.38c.9.04 1.18.06 5.1.06s4.2-.02 5.1-.06a6.1 6.1 0 0 0 2.03-.38 4.25 4.25 0 0 0 2.43-2.43 6.1 6.1 0 0 0 .38-2.03c.04-.9.06-1.18.06-3.9s-.02-3-.06-3.9zm-1.6 7.73a4.6 4.6 0 0 1-.29 1.55 2.7 2.7 0 0 1-1.55 1.55 4.6 4.6 0 0 1-1.55.29c-.88.04-1.15.05-4.96.05s-4.08-.01-4.96-.05a4.6 4.6 0 0 1-1.55-.29 2.7 2.7 0 0 1-1.55-1.55 4.6 4.6 0 0 1-.29-1.55C3.61 14.95 3.6 14.68 3.6 12s.01-2.95.05-3.83a4.6 4.6 0 0 1 .29-1.55 2.7 2.7 0 0 1 1.55-1.55 4.6 4.6 0 0 1 1.55-.29c.88-.04 1.15-.05 4.96-.05s4.08.01 4.96.05a4.6 4.6 0 0 1 1.55.29 2.7 2.7 0 0 1 1.55 1.55 4.6 4.6 0 0 1 .29 1.55c.04.88.05 1.15.05 3.83s-.01 2.95-.05 3.83z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-7.6h2.56l.38-2.97H13.4V8.54c0-.86.24-1.45 1.47-1.45h1.57V4.43a21 21 0 0 0-2.29-.12c-2.27 0-3.82 1.39-3.82 3.93v2.19H7.77v2.97h2.56V21z"/></svg>'
  };
  const LABELS = { tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook" };
  // Only accounts with a link in config.js are shown
  const socialLinks = (cls) => ["tiktok", "instagram", "facebook"].filter((k) => C.social && C.social[k]).map((k) =>
    `<a href="${esc(C.social[k])}" target="_blank" rel="noopener" class="${cls || ""}" aria-label="Old Soul on ${LABELS[k]}" title="${LABELS[k]}">${ICONS[k]}</a>`
  ).join("");

  /* ---------- hours ---------- */
  const todayIdx = new Date().getDay();
  const todayHours = () => {
    if (!Array.isArray(C.hours)) return null;
    const d = C.hours[todayIdx];
    if (d && d.note) return null;
    if (!d || !d.open) return "Closed today";
    return `Open today ${fmtTime(d.open)}–${fmtTime(d.close)}`;
  };
  // Footer hours: days with the same hours are grouped, Monday first (e.g. "Mon–Sat 6am–6pm", "Sunday Closed")
  const hoursTable = () => {
    if (!Array.isArray(C.hours)) return '<p class="muted">Hours coming soon.</p>';
    const label = (d) => d.note ? d.note : d.open ? fmtTime(d.open) + "–" + fmtTime(d.close) : "Closed";
    const week = [1, 2, 3, 4, 5, 6, 0].map((i) => ({ i, day: C.hours[i].day, text: label(C.hours[i]) }));
    const groups = [];
    week.forEach((d) => {
      const g = groups[groups.length - 1];
      if (g && g.text === d.text) g.days.push(d); else groups.push({ text: d.text, days: [d] });
    });
    const short = (d) => d.day.slice(0, 3);
    return '<table class="hours"><tbody>' + groups.map((g) => {
      const name = g.days.length === 1 ? g.days[0].day : `${short(g.days[0])}–${short(g.days[g.days.length - 1])}`;
      const today = g.days.some((d) => d.i === todayIdx);
      return `<tr class="${today ? "is-today" : ""}"><td>${esc(name)}</td><td>${esc(g.text)}</td></tr>`;
    }).join("") + "</tbody></table>";
  };
  window.OS.todayHours = todayHours;

  /* ---------- header ---------- */
  const page = document.body.dataset.page || "";
  const NAV = [
    { id: "menu", label: "Menu", href: "menu.html" },
    { id: "preorder", label: "Pre-Order", href: "preorder.html" },
    { id: "gift-cards", label: "Gift Cards", href: "gift-cards.html" },
    { id: "events", label: "Events", href: "events.html" },
    { id: "gallery", label: "Gallery", href: "gallery.html" },
    { id: "contact", label: "Contact", href: "contact.html" }
  ];
  const ext = C.orderUrl ? ' target="_blank" rel="noopener"' : "";
  const headerEl = document.getElementById("site-header");
  if (headerEl) {
    headerEl.className = "site-header";
    headerEl.innerHTML = `
      <div class="wrap header-inner">
        <a class="wordmark" href="index.html">
          <img src="assets/img/logo.png" alt="Old Soul Coffee Co. home" width="882" height="476">
        </a>
        <a class="btn btn--order mobile-order" href="${esc(orderHref())}"${ext}>Order Now</a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
        <nav class="nav" id="site-nav" aria-label="Main">
          ${NAV.map((n) => `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ""}>${n.label}</a>`).join("")}
          <a class="btn btn--order" href="${esc(orderHref())}"${ext}${page === "order" ? ' aria-current="page"' : ""}>Order Now</a>
          <div class="nav-social">${socialLinks()}</div>
        </nav>
      </div>`;

    const toggle = headerEl.querySelector(".nav-toggle");
    const nav = headerEl.querySelector(".nav");
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      headerEl.classList.toggle("menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

    if (document.body.classList.contains("home")) {
      const onScroll = () => headerEl.classList.toggle("is-solid", window.scrollY > 40);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  }

  /* ---------- social rail ---------- */
  const rail = document.createElement("aside");
  rail.className = "social-rail";
  rail.setAttribute("aria-label", "Follow Old Soul");
  rail.innerHTML = socialLinks();
  document.body.appendChild(rail);

  /* ---------- footer ---------- */
  const footerEl = document.getElementById("site-footer");
  if (footerEl) {
    footerEl.className = "site-footer";
    const embed = "https://www.google.com/maps?q=" + encodeURIComponent(C.mapQuery || fullAddress()) + "&output=embed";
    footerEl.innerHTML = `
      <div class="wrap footer-grid">
        <img class="footer-logo" src="assets/img/logo.png" alt="Old Soul Coffee Co." width="882" height="476" loading="lazy">
        <div>
          <h2>Visit</h2>
          <address>${esc(C.address?.line1)}<br>${esc(C.address?.city)}, ${esc(C.address?.state)} ${esc(C.address?.zip)}</address>
          <p style="margin-top:12px"><a class="text-link" href="${mapsDirections()}" target="_blank" rel="noopener">Get directions</a></p>
        </div>
        <div>
          <h2>Hours</h2>
          ${hoursTable()}
        </div>
        <div>
          <h2>Say hello</h2>
          ${C.phone ? `<p><a href="tel:${esc(C.phone.replace(/[^\d+]/g, ""))}">${esc(C.phone)}</a></p>` : ""}
          <p><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></p>
          <div class="social-links" style="margin-top:18px">${socialLinks()}</div>
        </div>
      </div>
      <a class="map-link" href="${mapsSearch()}" target="_blank" rel="noopener" aria-label="Open Old Soul Coffee Co. in Google Maps">
        <iframe src="${embed}" title="Map showing Old Soul Coffee Co." loading="lazy" tabindex="-1" referrerpolicy="no-referrer-when-downgrade"></iframe>
        <span class="btn map-cta">Open in Google Maps</span>
      </a>
      <div class="wrap footer-base">
        <span>&copy; ${new Date().getFullYear()} Old Soul Coffee Co.</span>
        <span>Manalapan, New Jersey</span>
      </div>`;
  }

  /* Social links that aren't set up yet shouldn't jump to the top of the page */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[data-pending="true"]');
    if (a) e.preventDefault();
  });
})();
