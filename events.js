/* Events: upcoming list, month calendar, and the home page preview.
   Source: a public Google Calendar (config.calendar) or, until that's set, data/events.json. */
(function () {
  const { esc, loadJSON, fmtTime, C } = window.OS;
  const listEl = document.getElementById("event-list");
  const calEl = document.getElementById("calendar");
  const homeEl = document.getElementById("home-events");
  if (!listEl && !calEl && !homeEl) return;

  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayStr = ymd(new Date());

  async function fetchEvents() {
    const cal = C.calendar || {};
    if (cal.id && cal.apiKey) {
      const params = new URLSearchParams({
        key: cal.apiKey, singleEvents: "true", orderBy: "startTime",
        timeMin: new Date(Date.now() - 86400000).toISOString(), maxResults: "60"
      });
      const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events?${params}`);
      if (!res.ok) throw new Error("calendar " + res.status);
      const data = await res.json();
      return (data.items || []).map((e) => {
        const allDay = !!e.start.date;
        const s = new Date(e.start.dateTime || e.start.date + "T00:00");
        const en = new Date(e.end?.dateTime || e.end?.date + "T00:00");
        return {
          title: e.summary || "Event",
          date: ymd(s),
          start: allDay ? null : `${pad(s.getHours())}:${pad(s.getMinutes())}`,
          end: allDay ? null : `${pad(en.getHours())}:${pad(en.getMinutes())}`,
          description: (e.description || "").replace(/<[^>]+>/g, " ").trim()
        };
      });
    }
    const data = await loadJSON("data/events.json");
    return data.events || [];
  }

  const whenText = (e) => {
    const d = new Date(e.date + "T00:00");
    const day = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    return e.start ? `${day}, ${fmtTime(e.start)}${e.end ? "–" + fmtTime(e.end) : ""}` : day;
  };
  const eventHTML = (e, i) => {
    const d = new Date(e.date + "T00:00");
    return `<li class="event" id="ev-${i}" data-date="${esc(e.date)}">
      <div class="event-date" aria-hidden="true"><span class="mo">${MONTHS[d.getMonth()].slice(0, 3)}</span><span class="d">${d.getDate()}</span></div>
      <div>
        <h3>${esc(e.title)}${e.sample ? '<span class="tag-sample">Example</span>' : ""}</h3>
        <p class="when">${esc(whenText(e))}</p>
        ${e.description ? `<p>${esc(e.description)}</p>` : ""}
      </div>
    </li>`;
  };

  fetchEvents().catch(() => []).then((all) => {
    const upcoming = all.filter((e) => e.date >= todayStr).sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || "")));

    if (homeEl) {
      if (!upcoming.length) { homeEl.closest("section")?.remove(); }
      else homeEl.innerHTML = `<ul class="event-list">${upcoming.slice(0, 3).map(eventHTML).join("")}</ul>`;
    }

    if (listEl) {
      listEl.innerHTML = upcoming.length
        ? `<ul class="event-list">${upcoming.map(eventHTML).join("")}</ul>`
        : `<p class="empty-state">Nothing on the calendar right now. New events are posted here and on Instagram first.</p>`;
    }

    if (calEl) {
      const byDate = {};
      upcoming.forEach((e, i) => { (byDate[e.date] ||= []).push(i); });
      let view = new Date(); view.setDate(1);

      const draw = () => {
        const y = view.getFullYear(), m = view.getMonth();
        const first = new Date(y, m, 1).getDay();
        const days = new Date(y, m + 1, 0).getDate();
        const prevDays = new Date(y, m, 0).getDate();
        let cells = "";
        for (let i = 0; i < first; i++) cells += `<span class="cal-day is-out" aria-hidden="true">${prevDays - first + i + 1}</span>`;
        for (let d = 1; d <= days; d++) {
          const key = `${y}-${pad(m + 1)}-${pad(d)}`;
          const evs = byDate[key];
          const cls = ["cal-day", key === todayStr ? "is-today" : "", evs ? "has-event" : ""].join(" ");
          cells += evs
            ? `<button type="button" class="${cls}" data-ev="${evs[0]}" aria-label="${MONTHS[m]} ${d}: ${esc(upcoming[evs[0]].title)}${evs.length > 1 ? " and more" : ""}">${d}</button>`
            : `<span class="${cls}">${d}</span>`;
        }
        const trailing = (7 - ((first + days) % 7)) % 7;
        for (let i = 1; i <= trailing; i++) cells += `<span class="cal-day is-out" aria-hidden="true">${i}</span>`;

        calEl.innerHTML = `
          <div class="cal-head">
            <button type="button" data-nav="-1" aria-label="Previous month">‹</button>
            <h3 aria-live="polite">${MONTHS[m]} ${y}</h3>
            <button type="button" data-nav="1" aria-label="Next month">›</button>
          </div>
          <div class="cal-grid">
            ${["S","M","T","W","T","F","S"].map((d) => `<span class="cal-dow" aria-hidden="true">${d}</span>`).join("")}
            ${cells}
          </div>
          <p class="cal-foot">Highlighted days have events. Tap one to see details.</p>`;
      };
      draw();

      calEl.addEventListener("click", (e) => {
        const nav = e.target.closest("[data-nav]");
        if (nav) { view.setMonth(view.getMonth() + Number(nav.dataset.nav)); draw(); return; }
        const day = e.target.closest("[data-ev]");
        if (day) {
          const target = document.getElementById("ev-" + day.dataset.ev);
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.add("is-flash");
            setTimeout(() => target.classList.remove("is-flash"), 1600);
          }
        }
      });
    }
  });
})();
