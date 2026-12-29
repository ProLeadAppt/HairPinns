import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { prepareOnlineEmailHtml } from "./onlineEmailHtml";

const source = readFileSync(resolve(process.cwd(), "src/data/emails/kids-sale-still-on.html"), "utf8");

describe("online email HTML", () => {
  it("keeps the approved sale wording and removes inbox-only markup", () => {
    const html = prepareOnlineEmailHtml(source);

    expect(html).toContain("Buy 3, Get 1 Free");
    expect(html).toContain("Shop the sale");
    expect(html).toContain("Jena x");
    expect(html).toContain("https://hairpinns.com/privacy/");
    expect(html).not.toMatch(/\{\{/);
    expect(html).not.toMatch(/\{%/);
    expect(html).not.toMatch(/unsubscribe/i);
    expect(html).not.toContain("open_tracking_block");
    expect(html).not.toContain("Summer holidays mean knots and tangles. Stock up on kids' favourites before school goes back.");
    expect(html).not.toContain("You're receiving this because you subscribed");
    expect(html).toContain("0416 037 663");
  });
});
