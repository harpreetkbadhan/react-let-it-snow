// Landing page behaviour: copy buttons and buttons that drive this page's snow.

function copyText(id) {
  const el = document.getElementById(id);
  return el ? el.textContent.trim() : "";
}

for (const btn of document.querySelectorAll("[data-copy]")) {
  btn.addEventListener("click", async () => {
    const status = btn.parentElement.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText(copyText(btn.dataset.copy));
      if (status) status.textContent = "Copied to your clipboard";
    } catch {
      if (status) status.textContent = "Copy didn't work here. Select the command and copy it.";
    }
    if (status) setTimeout(() => (status.textContent = ""), 2500);
  });
}

// The snow script (loaded after this one) exposes window.LetItSnow.controls() once it starts.
const live = document.querySelector("[data-live-controls]");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (live && reduced) {
  document.querySelector("[data-motion-note]").hidden = false;
} else if (live) {
  let tries = 0;
  const wake = () => {
    const controls = window.LetItSnow?.controls?.();
    if (!controls) {
      if (tries++ < 40) setTimeout(wake, 150);
      return;
    }
    for (const btn of live.querySelectorAll("[data-snow-action]")) {
      btn.disabled = false;
      btn.addEventListener("click", () => window.LetItSnow.controls()?.[btn.dataset.snowAction]?.());
    }
  };
  wake();
}
