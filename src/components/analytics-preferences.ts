const PREFERENCES = "ollantaytambo-cookie-preferences";
export const ANALYTICS = "ollantaytambo-ga4-choice-v1";
const CHANGE = "ollantaytambo-cookie-preferences-changed";
const ID = "G-HXM22WWPKP";
const DISABLE = "ga-disable-G-HXM22WWPKP";
export const DEFAULTS = "1010";
type GAWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [DISABLE]?: boolean };
let loader: HTMLScriptElement | undefined;

export function getChoice(): "allow" | "deny" | null {
  try {
    const choice = localStorage.getItem(ANALYTICS);
    return choice === "allow" || choice === "deny" ? choice : null;
  } catch { return null; }
}
export function storedPreferences() {
  let value = DEFAULTS;
  try {
    const previous = localStorage.getItem(PREFERENCES);
    if (previous && /^1[01]{3}$/.test(previous)) value = previous;
  } catch { /* Default when storage is unavailable. */ }
  // The legacy analytics bit did not correspond to an active GA4 tag.
  return value.slice(0, 1) + (getChoice() === "allow" ? "1" : "0") + value.slice(2);
}
function stop() {
  const ga = window as GAWindow;
  ga[DISABLE] = true;
  for (const name of ["_ga", "_ga_" + ID.slice(2)]) {
    const expire = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
    document.cookie = expire;
    for (const host of [location.hostname, "ollantaytamboruins.com"]) document.cookie = `${expire}; Domain=${host}`;
  }
  if (loader) {
    loader.remove();
    // Discard the running GA script after disabling collection.
    location.reload();
  }
}
export function subscribe(onChange: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key !== PREFERENCES && event.key !== ANALYTICS && event.key !== null) return;
    if (getChoice() !== "allow" && loader) stop();
    onChange();
  };
  window.addEventListener("storage", storage);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener(CHANGE, onChange);
  };
}
export function savePreferences(value: string) {
  if (!/^1[01]{3}$/.test(value)) return false;
  const allow = value[1] === "1";
  if (!allow) (window as GAWindow)[DISABLE] = true;
  try {
    localStorage.setItem(PREFERENCES, value);
    localStorage.setItem(ANALYTICS, allow ? "allow" : "deny");
  } catch {
    if (!allow) {
      // Disable an initialized tag even when saving fails; don't reload into a retained opt-in.
      loader?.remove();
    }
    dispatchEvent(new Event(CHANGE));
    return false;
  }
  if (!allow) stop();
  dispatchEvent(new Event(CHANGE));
  return true;
}
export function start(path: string) {
  if (getChoice() !== "allow" || loader) return;
  const ga = window as GAWindow;
  ga[DISABLE] = false;
  ga.dataLayer ??= [];
  ga.gtag = function () { ga.dataLayer?.push(arguments); };
  ga.gtag("js", new Date());
  ga.gtag("config", ID, {page_location: location.origin + path, allow_google_signals: false, allow_ad_personalization_signals: false});
  loader = document.createElement("script");
  loader.async = true;
  loader.referrerPolicy = "no-referrer";
  loader.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.append(loader);
}
