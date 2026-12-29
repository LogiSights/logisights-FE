import { describe, expect, it } from "vitest";
import { safeReturnUrl, withReturnUrl } from "./return-url";

describe("safeReturnUrl", () => {
  it("keeps our own pages", () => {
    expect(safeReturnUrl("/sender/book?kg=3")).toBe("/sender/book?kg=3");
  });

  it.each([null, "", "https://example.com", "//example.com", "/\\example.com"])("refuses %s", (value) => {
    expect(safeReturnUrl(value)).toBeNull();
  });
});

describe("withReturnUrl", () => {
  it("adds the page only when there is one", () => {
    expect(withReturnUrl("/login", null)).toBe("/login");
    expect(withReturnUrl("/login", "/sender/book?from=KISUMU&kg=3")).toBe(
      "/login?returnUrl=%2Fsender%2Fbook%3Ffrom%3DKISUMU%26kg%3D3"
    );
  });
});
