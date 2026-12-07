import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";
import { translate, useLanguage } from "@/lib/language";

const DEFAULT_WHATSAPP_NUMBER = "233552783253";
const DISPLAY_WHATSAPP_NUMBER = "+233 55 278 3253";

const QUICK_TOPICS = [
  "Hello SikaFields, I'd like to enroll my farm.",
  "Hello SikaFields, I'm interested in carbon credits.",
  "Hello SikaFields, I have a general enquiry.",
];

function getWhatsAppNumber(): string {
  const configured = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? "";
  const digits = configured.replace(/\D/g, "").replace(/^00/, "");
  return digits || DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsAppUrl(message?: string): string {
  const number = getWhatsAppNumber();
  const trimmed = message?.trim();
  if (!trimmed) return `https://wa.me/${number}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(trimmed)}`;
}

function WhatsAppLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function WhatsAppWidget() {
  const [location] = useLocation();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  const isHidden =
    location.startsWith("/admin") || location.includes("/studio");

  const isArticlePage =
    location.startsWith("/articles/") && !location.includes("/studio");

  if (isHidden) return null;

  const buttonBottomClass = isArticlePage
    ? "bottom-16 sm:bottom-20"
    : "bottom-5";

  const panelBottomClass = isArticlePage
    ? "bottom-32 sm:bottom-36"
    : "bottom-24";

  const openWhatsApp = (text: string) => {
    const url = buildWhatsAppUrl(text);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openWhatsApp(message || translate("Hello SikaFields, I'd like to learn more.", language));
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="whatsapp-panel"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className={`fixed right-4 z-50 w-[calc(100vw-2rem)] max-w-[340px] overflow-hidden rounded-2xl border border-emerald-100 bg-white ${panelBottomClass}`}
            style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.18)" }}
            role="dialog"
            aria-label={translate("Chat on WhatsApp Business", language)}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-[#075E54] text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                  <WhatsAppLogo className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-sm leading-tight">
                    SikaFields · WhatsApp Business
                  </p>
                  <p className="text-[11px] text-emerald-100 leading-tight">
                    {DISPLAY_WHATSAPP_NUMBER}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title={translate("Close", language)}
                aria-label={translate("Close WhatsApp chat", language)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 bg-[#ECE5DD]">
              <div className="rounded-2xl rounded-tl-sm bg-white p-3 text-sm text-gray-800 shadow-sm leading-relaxed">
                <p className="font-semibold text-xs text-[#075E54] mb-1">
                  SikaFields Team
                </p>
                <p>
                  {translate(
                    "Hi! Chat directly with our team on WhatsApp Business about farmer enrollment, carbon credits, or partnerships.",
                    language,
                  )}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => openWhatsApp(translate(topic, language))}
                    className="flex items-center justify-between gap-2 text-left text-xs px-3 py-2 rounded-xl bg-white/95 text-emerald-950 border border-emerald-200/70 hover:bg-emerald-50 hover:border-emerald-400 transition-colors font-medium shadow-xs"
                  >
                    <span>{translate(topic, language)}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#128C7E]" />
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white border-t border-gray-100 space-y-2"
            >
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 focus-within:border-[#25D366] focus-within:ring-1 focus-within:ring-[#25D366]/30">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={translate("Write a message…", language)}
                  aria-label={translate("WhatsApp message", language)}
                  className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400 text-gray-800"
                />
                <button
                  type="submit"
                  aria-label={translate("Start WhatsApp chat", language)}
                  className="w-8 h-8 rounded-lg bg-[#25D366] text-white flex items-center justify-center shrink-0 hover:bg-[#1EBE5D] transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              <a
                href={buildWhatsAppUrl(
                  message || translate("Hello SikaFields, I'd like to learn more.", language),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 w-full rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold py-2 transition-colors"
              >
                <WhatsAppLogo className="w-4 h-4" />
                {translate("Open in WhatsApp Business", language)}
              </a>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`fixed right-4 z-50 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:bg-[#1EBE5D] transition-colors ${buttonBottomClass}`}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        style={{ boxShadow: "0 4px 20px rgba(37,211,102,0.45)" }}
        aria-label={
          open
            ? translate("Close WhatsApp chat", language)
            : translate("Chat with us on WhatsApp Business", language)
        }
        title={translate("Chat on WhatsApp Business", language)}
        data-testid="whatsapp-widget-button"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="x"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span
              key="wa"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <WhatsAppLogo className="w-7 h-7" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}
