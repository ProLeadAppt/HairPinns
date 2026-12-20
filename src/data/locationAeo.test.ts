import { describe, expect, it } from "vitest";
import { PRIORITY_LOCATION_SLUGS } from "./locationPageCopy";
import { getLocationAeoBlocks, LOCATION_AEO_BLOCKS } from "./locationAeo";
import { locationPages } from "./locationPages";

const wordCount = (value: string): number => value.trim().split(/\s+/).length;

describe("suburb AEO blocks", () => {
  it("gives every area page two question-style answers of 40 to 60 words", () => {
    expect(Object.keys(LOCATION_AEO_BLOCKS).sort()).toEqual([...PRIORITY_LOCATION_SLUGS].sort());

    const questions = new Set<string>();
    for (const slug of PRIORITY_LOCATION_SLUGS) {
      const blocks = getLocationAeoBlocks(slug);
      expect(blocks, slug).toHaveLength(2);
      expect(locationPages[slug].aeoBlocks).toEqual(blocks);

      for (const block of blocks) {
        expect(block.question.endsWith("?"), block.question).toBe(true);
        expect(questions.has(block.question), block.question).toBe(false);
        questions.add(block.question);
        expect(wordCount(block.answer), `${slug}: ${block.question}`).toBeGreaterThanOrEqual(40);
        expect(wordCount(block.answer), `${slug}: ${block.question}`).toBeLessThanOrEqual(60);
        expect(`${block.question} ${block.answer}`).not.toMatch(/[\u2013\u2014]/);
        expect(`${block.question} ${block.answer}`).not.toMatch(/0485 014 841/);
        expect(`${block.question} ${block.answer}`).not.toMatch(/\$\s*\d+/);
      }
    }
  });
});
