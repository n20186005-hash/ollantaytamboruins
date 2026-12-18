"use client";
import { useEffect, useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DetailLocale } from "@/i18n/detail-locales";
import { analyticsCopy, analyticsLinks } from "./analytics-copy";
import { getChoice, savePreferences, start, storedPreferences, subscribe } from "./analytics-preferences";

export default function AnalyticsPrompt({ locale, storageError }: { locale: DetailLocale; storageError: string }) {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribe, getChoice, () => null);
  const [failed, setFailed] = useState(false);
  const text = analyticsCopy[locale];
  const links = analyticsLinks[locale];
  useEffect(() => {
    if (choice === "allow" && pathname) start(pathname);
  }, [choice, pathname]);
  if (choice || pathname?.replace(/\/$/, "") === `/${locale}/cookies`) return null;
  function save(allow: boolean) {
    const current = storedPreferences();
    setFailed(!savePreferences(current.slice(0, 1) + (allow ? "1" : "0") + current.slice(2)));
  }
  return <aside aria-label={text.title} lang={locale} className="fixed bottom-2 right-2 z-50 max-w-sm rounded-lg border border-slate-300 bg-white p-4 text-slate-900 shadow-lg">
    <h2 className="font-semibold">{text.title}</h2>
    <p className="mt-1">{text.ask}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" className="rounded border border-slate-500 px-3 py-2" onClick={() => save(true)}>{text.allow}</button>
      <button type="button" className="rounded border border-slate-500 px-3 py-2" onClick={() => save(false)}>{text.deny}</button>
    </div>
    {failed && <p role="status">{storageError}</p>}
    <div className="mt-2 flex flex-wrap gap-3">
      <Link className="underline" href={`/${locale}/privacy#optional-analytics`}>{links.privacy}</Link>
      <Link className="underline" href={`/${locale}/cookies`}>{links.cookies}</Link>
    </div>
  </aside>;
}
