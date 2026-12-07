import { describe, it, expect } from "vitest";
import { resolveSiteUrl, toValidOrigin, DEFAULT_SITE_URL, SITE_URL } from "@/lib/seo";

describe("toValidOrigin", () => {
  it("returns the origin for a valid https URL", () => {
    expect(toValidOrigin("https://citraland-surabaya.netlify.app")).toBe(
      "https://citraland-surabaya.netlify.app",
    );
  });

  it("strips path/query and trailing slash", () => {
    expect(toValidOrigin("https://example.com/some/path?x=1")).toBe(
      "https://example.com",
    );
    expect(toValidOrigin("https://example.com/")).toBe("https://example.com");
  });

  it("unwraps a pasted .env assignment", () => {
    expect(toValidOrigin('AUTH_URL="https://site.netlify.app"')).toBe(
      "https://site.netlify.app",
    );
  });

  it("returns null for malformed / empty / non-http values", () => {
    expect(toValidOrigin(undefined)).toBeNull();
    expect(toValidOrigin("")).toBeNull();
    expect(toValidOrigin("undefined")).toBeNull();
    expect(toValidOrigin("not-a-url")).toBeNull();
    expect(toValidOrigin("ftp://example.com")).toBeNull();
  });
});

describe("resolveSiteUrl", () => {
  it("uses the first valid candidate and skips malformed ones", () => {
    expect(resolveSiteUrl(["not-a-url", "https://good.example"])).toBe(
      "https://good.example",
    );
  });

  it("skips empty / undefined overrides", () => {
    expect(resolveSiteUrl([undefined, "", "https://good.example"])).toBe(
      "https://good.example",
    );
  });

  it("falls back to the production default when nothing is valid", () => {
    expect(resolveSiteUrl([])).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl([undefined, "garbage"])).toBe(DEFAULT_SITE_URL);
  });
});

describe("SITE_URL (module-level)", () => {
  it("is always a parseable absolute URL", () => {
    // Guards the root layout's `new URL(SITE_URL)` against build crashes.
    expect(() => new URL(SITE_URL)).not.toThrow();
    expect(SITE_URL).toMatch(/^https?:\/\//);
  });
});
