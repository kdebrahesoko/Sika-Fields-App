import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLanguage, matchesLocalizedSearch, setLanguage, translate } from "../language";
import { localizeProps } from "./jsx-runtime";

beforeEach(() => {
  vi.stubGlobal("window", {
    location: { pathname: "/", href: "https://sikafields.example/" },
    history: { replaceState: vi.fn() },
  });
  vi.stubGlobal("document", { documentElement: { lang: "en" } });
  vi.stubGlobal("localStorage", { setItem: vi.fn(), getItem: vi.fn() });
  setLanguage("en");
});

describe("public page localization", () => {
  it("keeps English as the default", () => {
    expect(getLanguage()).toBe("en");
    expect(localizeProps({ children: "About Us" })).toEqual({ children: "About Us" });
  });

  it("persists the language selection and sets the HTML language", () => {
    setLanguage("fr");
    expect(localStorage.setItem).toHaveBeenCalledWith("sikafields-language", "fr");
    expect(document.documentElement.lang).toBe("fr");
  });

  it("translates text, captions and accessible labels without changing values or URLs", () => {
    setLanguage("fr");
    expect(localizeProps({
      children: ["About Us", 10],
      "aria-label": "About Us",
      value: "About Us",
      href: "/articles",
      className: "About Us",
    })).toEqual({
      children: ["À propos", 10],
      "aria-label": "À propos",
      value: "About Us",
      href: "/articles",
      className: "About Us",
    });
  });

  it("preserves user/assistant message content marked not to translate", () => {
    setLanguage("fr");
    expect(localizeProps({ translate: "no", children: "About Us" })).toEqual({ translate: "no", children: "About Us" });
  });

  it("does not localize admin authoring controls or stored content", () => {
    setLanguage("fr");
    window.location.pathname = "/admin/posts";
    expect(localizeProps({ children: "About Us" })).toEqual({ children: "About Us" });
  });

  it("retains whitespace and falls back to the original for unknown text", () => {
    setLanguage("fr");
    expect(translate(" About   Us ")).toBe(" À propos ");
    expect(translate("A newly published article")).toBe("A newly published article");
  });

  it("finds French content with or without accents while keeping English searches working", () => {
    setLanguage("fr");
    expect(matchesLocalizedSearch("a propos", ["About Us"])).toBe(true);
    expect(matchesLocalizedSearch("about", ["About Us"])).toBe(true);
    expect(matchesLocalizedSearch("unrelated", ["About Us"])).toBe(false);
  });
});
