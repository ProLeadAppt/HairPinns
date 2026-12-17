import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { articleDates } from './articleDates';
import { DECEMBER_DRAFT_ITEMS, PURE_SECOND_ITEM_PROMO } from '@/content/decemberStockDraft';
const source = readFileSync(new URL('../data/blog-posts/christmas-hair-gifts-2026.tsx', import.meta.url), 'utf8');
const post = JSON.parse(source.split('const post = ')[1].split(' as const;')[0]);
describe('Christmas campaign refresh', () => {
  it('preserves the canonical article and original publication date', () => {
    expect(post.slug).toBe('christmas-hair-gifts-2026');
    expect(articleDates(post).datePublished).toBe('2026-09-05');
    expect(articleDates(post).dateModified).toBe('2026-12-17');
    expect(post.author).toBe('Jena Pinn');
  });
  it('keeps service details consistent without old shipping promises', () => {
    expect(source).toContain('free gift wrapping');
    expect(source.toLowerCase()).toContain('free local pickup');
    expect(source).toContain('limited stock');
    expect(source).toContain('sold out');
    expect(source).not.toMatch(/\$150|cut-off|selling fast|only \d+ left/i);
    expect(post.draftReview.items).toEqual(DECEMBER_DRAFT_ITEMS);
    expect(PURE_SECOND_ITEM_PROMO).toBe('15% off a Pure conditioner when you buy a Pure shampoo.');
    expect(source).not.toContain('second Pure');
    expect(source.split(PURE_SECOND_ITEM_PROMO).length - 1).toBe(1);
    expect(post.content.faqSection.some((faq: { answer: string }) => faq.answer.includes('on request'))).toBe(true);
    expect(post.content.sections.some((section: { booking?: boolean }) => section.booking)).toBe(true);
    expect(post.metaDescription.length).toBeLessThanOrEqual(160);
  });
});
