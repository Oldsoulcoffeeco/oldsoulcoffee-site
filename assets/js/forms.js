/* Sends the Private Event and Pre-Order forms to the Google Apps Script web app
   (config.formEndpoint), which saves a row in the shop's Google Sheet and emails the shop. */
(function () {
  const { C, esc } = window.OS;

  document.querySelectorAll("form[data-form]").forEach((form) => {
    const status = form.querySelector(".form-status");
    const button = form.querySelector('button[type="submit"]');
    const label = button.textContent;

    const show = (kind, html) => {
      status.className = `form-status is-shown ${kind === "ok" ? "is-ok" : "is-err"}`;
      status.innerHTML = html;
      status.setAttribute("tabindex", "-1");
      status.focus({ preventScroll: true });
      status.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    form.addEventListener("input", (e) => {
      if (e.target.getAttribute("aria-invalid") === "true" && e.target.checkValidity()) e.target.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Field checks
      const bad = [...form.querySelectorAll("input, select, textarea")].filter((el) => !el.checkValidity());
      bad.forEach((el) => el.setAttribute("aria-invalid", "true"));
      if (bad.length) {
        show("err", `<p>Please fill in the highlighted fields.</p>`);
        bad[0].focus();
        return;
      }
      const items = form.querySelector('input[name="items"]');
      if (items && !items.value) {
        show("err", `<p>Add at least one item to your pre-order.</p>`);
        return;
      }

      // Collect values (checkbox groups become comma lists)
      const data = { form: form.dataset.form, page: location.pathname };
      new FormData(form).forEach((v, k) => { data[k] = data[k] ? data[k] + ", " + v : v; });
      if (data.website) return; // spam trap filled in: quietly do nothing

      if (!C.formEndpoint) {
        show("err", `<p>Online requests aren't switched on yet. Please email us at <a href="mailto:${esc(C.email)}">${esc(C.email)}</a> and we'll get right back to you.</p>`);
        return;
      }

      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const res = await fetch(C.formEndpoint, { method: "POST", body: JSON.stringify(data) }); // text/plain: no CORS preflight
        const out = await res.json().catch(() => ({}));
        if (!res.ok || out.ok === false) throw new Error(out.error || "send failed");
        form.reset();
        form.dispatchEvent(new CustomEvent("os:sent"));
        show("ok", `<p><strong>Thanks, ${esc(String(data.firstName || data.name || "").split(" ")[0])}. We got your ${data.form === "contact" ? "message" : "request"}.</strong> A confirmation is on its way to ${esc(data.email)}, and we'll be in touch soon.</p>`);
      } catch (err) {
        show("err", `<p>That didn't go through. Please try again, or email us at <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>.</p>`);
      } finally {
        button.disabled = false;
        button.textContent = label;
      }
    });
  });
})();
