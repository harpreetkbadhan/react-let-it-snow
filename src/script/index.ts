import { createElement } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { LetItSnow } from "../react/LetItSnow";
import type { LetItSnowProps } from "../react/LetItSnow";
import type { SnowControls } from "../react/useSnow";
import { readScriptOptions } from "./options";

/**
 * CDN entry: `<script src=".../snow.global.js" defer data-count="80"></script>`.
 * Mounts <LetItSnow> into its own element and exposes window.LetItSnow.
 */

declare const __VERSION__: string;

export interface ScriptApi {
  start: (options?: LetItSnowProps) => void;
  stop: () => void;
  controls: () => SnowControls | null;
  version: string;
}

const scriptOptions = readScriptOptions(
  typeof document !== "undefined" ? (document.currentScript as HTMLScriptElement | null) : null,
);
const controlsRef: { current: SnowControls | null } = { current: null };
let root: Root | null = null;
let host: HTMLElement | null = null;

function stop(): void {
  root?.unmount();
  host?.remove();
  root = null;
  host = null;
  controlsRef.current = null;
}

function start(options: LetItSnowProps = {}): void {
  stop();
  host = document.createElement("div");
  host.setAttribute("data-rlis-root", "");
  document.body.appendChild(host);
  root = createRoot(host);
  root.render(createElement(LetItSnow, { ...scriptOptions, ...options, controlsRef }));
}

const api: ScriptApi = {
  start,
  stop,
  controls: () => controlsRef.current,
  version: typeof __VERSION__ === "string" ? __VERSION__ : "0.0.0-dev",
};

if (typeof window !== "undefined") {
  (window as unknown as { LetItSnow: ScriptApi }).LetItSnow = api;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => start(), { once: true });
  else start();
}

export default api;
