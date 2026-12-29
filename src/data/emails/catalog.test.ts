import { describe, expect, it } from "vitest";
import { getOnlineEmail, listOnlineEmails, listSentOnlineEmails } from "./index";

describe("online email catalog", () => {
  it("lists the kids sale email once it has been sent", () => {
    const email = getOnlineEmail("kids-sale-still-on");
    expect(email?.sent).toBe(true);
    expect(email?.pageTitle.length).toBeLessThanOrEqual(60);
    expect(email?.metaDescription.length).toBeLessThanOrEqual(155);
    expect(listOnlineEmails().some((entry) => entry.slug === "kids-sale-still-on")).toBe(true);
    expect(listSentOnlineEmails().map((entry) => entry.slug)).toEqual(["kids-sale-still-on"]);
  });
});
