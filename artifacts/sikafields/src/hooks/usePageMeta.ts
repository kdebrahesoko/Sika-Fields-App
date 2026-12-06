import { useEffect } from "react";

interface PageMeta {
  title: string;
  description: string;
  image?: string;
}

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  const created = !el;
  const previous = el?.getAttribute("content") ?? null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
  return () => {
    if (!el) return;
    if (created) el.remove();
    else if (previous !== null) el.setAttribute("content", previous);
  };
}

/** Sets title, description and Open Graph tags; restores previous values on unmount. */
export function usePageMeta({ title, description, image }: PageMeta) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    const url = window.location.href;
    const cleanups = [
      upsertMeta("name", "description", description),
      upsertMeta("property", "og:title", title),
      upsertMeta("property", "og:description", description),
      upsertMeta("property", "og:type", "article"),
      upsertMeta("property", "og:url", url),
      upsertMeta("name", "twitter:title", title),
      upsertMeta("name", "twitter:description", description),
      ...(image ? [upsertMeta("property", "og:image", image), upsertMeta("name", "twitter:image", image)] : []),
    ];
    return () => {
      document.title = prevTitle;
      cleanups.forEach((c) => c());
    };
  }, [title, description, image]);
}
