import { afterEach, describe, expect, it, vi } from "vitest";
import { computeScrollTarget, scrollToSection } from "./scrollToSection";

afterEach(() => vi.unstubAllGlobals());

describe("computeScrollTarget", () => {
  it("scrolls to document top for first-panel targets", () => {
    expect(
      computeScrollTarget({
        targetInFirstPanel: true,
        revealHeight: 3000,
        offsetInAncestor: 0,
        fallbackDocTop: 1200,
        hasScrollDrivenSticky: false,
        offsetInPanel: 0,
      }),
    ).toBe(1200);
  });

  it("uses reveal height for scroll-driven sticky sections", () => {
    expect(
      computeScrollTarget({
        targetInFirstPanel: true,
        revealHeight: 3000,
        offsetInAncestor: 0,
        fallbackDocTop: 1200,
        hasScrollDrivenSticky: true,
        offsetInPanel: 120,
      }),
    ).toBe(3120);
  });

  it("uses reveal height plus ancestor offset for second-panel targets", () => {
    expect(
      computeScrollTarget({
        targetInFirstPanel: false,
        revealHeight: 3000,
        offsetInAncestor: 96,
        fallbackDocTop: 200,
        hasScrollDrivenSticky: false,
        offsetInPanel: 0,
      }),
    ).toBe(3096);
  });
});

describe("homepage reveal navigation", () => {
  it.each([0, 500, 1400])("finds Projects at scroll position %i without using the short reveal spacer", scrollY => {
    const scrollTo = vi.fn();
    const firstPanel = { offsetHeight: 800, contains: () => false };
    const content = { offsetTop: 0, offsetParent: null };
    const target = {
      offsetTop: 64,
      offsetParent: content,
      closest: () => content,
      contains: () => false,
      getBoundingClientRect: () => ({ top: 864 - scrollY }),
    };
    vi.stubGlobal("window", { scrollY, scrollTo });
    vi.stubGlobal("document", { getElementById: (id: string) => id === "1st-panel" ? firstPanel : target });

    scrollToSection("projects");

    expect(scrollTo).toHaveBeenCalledWith({ top: 864, behavior: "smooth" });
  });

  it("uses normal document positioning outside the reveal layer", () => {
    const scrollTo = vi.fn();
    const firstPanel = { offsetHeight: 800, contains: () => false };
    const target = { closest: () => null, getBoundingClientRect: () => ({ top: 200 }) };
    vi.stubGlobal("window", { scrollY: 1000, scrollTo });
    vi.stubGlobal("document", { getElementById: (id: string) => id === "1st-panel" ? firstPanel : target });

    scrollToSection("other-section");

    expect(scrollTo).toHaveBeenCalledWith({ top: 1200, behavior: "smooth" });
  });
});
