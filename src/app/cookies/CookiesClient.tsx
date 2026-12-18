"use client";

import { useSyncExternalStore, useState } from "react";
import type { DetailLocale } from "@/i18n/detail-locales";
import type { legalCopy } from "@/i18n/legal";

import { analyticsCopy } from "@/components/analytics-copy";
import { DEFAULTS, savePreferences, storedPreferences, subscribe } from "@/components/analytics-preferences";

export default function CookiesClient({ copy, locale }: { copy: (typeof legalCopy)[DetailLocale]["cookies"]; locale: DetailLocale }) {
  const stored = useSyncExternalStore(subscribe, storedPreferences, () => DEFAULTS);
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const selected = draft ?? stored;

  function save(value: string) {
    if (savePreferences(value)) {
      setDraft(null);
      setStatus(copy.saved);
    } else {
      setStatus(copy.failed);
    }
  }

  return (
    <>
      <p className="about-text">{copy.intro}</p>
      {copy.categories.map(([name, description, provider], index) => (
        <section className="info-card legal-cookie-card" key={name}>
          <h2>{name}</h2>
          <p className="about-text">{index === 1 ? analyticsCopy[locale].disclosure : description}</p>
          <p>{copy.provider} · {provider}</p>
          <label className="legal-cookie-toggle">
            <input type="checkbox" checked={selected[index] === "1"} disabled={index === 0} aria-label={name}
              onChange={e => {
                setDraft(selected.slice(0, index) + (e.target.checked ? "1" : "0") + selected.slice(index + 1));
                setStatus("");
              }} />
            {selected[index] === "1" ? copy.active : copy.inactive}
          </label>
        </section>
      ))}
      <section>
        <h2 className="section-title">{copy.title}</h2>
        <p className="about-text">{copy.notice}</p>
        <div className="legal-cookie-actions">
          <button type="button" className="highlight-item" onClick={() => save(selected)}>{copy.save}</button>
          <button type="button" className="highlight-item" onClick={() => save("1000")}>{copy.reject}</button>
        </div>
        <p role="status">{status}</p>
      </section>
    </>
  );
}
