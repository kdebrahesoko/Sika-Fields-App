import { jsx as reactJsx, Fragment } from "react/jsx-runtime";
import type { ElementType, Key } from "react";
import { getLanguage, isPublicLanguageEnabled, translate } from "../language";

export { Fragment };

function displayText(value: unknown): unknown {
  if (typeof value === "string") return translate(value);
  if (Array.isArray(value)) return value.map(displayText);
  return value;
}

/**
 * Localize JSX display strings before React owns the DOM. This covers static
 * copy and CMS/gallery strings without changing slugs, filter values or data.
 * Unlike DOM translators, it never mutates React's rendered text nodes.
 */
export function localizeProps(props: unknown): unknown {
  if (!props || typeof props !== "object" || getLanguage() !== "fr" || !isPublicLanguageEnabled()) return props;
  const source = props as Record<string, unknown>;
  if (source.translate === "no") return props;
  const localized = { ...source };
  if ("children" in source) localized.children = displayText(source.children);
  for (const key of ["title", "alt", "placeholder", "aria-label", "label"]) {
    if (typeof source[key] === "string") localized[key] = translate(source[key]);
  }
  return localized;
}

export function jsx(type: ElementType, props: unknown, key?: Key) {
  return reactJsx(type, localizeProps(props), key);
}

export const jsxs = jsx;
