import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isProductionAnalyticsHost } from "./productionAnalyticsHost";

describe("production analytics host", () => {
  it("allows only the live hairpinns.com hosts", () => {
    expect(isProductionAnalyticsHost("hairpinns.com")).toBe(true);
    expect(isProductionAnalyticsHost("www.hairpinns.com")).toBe(true);
    expect(isProductionAnalyticsHost("localhost")).toBe(false);
    expect(isProductionAnalyticsHost("127.0.0.1")).toBe(false);
    expect(isProductionAnalyticsHost("deploy-preview-126--hairpinns.netlify.app")).toBe(false);
    expect(isProductionAnalyticsHost(undefined)).toBe(false);
  });

  it("keeps the verbatim Ahrefs script behind the production host gate", () => {
    const source = readFileSync(new URL("../components/tracking/TrackingScripts.tsx", import.meta.url), "utf8");
    expect(source).toContain('const AHREFS_ANALYTICS_SRC = "https://analytics.ahrefs.com/analytics.js"');
    expect(source).toContain('const AHREFS_ANALYTICS_KEY = "d2Zk/XQyE74K/ygD0c3GcA"');
    expect(source).toContain("script.src = AHREFS_ANALYTICS_SRC");
    expect(source).toContain('script.setAttribute("data-key", AHREFS_ANALYTICS_KEY)');
    expect(source).toContain("script.async = true");
    expect(source).toContain("isProductionAnalyticsHost(window.location.hostname)");
  });
});
