// The cracker pull, the copy buttons and the "Everything that fell out" keys.
// The snow itself is the real package (snow.global.js, loaded after this file).

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- copy ---------- */

function say(btn, text) {
  const status = btn.closest("figure, section")?.querySelector(".copy-status");
  if (!status) return;
  status.textContent = text;
  clearTimeout(status._t);
  status._t = setTimeout(() => (status.textContent = ""), 2500);
}

for (const btn of document.querySelectorAll("[data-copy]")) {
  btn.addEventListener("click", async () => {
    const text = document.getElementById(btn.dataset.copy)?.textContent.trim() ?? "";
    try {
      await navigator.clipboard.writeText(text);
      say(btn, "Copied. Paste it into your terminal or page.");
    } catch {
      say(btn, "Copy didn't work here. Select the text and copy it.");
    }
  });
}

/* ---------- the snow's settings ---------- */

const BASE = { count: 40, controls: false, maxPileHeight: 14 };
const settings = { theme: "auto", flakeStyle: "dot", snowman: false, icicles: false, countdown: false };
let pulled = false;

function snowOptions(extra = {}) {
  return {
    ...BASE,
    ...(pulled ? { count: 150 } : {}),
    ...settings,
    theme: settings.theme === "auto" ? undefined : settings.theme,
    ...extra,
  };
}

function reactLine() {
  const props = [];
  if (settings.theme !== "auto") props.push(`theme="${settings.theme}"`);
  if (settings.flakeStyle !== "dot") props.push(`flakeStyle="${settings.flakeStyle}"`);
  for (const key of ["snowman", "icicles", "countdown"]) if (settings[key]) props.push(key);
  if (props.length === 0) return "<LetItSnow />";
  if (props.length === 1) return `<LetItSnow ${props[0]} />`;
  return `<LetItSnow\n  ${props.join("\n  ")}\n/>`;
}

function scriptLine() {
  const attrs = [];
  if (settings.theme !== "auto") attrs.push(`data-theme="${settings.theme}"`);
  if (settings.flakeStyle !== "dot") attrs.push(`data-flake-style="${settings.flakeStyle}"`);
  for (const key of ["snowman", "icicles", "countdown"]) if (settings[key]) attrs.push(`data-${key}="true"`);
  const head = '<script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js" defer';
  return attrs.length ? `${head}\n  ${attrs.join("\n  ")}>\n</script>` : `${head}></script>`;
}

function applySettings() {
  document.getElementById("code-react").textContent = reactLine();
  document.getElementById("code-script").textContent = scriptLine();
  if (!reduced) window.LetItSnow?.start(snowOptions());
}

for (const set of document.querySelectorAll("[data-option]")) {
  const key = set.dataset.option;
  for (const btn of set.querySelectorAll("button")) {
    btn.addEventListener("click", () => {
      for (const b of set.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
      settings[key] = btn.dataset.value;
      applySettings();
    });
  }
}

for (const btn of document.querySelectorAll("[data-toggle]")) {
  btn.addEventListener("click", () => {
    const key = btn.dataset.toggle;
    settings[key] = !settings[key];
    btn.setAttribute("aria-pressed", String(settings[key]));
    applySettings();
  });
}

/* ---------- live weather keys (need the snow running) ---------- */

const live = document.querySelector("[data-live-controls]");
if (reduced) {
  document.querySelector("[data-motion-note]").hidden = false;
  for (const b of document.querySelectorAll(".keys button")) b.disabled = true;
} else if (live) {
  let tries = 0;
  const wake = () => {
    if (!window.LetItSnow?.controls?.()) {
      if (tries++ < 40) setTimeout(wake, 150);
      return;
    }
    for (const btn of live.querySelectorAll("[data-snow-action]")) {
      btn.disabled = false;
      btn.addEventListener("click", () => {
        const c = window.LetItSnow.controls();
        if (!c) return;
        if (btn.dataset.snowAction === "melt") {
          if (c.melting) c.restart();
          else c.melt();
          btn.textContent = c.melting ? "Melt" : "Bring it back";
        } else {
          c.gust();
        }
      });
    }
  };
  wake();
}

/* ---------- the cracker ---------- */

const cracker = document.querySelector("[data-cracker]");
const hero = cracker?.closest(".hero");
const SNAP_AT = 70;

function snap() {
  if (!hero || hero.classList.contains("is-snapped")) return;
  pulled = true;
  for (const half of cracker.querySelectorAll("[data-half]")) half.style.transform = "";
  hero.classList.add("is-snapped");
  for (const b of document.querySelectorAll("[data-pull]")) b.textContent = "Pull again";
  if (reduced) return;
  window.LetItSnow?.start(snowOptions({ santa: { firstDelay: 1.2 } }));
  window.LetItSnow?.controls()?.gust?.();
  // A present tumbles out of the middle of the cracker.
  const r = cracker.getBoundingClientRect();
  [-0.12, 0, 0.12].forEach((dx, i) => {
    setTimeout(() => window.LetItSnow?.controls()?.dropPresent?.(r.left + r.width * (0.5 + dx), r.top + r.height / 2), 300 + i * 160);
  });
}

function reset() {
  hero?.classList.remove("is-snapped");
}

for (const btn of document.querySelectorAll("[data-pull]")) {
  btn.addEventListener("click", () => {
    if (hero?.classList.contains("is-snapped")) {
      reset();
      if (btn.closest(".close")) hero.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      setTimeout(snap, reduced ? 0 : 700);
    } else {
      snap();
    }
  });
}

// Drag either end: the half stretches with the pointer and snaps past SNAP_AT pixels.
for (const half of cracker?.querySelectorAll("[data-half]") ?? []) {
  const dir = half.dataset.half === "l" ? -1 : 1;
  let startX = 0;
  let dragging = false;
  half.addEventListener("pointerdown", (e) => {
    if (hero.classList.contains("is-snapped")) return;
    dragging = true;
    startX = e.clientX;
    half.setPointerCapture(e.pointerId);
    half.style.transition = "none";
  });
  half.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const pull = Math.max(0, (e.clientX - startX) * dir);
    half.style.transform = `translateX(${dir * Math.min(pull, SNAP_AT + 30) * 0.7}px)`;
    if (pull > SNAP_AT) {
      dragging = false;
      half.style.transition = "";
      snap();
    }
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    half.style.transition = "";
    half.style.transform = "";
  };
  half.addEventListener("pointerup", release);
  half.addEventListener("pointercancel", release);
}
