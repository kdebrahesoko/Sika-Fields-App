import { describe, expect, it } from "vitest";
import { optimizeSanityImageUrl } from "./sanity";

describe("optimizeSanityImageUrl", () => {
  it("requests a responsive, modern format for Sanity CDN images", () => {
    const result = optimizeSanityImageUrl(
      "https://cdn.sanity.io/images/project/dataset/image-1600x1200.jpg",
      960,
      80,
    );

    expect(result).toBeDefined();
    const url = new URL(result!);
    expect(url.searchParams.get("auto")).toBe("format");
    expect(url.searchParams.get("fit")).toBe("max");
    expect(url.searchParams.get("w")).toBe("960");
    expect(url.searchParams.get("q")).toBe("80");
  });

  it("leaves non-Sanity image URLs unchanged", () => {
    const externalUrl = "https://images.example.org/photo.jpg";
    expect(optimizeSanityImageUrl(externalUrl)).toBe(externalUrl);
  });
});
