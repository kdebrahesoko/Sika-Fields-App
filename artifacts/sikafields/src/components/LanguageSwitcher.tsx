import { Languages } from "lucide-react";
import { useLocation } from "wouter";
import { setLanguage, useLanguage, type Language } from "@/lib/language";

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const language = useLanguage();
  return (
    <label className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm ${className}`} translate="no">
      <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{language === "fr" ? "Langue du site" : "Website language"}</span>
      <select
        aria-label={language === "fr" ? "Langue du site" : "Website language"}
        value={language}
        onChange={(event) => setLanguage(event.target.value as Language)}
        className="max-w-28 cursor-pointer rounded bg-transparent py-1 pr-1 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        data-testid="language-switcher"
      >
        <option value="en" className="bg-white text-emerald-950">English</option>
        <option value="fr" className="bg-white text-emerald-950">Français</option>
      </select>
    </label>
  );
}

export function PageLanguageSwitcher() {
  const [location] = useLocation();
  if (location === "/" || /\/admin|\/studio|\/sign-in|\/sign-up/.test(location)) return null;
  return (
    <div className="fixed right-3 top-3 z-50 rounded-xl border border-emerald-100 bg-white/95 text-emerald-950 shadow-sm backdrop-blur">
      <LanguageSwitcher />
    </div>
  );
}
