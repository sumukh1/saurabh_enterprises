(() => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const nav = document.getElementById("primary-nav");
  const toggle = document.querySelector(".nav-toggle");

  const setNavOpen = (open) => {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => setNavOpen(!nav.classList.contains("is-open")));

    nav.addEventListener("click", (e) => {
      const target = e.target;
      if (target instanceof HTMLAnchorElement) setNavOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNavOpen(false);
    });

    document.addEventListener("click", (e) => {
      if (!nav.classList.contains("is-open")) return;
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (nav.contains(target) || toggle.contains(target)) return;
      setNavOpen(false);
    });
  }

  const setStatus = (el, message, kind) => {
    if (!el) return;
    el.textContent = message;
    el.style.color = kind === "error" ? "rgba(255, 159, 159, 0.95)" : "rgba(196, 255, 216, 0.9)";
  };

  const normalizePhone = (value) => value.replace(/[^\d+]/g, "").trim();

  const validate = (data) => {
    const name = (data.get("name") || "").toString().trim();
    const phone = normalizePhone((data.get("phone") || "").toString());
    const email = (data.get("email") || "").toString().trim();
    const service = (data.get("service") || "").toString().trim();
    const message = (data.get("message") || "").toString().trim();

    if (name.length < 2) return "Please enter your full name.";
    if (phone.length < 7) return "Please enter a valid phone number.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
    if (!service) return "Please select a service.";
    if (message && message.length < 10) return "Please add a short message (at least 10 characters).";
    return null;
  };

  const wireForm = (formId, statusId, options) => {
    const form = document.getElementById(formId);
    const status = document.getElementById(statusId);
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const error = validate(data);
      if (error) {
        setStatus(status, error, "error");
        return;
      }

      const name = (data.get("name") || "").toString().trim();
      const phone = normalizePhone((data.get("phone") || "").toString());
      const email = (data.get("email") || "").toString().trim();
      const service = (data.get("service") || "").toString().trim();
      const message = (data.get("message") || "").toString().trim();

      const subject = encodeURIComponent(`Service request: ${service}`);
      const body = encodeURIComponent(
        [
          `Name: ${name}`,
          `Phone: ${phone}`,
          email ? `Email: ${email}` : null,
          `Service: ${service}`,
          message ? `Message: ${message}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      );

      const mailto = `mailto:${options.to}?subject=${subject}&body=${body}`;
      setStatus(status, "Request submitted. If your email app does not open, please contact us directly.", "success");
      form.reset();

      if (options.openMailClient) {
        window.location.href = mailto;
      }
    });
  };

  wireForm("quickRequestForm", "quickRequestStatus", { to: "info@saurabhenterprises.com", openMailClient: false });
  wireForm("serviceRequestForm", "serviceRequestStatus", { to: "info@saurabhenterprises.com", openMailClient: false });
})();
