"use strict";

/* ── Shortcuts ── */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

/* Live Abuja clock: accent-colored analog face toggles to exact digital time. */
const clockButton = $("#liveClock");
const clockDisplay = $("#clockDisplay");
const clockIcon = $("#clockIcon");
const clockHourHand = $("#clockHourHand");
const clockMinuteHand = $("#clockMinuteHand");
let clockDigital = false;
const abujaClockParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const abujaDigitalTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Lagos",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
function updateClock() {
  const now = new Date();
  const parts = Object.fromEntries(
    abujaClockParts.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  const hour = Number(parts.hour);
  const minute = Number(parts.minute);
  const digitalTime = abujaDigitalTime.format(now).replace(/\s/g, "").toLowerCase();
  clockHourHand.setAttribute("transform", `rotate(${(hour % 12 + minute / 60) * 30} 16 16)`);
  clockMinuteHand.setAttribute("transform", `rotate(${minute * 6} 16 16)`);
  clockIcon.hidden = clockDigital;
  clockDisplay.hidden = !clockDigital;
  clockDisplay.textContent = digitalTime;
  clockDisplay.dateTime = now.toISOString();
  clockButton.classList.toggle("is-digital", clockDigital);
  clockButton.title = clockDigital ? "Show clock face" : "Show digital time";
  clockButton.setAttribute(
    "aria-label",
    clockDigital
      ? `Abuja time is ${digitalTime}. Show clock face.`
      : `Abuja time is ${digitalTime}. Show digital time.`,
  );
}
clockButton.addEventListener("click", () => {
  clockDigital = !clockDigital;
  updateClock();
});
function scheduleClockUpdate() {
  updateClock();
  window.setTimeout(scheduleClockUpdate, 60_000 - (Date.now() % 60_000) + 100);
}
scheduleClockUpdate();

/* ── Dark Mode ── */
const html = document.documentElement;
const tBtn = $("#themeToggle");
const saved = localStorage.getItem("echu-theme") || "light";
html.dataset.theme = saved;
tBtn.setAttribute("aria-checked", saved === "dark");
tBtn.addEventListener("click", () => {
  const next = html.dataset.theme === "dark" ? "light" : "dark";
  html.dataset.theme = next;
  localStorage.setItem("echu-theme", next);
});

/* ── Mobile Nav ── */
const navbar = $("#navbar");
const overlay = $("#overlay");
const openNav = () => {
  navbar.classList.add("active");
  overlay.classList.add("active");
  document.body.classList.add("no-scroll");
  $("#navOpen").setAttribute("aria-expanded", "true");
};
const closeNav = () => {
  navbar.classList.remove("active");
  overlay.classList.remove("active");
  document.body.classList.remove("no-scroll");
  $("#navOpen").setAttribute("aria-expanded", "false");
};
$("#navOpen").addEventListener("click", openNav);
$("#navClose").addEventListener("click", closeNav);
overlay.addEventListener("click", closeNav);
$$("[data-nav]").forEach((l) => l.addEventListener("click", closeNav));

/* ── Sticky header ── */
const header = $("#header");
window.addEventListener(
  "scroll",
  () => header.classList.toggle("scrolled", scrollY > 60),
  { passive: true },
);

/* ── Active nav link ── */
const sections = $$("section[id]");
const navLinks = $$("[data-nav]");
const secObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting)
        navLinks.forEach((l) =>
          l.classList.toggle(
            "active-link",
            l.getAttribute("href") === "#" + e.target.id,
          ),
        );
    });
  },
  { threshold: 0.4 },
);
sections.forEach((s) => secObs.observe(s));

/* ── Scroll Reveal ── */
$$('[data-reveal-delay]').forEach(
  (el) => (el.style.transitionDelay = el.dataset.revealDelay),
);
if ("IntersectionObserver" in window) {
  const revObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("revealed");
          revObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 },
  );
  $$("[data-reveal]").forEach((el) => {
    el.classList.add("reveal-pending");
    revObs.observe(el);
  });
}

/* ── Typed text ── */
const phrases = [
  "Frontend Engineer.",
  "React Developer.",
  "Product UI Builder.",
  "Problem Solver.",
];
const typedEl = $("#typed");
let pi = 0,
  ci = 0,
  deleting = false;
function type() {
  const word = phrases[pi];
  typedEl.textContent = deleting ? word.slice(0, ci--) : word.slice(0, ci++);
  let delay = deleting ? 50 : 90;
  if (!deleting && ci > word.length) {
    delay = 1800;
    deleting = true;
  } else if (deleting && ci < 0) {
    deleting = false;
    pi = (pi + 1) % phrases.length;
    ci = 0;
    delay = 400;
  }
  setTimeout(type, delay);
}
setTimeout(type, 800);

/* Expandable project descriptions */
$$("[data-description-toggle]").forEach((button) => {
  const details = document.getElementById(button.getAttribute("aria-controls"));
  if (!details) return;

  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(expanded));
    details.classList.toggle("is-collapsed", !expanded);
    button.textContent = expanded ? "Show less" : "Read more";
  });
});

/* ── Counter animation ── */
let counted = false;
const countObs = new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting || counted) return;
    counted = true;
    $$(".count").forEach((el) => {
      const target = +el.dataset.to,
        dur = 1500,
        step = target / (dur / 16);
      let cur = 0;
      const tick = () => {
        cur = Math.min(cur + step, target);
        el.textContent = Math.floor(cur);
        if (cur < target) requestAnimationFrame(tick);
      };
      tick();
    });
  },
  { threshold: 0.5 },
);
const statsEl = $("#stats");
if (statsEl) countObs.observe(statsEl);

/* ── Contact form (Netlify Forms) ── */
const form = $("#contactForm");
const setErr = (id, errId, bad) => {
  $("#" + id).classList.toggle("err", bad);
  $("#" + errId).classList.toggle("show", bad);
};
const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const formError = $("#formError");
const formErrorMessage = $("#formErrorMessage");
[
  ["fName", "errName"],
  ["fEmail", "errEmail"],
  ["fMsg", "errMsg"],
].forEach(([f, e]) => {
  $("#" + f).addEventListener("input", () => {
    setErr(f, e, false);
    formError.classList.remove("show");
  });
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#fName").value.trim(),
    email = $("#fEmail").value.trim(),
    msg = $("#fMsg").value.trim();
  setErr("fName", "errName", !name);
  setErr("fEmail", "errEmail", !validEmail(email));
  setErr("fMsg", "errMsg", !msg);
  if (!name || !validEmail(email) || !msg) return;

  formError.classList.remove("show");
  if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    formErrorMessage.textContent =
      "Local preview: Netlify Forms only accepts submissions on the published site. Please ";
    formError.classList.add("show");
    return;
  }

  const btn = $("#submitBtn");
  const originalBtn = btn.innerHTML; // keeps the send icon so we can restore it on failure
  btn.textContent = "Sending…";
  btn.disabled = true;

  fetch("/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(new FormData(form)).toString(),
  })
    .then((res) => {
      if (!res.ok) throw new Error("Submission failed");
      form.style.display = "none";
      $("#formOk").classList.add("show");
    })
    .catch(() => {
      btn.innerHTML = originalBtn;
      btn.disabled = false;
      formErrorMessage.textContent =
        "We couldn't send your message. Please try again, or ";
      formError.classList.add("show");
    });
});
