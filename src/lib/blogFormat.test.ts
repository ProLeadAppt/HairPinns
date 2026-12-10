import { describe, expect, it } from "vitest";
import { formatBlogDate, splitSectionContent } from "./blogFormat";

const straightUpPerfectFor = "• Hair that frizzes at the first hint of moisture\n• Waves or curls that you'd like to soften without losing all shape\n• Thick, hard-to-manage hair that takes forever to style\n• Anyone wanting a sleek, polished look without damage\n• Frizzy-haired clients new to smoothing treatments who want to start gentle before considering keratin";

describe("section content", () => {
  it("turns the Straight Up bullet lines into a list", () => {
    expect(splitSectionContent(straightUpPerfectFor)).toEqual([
      {
        type: "list",
        items: [
          "Hair that frizzes at the first hint of moisture",
          "Waves or curls that you'd like to soften without losing all shape",
          "Thick, hard-to-manage hair that takes forever to style",
          "Anyone wanting a sleek, polished look without damage",
          "Frizzy-haired clients new to smoothing treatments who want to start gentle before considering keratin",
        ],
      },
    ]);
  });

  it("keeps paragraphs and lists apart", () => {
    const blocks = splitSectionContent("First paragraph.\n\n• One\n• Two\n\nAfter the list.");
    expect(blocks.map((block) => block.type)).toEqual(["p", "list", "p"]);
  });
});

describe("blog dates", () => {
  it("formats a stored date in Australian English", () => {
    expect(formatBlogDate("2025-09-02")).toBe("2 September 2025");
    expect(formatBlogDate("September 02, 2025")).toBe("2 September 2025");
  });
});
