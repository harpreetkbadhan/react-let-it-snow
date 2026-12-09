"use client";

import { useState } from "react";
import { Countdown, Icicles, SantaSleigh, SnowProvider, Snowfall, useSnow } from "react-let-it-snow";

interface Extras {
  countdown: boolean;
  icicles: boolean;
  snowman: boolean;
}

const STYLE_NAMES = { dot: "Soft", crystal: "Crystal", sparkle: "Sparkle" } as const;

function TopButtons() {
  const snow = useSnow();
  return (
    <div className="top-buttons">
      <button type="button" className="pill" onClick={snow.toggle} disabled={!snow.ready} aria-pressed={snow.paused}>
        {snow.paused ? "Resume" : "Pause"}
      </button>
      <button type="button" className="pill" onClick={snow.restart} disabled={!snow.ready}>
        Restart
      </button>
    </div>
  );
}

function BottomButtons() {
  const snow = useSnow();
  return (
    <div className="bottom-buttons">
      <button type="button" className="chip" onClick={() => snow.gust()} disabled={!snow.ready}>
        Gust of wind
      </button>
      <button type="button" className="chip" onClick={() => snow.moreSnow()} disabled={!snow.ready}>
        More snow
      </button>
      <button type="button" className="chip" onClick={snow.cycleFlakeStyle} disabled={!snow.ready}>
        Flake style: {STYLE_NAMES[snow.flakeStyle]}
      </button>
      <button type="button" className="chip" onClick={snow.melt} disabled={!snow.ready || snow.melting}>
        Melt the snow
      </button>
    </div>
  );
}

function ExtraToggles({ extras, onChange }: { extras: Extras; onChange: (next: Extras) => void }) {
  const item = (key: keyof Extras, label: string) => (
    <label className="toggle">
      <input type="checkbox" checked={extras[key]} onChange={(e) => onChange({ ...extras, [key]: e.target.checked })} />
      {label}
    </label>
  );
  return (
    <div className="extras">
      <span className="extras-title">Extras:</span>
      {item("countdown", "Countdown")}
      {item("icicles", "Icicles")}
      {item("snowman", "Snowman")}
      <a href="/plain/new-year.html">New Year fireworks preview →</a>
      <span className="hint">Tip: click Santa's sleigh to drop a present.</span>
    </div>
  );
}

function MockSite({ snowman }: { snowman: boolean }) {
  return (
    <div className="window">
      <div className="window-bar">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="url" />
      </div>
      <div className="window-body">
        <Snowfall fullScreen={false} zIndex={2} count={180} snowman={snowman ? { height: 56 } : false} maxGroundHeight={snowman ? 34 : 22} />
        <header className="site-nav">
          <span className="logo" data-snow-pile />
          <span className="bar w-160" />
          <nav>
            <span className="bar w-84" />
            <span className="bar w-84" />
            <span className="bar w-84" />
          </nav>
        </header>
        <div className="hero">
          <span className="bar title w-70p" />
          <span className="bar title w-48p" />
          <span className="bar thin w-75p" />
          <span className="bar thin w-58p" />
          <span className="cta" data-snow-pile />
        </div>
        <div className="cards">
          {[0, 1].map((i) => (
            <article key={i} className="card" data-snow-pile>
              <span className="bar w-34p" />
              <span className="bar faint w-62p" />
              <span className="bar faint w-46p" />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [extras, setExtras] = useState<Extras>({ countdown: false, icicles: false, snowman: false });
  return (
    <SnowProvider>
      {extras.countdown && <Countdown />}
      {extras.icicles && <Icicles />}
      <SantaSleigh firstDelay={2} />
      <main className="page">
        <section className="intro">
          <h1>react-let-it-snow</h1>
          <p>Snow that falls, piles up on your cards, blows in the wind and melts. Move your cursor through it, and brush over the piles to clear them. For React and Next.js.</p>
          <code className="install">npx react-let-it-snow init</code>{" "}
          <a className="install-link" href="/install">All ways to install →</a>
        </section>
        <section className="stage">
          <TopButtons />
          <MockSite snowman={extras.snowman} />
        </section>
        <BottomButtons />
        <ExtraToggles extras={extras} onChange={setExtras} />
      </main>
    </SnowProvider>
  );
}
