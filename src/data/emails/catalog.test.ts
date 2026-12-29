import { describe, expect, it } from "vitest";
import { getOnlineEmail, listOnlineEmails, listSentOnlineEmails } from "./index";

describe("online email catalog", () => {
  it("keeps the kids sale email as an unsent draft", () => {
    const email = getOnlineEmail("kids-sale-still-on");
    expect(email?.sent).toBe(false);
    expect(email?.pageTitle.length).toBeLessThanOrEqual(60);
    expect(email?.metaDescription.length).toBeLessThanOrEqual(155);
    expect(listOnlineEmails().some((entry) => entry.slug === "kids-sale-still-on")).toBe(true);
    expect(listSentOnlineEmails()).toEqual([]);
  });
});
