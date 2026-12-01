document.querySelectorAll("img[data-thumbnail]").forEach((img) => {
  const fallback = () => {
    if (img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.src = `https://i.ytimg.com/vi/${img.dataset.thumbnail}/hqdefault.jpg`;
  };
  img.addEventListener("error", fallback);
  img.addEventListener("load", () => { if (img.naturalWidth < 200) fallback(); });
  if (img.complete && img.naturalWidth < 200) fallback();
});

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function fitRoutePreview() {
  const preview = document.querySelector(".hero__preview");
  if (!preview) return;
  const limit = preview.getBoundingClientRect().right - 8;
  preview.querySelectorAll(".line-stop").forEach((stop) => {
    const name = stop.querySelector(".line-stop__name");
    if (!name) return;
    const box = name.getBoundingClientRect();
    const cut = box.right > limit && box.left < limit;
    stop.classList.toggle("is-cut", cut);
  });
}

fitRoutePreview();
window.addEventListener("resize", fitRoutePreview);
if (document.fonts) document.fonts.ready.then(fitRoutePreview);
const header = document.querySelector("[data-header]");
const hero = document.querySelector(".hero");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

function setSolid() {
  if (!header) return;
  const limit = hero ? Math.max(hero.offsetHeight - header.offsetHeight - 24, 32) : 12;
  header.classList.toggle("is-solid", window.scrollY > limit);
}

setSolid();
window.addEventListener("scroll", setSolid, { passive: true });
window.addEventListener("resize", setSolid);

function setMenu(open) {
  if (!toggle || !nav || !header) return;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("is-open", open);
  header.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-lock", open);
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
}

document.querySelectorAll(".window__open").forEach((opener) => {
  const title = opener.getAttribute("data-title") || "";
  opener.addEventListener("click", (event) => {
    event.preventDefault();
    const id = opener.getAttribute("data-id");
    const frame = opener.closest(".window");
    if (!id || !frame) return;
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
    iframe.title = title;
    iframe.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.setAttribute("allowfullscreen", "");
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    frame.replaceChildren(iframe);
    iframe.focus();
  });
});

document.querySelectorAll("[data-play]").forEach((button) => {
  button.addEventListener("click", (event) => {
    const target = document.getElementById(button.getAttribute("data-play") || "");
    const opener = target?.querySelector(".window__open");
    if (!opener) return;
    event.preventDefault();
    opener.click();
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  });
});

if (!reduce) {
  const rows = document.querySelectorAll("[data-drift]");
  const drift = () => {
    if (window.innerWidth < 901) {
      rows.forEach((row) => {
        row.style.transform = "";
      });
      return;
    }
    rows.forEach((row) => {
      const section = row.closest(".carriage");
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const passed = window.innerHeight - rect.top;
      const progress = Math.min(1, Math.max(0, passed / total));
      row.style.transform = `translate3d(${(-progress * 28).toFixed(2)}px, 0, 0)`;
    });
  };
  drift();
  window.addEventListener("scroll", drift, { passive: true });
  window.addEventListener("resize", drift);

  const stops = document.querySelectorAll(".stop");
  if (stops.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const seg = entry.target.querySelector(".stop__seg");
          if (seg && !seg.dataset.drew) {
            seg.dataset.drew = "1";
            seg.animate(
              [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
              { duration: 520, easing: "ease-out", fill: "both" }
            );
          }
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );
    stops.forEach((stop) => observer.observe(stop));
  }
}

const currentStops = document.querySelectorAll(".route .stop");
if (currentStops.length) {
  const markCurrent = () => {
    let active = currentStops[0];
    const mark = window.innerHeight * 0.42;
    currentStops.forEach((stop) => {
      const rect = stop.getBoundingClientRect();
      if (rect.top < mark) active = stop;
    });
    currentStops.forEach((stop) => stop.classList.toggle("is-current", stop === active));
  };
  markCurrent();
  window.addEventListener("scroll", markCurrent, { passive: true });
}

const form = document.querySelector(".enquiry");
if (form) {
  const fields = {
    name: form.querySelector("#enquiry-name"),
    email: form.querySelector("#enquiry-email"),
    phone: form.querySelector("#enquiry-phone"),
    topic: form.querySelector("#enquiry-topic"),
    message: form.querySelector("#enquiry-message"),
    link: form.querySelector("#enquiry-link"),
  };

  function setError(input, message) {
    const field = input.closest(".field");
    const slot = field?.querySelector(".field-error");
    if (message) {
      input.setAttribute("aria-invalid", "true");
      field?.classList.add("is-invalid");
      if (slot) slot.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      field?.classList.remove("is-invalid");
      if (slot) slot.textContent = "";
    }
  }

  function validate() {
    let ok = true;
    const name = fields.name.value.trim();
    setError(fields.name, name ? "" : "Please add your name.");
    if (!name) ok = false;

    const email = fields.email.value.trim();
    if (!email) {
      setError(fields.email, "Please add an email address I can reply to.");
      ok = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(fields.email, "That email doesn't look right. Please check it.");
      ok = false;
    } else {
      setError(fields.email, "");
    }

    const phone = fields.phone.value.trim();
    const digits = phone.replace(/\D/g, "");
    if (phone && (digits.length < 8 || digits.length > 15)) {
      setError(fields.phone, "That number doesn't look right. Please check it.");
      ok = false;
    } else {
      setError(fields.phone, "");
    }

    if (!fields.topic.value) {
      setError(fields.topic, "Please pick what it's about.");
      ok = false;
    } else {
      setError(fields.topic, "");
    }

    const message = fields.message.value.trim();
    setError(fields.message, message ? "" : "Please add a short message.");
    if (!message) ok = false;

    const link = fields.link.value.trim();
    if (link && !/^https:\/\/\S+$/i.test(link)) {
      setError(fields.link, "Please check the link. It should start with https://");
      ok = false;
    } else {
      setError(fields.link, "");
    }

    return ok;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const company = form.querySelector("#enquiry-company");
    if (company && company.value.trim()) {
      form.dataset.state = "success";
      return;
    }
    if (!validate()) {
      form.dataset.state = "";
      const first = form.querySelector("[aria-invalid='true']");
      first?.focus();
      return;
    }
    const button = form.querySelector("[type='submit']");
    form.dataset.state = "sending";
    if (button) {
      button.disabled = true;
      button.textContent = "Sending...";
    }
    // Max wires the request here. Leave action="#" until then.
    window.setTimeout(() => {
      form.dataset.state = "error";
      if (button) {
        button.disabled = false;
        button.textContent = "Send enquiry";
      }
    }, 450);
  });
}
