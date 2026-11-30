import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
describe('30 November editorial search recovery', () => {
  it('makes colour-safe shampoo search intent explicit while retaining product and manufacturer links', () => {
    const article = read('src/data/blog-posts/best-shampoo-colour-treated-hair-australia.tsx');
    expect(article).toContain('Best Colour-Safe Shampoo for Coloured Hair in Australia');
    expect(article).toContain('What makes a shampoo suitable for coloured hair?');
    expect(article).toContain('https://juucehair.com/products/radiant-colour-shampoo');
    expect(article).toContain('/collections/colour-treated-hair');
    expect(article).toContain('/products/juuce-radiant-colour-shampoo');
    expect(article).toContain('/products/juuce-radiant-colour-conditioner');
  });
  it('describes smoothing longevity without unsupported numerical, safety or guarantee claims', () => {
    const article = read('src/data/blog-posts/how-long-does-keratin-smoothing-last.tsx');
    expect(article).toContain('Smoothing results vary by treatment, hair condition and aftercare.');
    expect(article).toContain('How Long Does Keratin Smoothing Last? | Hair Pinns Bangor');
    expect(article).not.toMatch(/70%|weeks|months|sulfates dissolve|Modern formulas don't|advertised duration|free in-salon consultations/i);
    expect(article).toContain('/services/smoothing/mid-length-straight-up-smoothing');
  });
  it('keeps the blog listing aligned with the safer smoothing excerpt', () => {
    const summaries = read('src/data/blogSummaries.ts');
    expect(summaries).toContain('Learn what affects the lifespan of a smoothing treatment');
    expect(summaries).not.toContain('single biggest factor that determines whether you get 4 weeks or 12');
  });
});
