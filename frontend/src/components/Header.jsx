import React from "react";

export default function Header() {
  return (
    <header className="border-b border-ink/10 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-steel">CloudSeer</p>
          <h1 className="text-2xl font-semibold text-ink">We prevent cost fires</h1>
        </div>
        <div className="rounded-full border border-ink/10 bg-fog px-3 py-1 text-xs text-ink/70">
          Live AWS Free Tier
        </div>
      </div>
    </header>
  );
}
