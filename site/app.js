// Landing page behaviour: copy buttons, and the "Dress this page" playground, which restarts this page's
// snow with new options through the package's own API (window.LetItSnow.start / controls).

function showStatus(btn, text) {
  const status = btn.closest("section, figure")?.querySelector(".copy-status");
  if (!status) return;
  status.textContent = text;
  setTimeout(() => (status.textContent = ""), 2500);
}

for (const btn of document.querySelectorAll("[data-copy]")) {
  btn.addEventListener("click", async () => {
    const text = document.getElementById(btn.dataset.copy)?.textContent.trim() ?? "";
    try {
      await navigator.clipboard.writeText(text);
      showStatus(btn, "Copied to your clipboard");
    } catch {
      showStatus(btn, "Copy didn't work here. Select the text and copy it.");
    }
  });
}

// ---------- playground ----------

const BASE = { count: 110, controls: false, maxPileHeight: 14 };
const settings = { theme: "auto", flakeStyle: "dot", snowman: false, icicles: false, countdown: false };

function reactLine() {
  const props = [];
  if (settings.theme !== "auto") props.push(`theme="${settings.theme}"`);
  if (settings.flakeStyle !== "dot") props.push(`flakeStyle="${settings.flakeStyle}"`);
  for (const key of ["snowman", "icicles", "countdown"]) if (settings[key]) props.push(key);
  if (props.length === 0) return "<LetItSnow />";
  if (props.length === 1) return `<LetItSnow ${props[0]} />`;
  return `<LetItSnow
  ${props.join("\n  ")}
/>`;
}

function scriptLine() {
  const attrs = [];
  if (settings.theme !== "auto") attrs.push(`data-theme="${settings.theme}"`);
  if (settings.flakeStyle !== "dot") attrs.push(`data-flake-style="${settings.flakeStyle}"`);
  for (const key of ["snowman", "icicles", "countdown"]) if (settings[key]) attrs.push(`data-${key}="true"`);
  const lines = ["<script src=\"https://unpkg.com/react-let-it-snow/dist/snow.global.js\" defer", ...attrs];
  return attrs.length ? `${lines.join("\n  ")}>\n</script>` : `${lines[0]}></script>`;
}

function apply() {
  document.getElementById("code-react").textContent = reactLine();
  document.getElementById("code-script").textContent = scriptLine();
  window.LetItSnow?.start({ ...BASE, ...settings, theme: settings.theme === "auto" ? undefined : settings.theme });
}

for (const seg of document.querySelectorAll("[data-option]")) {
  const key = seg.dataset.option;
  for (const btn of seg.querySelectorAll("button")) {
    btn.addEventListener("click", () => {
      for (const b of seg.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
      settings[key] = btn.dataset.value;
      apply();
    });
  }
}

for (const btn of document.querySelectorAll("[data-toggle]")) {
  btn.addEventListener("click", () => {
    const key = btn.dataset.toggle;
    settings[key] = !settings[key];
    btn.setAttribute("aria-pressed", String(settings[key]));
    apply();
  });
}

// The snow script loads after this one; enable the live buttons once it has started.
const live = document.querySelector("[data-live-controls]");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduced) {
  document.querySelector("[data-motion-note]").hidden = false;
  for (const b of document.querySelectorAll(".playground button:not([data-copy])")) b.disabled = true;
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
        const controls = window.LetItSnow.controls();
        if (!controls) return;
        if (btn.dataset.snowAction === "melt" && controls.melting) controls.restart();
        else controls[btn.dataset.snowAction]?.();
        if (btn.dataset.snowAction === "melt") btn.textContent = controls.melting ? "Melt it" : "Bring it back";
      });
    }
  };
  wake();
}
