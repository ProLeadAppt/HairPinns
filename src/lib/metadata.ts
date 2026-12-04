export interface MetaDescriptionOptions {
  maxLength?: number;
  minLength?: number;
  suffix?: string;
}

export interface MetaTitleOptions {
  maxLength?: number;
}

const BRAND = "Hair Pinns";
const SEPARATOR = " | ";
const BRAND_SUFFIX = /^hair pinns(?:\s+(?:blog|bangor(?:\s+nsw)?|search|hair care))?$/i;

const normalize = (value: string) => value.replace(/\s+/g, " ").trim();

const stripTrailingEllipsis = (value: string) => value.replace(/(?:\s*…)+\s*$/u, "").trim();

/** Meta text only. Product pages keep their full description, including any original punctuation. */
const tidyDescriptionSource = (value: string) =>
  normalize(
    stripTrailingEllipsis(normalize(value))
      .replace(/\p{Extended_Pictographic}/gu, "")
      .replace(/[\uFE0F\u200D]/g, "")
      .replace(/[ \t]*[\u2014\u2013][ \t]*/g, ", ")
      .replace(/\s+([,.;:!?])/g, "$1"),
  );

/** A brand suffix may be shortened to the full brand. It is never left half-written. */
const shortenBrandSegment = (segment: string) => (BRAND_SUFFIX.test(segment) ? BRAND : segment);

const PARTIAL_BRAND = /\s+\|\s+Hair$|\s+Hair\s+Pin{0,2}s?$/i;

const stripPartialBrand = (value: string) => {
  if (/\bHair Pinns$/i.test(value)) return value;
  return normalize(value.replace(PARTIAL_BRAND, "").replace(/\s+\|\s*$/, ""));
};

const trimAtWord = (value: string, maxLength: number) => {
  const normalized = stripPartialBrand(normalize(value));
  if (normalized.length <= maxLength) return normalized;

  const slice = normalized.slice(0, maxLength + 1);
  const space = slice.lastIndexOf(" ");
  const separator = slice.lastIndexOf(SEPARATOR);
  const boundary = Math.max(space, separator);
  const trimmed = boundary > 0
    ? normalize(normalized.slice(0, boundary).replace(/\s+\|$/, ""))
    : normalized.slice(0, maxLength);
  return stripPartialBrand(trimmed);
};

const lastMatchEnd = (value: string, pattern: RegExp, maxLength: number, includeMatch: boolean) => {
  let end = -1;
  for (const match of value.matchAll(pattern)) {
    const index = match.index ?? 0;
    const matchEnd = includeMatch ? index + match[0].length : index;
    if (matchEnd <= maxLength && matchEnd > end) end = matchEnd;
  }
  return end;
};

/**
 * Fit a description without an ellipsis. Prefer the longest full sentence that
 * still meets the quality floor, then a clause, then a word boundary. A short
 * opening sentence must not discard the rest of the copy.
 */
const clipDescription = (value: string, maxLength: number, minLength: number) => {
  const normalized = stripTrailingEllipsis(normalize(value));
  if (normalized.length <= maxLength) return stripPartialBrand(normalized);

  const floor = Math.min(minLength, maxLength);
  const sentenceEnd = lastMatchEnd(normalized, /[.!?](?=\s|$)/g, maxLength, true);
  if (sentenceEnd >= floor) return stripPartialBrand(normalized.slice(0, sentenceEnd));

  const clauseEnd = lastMatchEnd(normalized, /[,;:](?=\s)/g, maxLength, false);
  if (clauseEnd >= floor) return stripPartialBrand(normalized.slice(0, clauseEnd));

  const window = normalized.slice(0, maxLength);
  let conjunction = -1;
  for (const marker of [" and ", " or ", " but ", " so ", " with ", " plus "]) {
    const index = window.lastIndexOf(marker);
    if (index > conjunction) conjunction = index;
  }
  if (conjunction >= floor) return stripPartialBrand(window.slice(0, conjunction));

  return trimAtWord(normalized, maxLength);
};

export const buildMetaDescription = (
  source: string,
  { maxLength = 155, minLength = 110, suffix }: MetaDescriptionOptions = {},
) => {
  let description = tidyDescriptionSource(source);
  const normalizedSuffix = suffix ? normalize(suffix) : "";

  if (
    normalizedSuffix &&
    description.length < minLength &&
    !description.toLocaleLowerCase("en-AU").includes(normalizedSuffix.toLocaleLowerCase("en-AU"))
  ) {
    description = normalize(`${description} ${normalizedSuffix}`);
  }

  return clipDescription(description, maxLength, minLength);
};

export const buildMetaTitle = (
  parts: Array<string | null | undefined>,
  { maxLength = 60 }: MetaTitleOptions = {},
) => {
  const segments = parts
    .flatMap((part) => normalize(part ?? "").split(SEPARATOR))
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (segments.length === 0) return "";

  const shortened = segments.map((segment, index) =>
    index === segments.length - 1 ? shortenBrandSegment(segment) : segment,
  );
  const join = (items: string[]) => items.join(SEPARATOR);
  if (join(shortened).length <= maxLength) return join(shortened);

  const keepsBrand = shortened.length > 1 && shortened[shortened.length - 1] === BRAND;
  const page = join(keepsBrand ? shortened.slice(0, -1) : shortened);

  if (keepsBrand && page.length <= maxLength) return page;

  if (keepsBrand) {
    const budget = maxLength - SEPARATOR.length - BRAND.length;
    const trimmedPage = budget > 0 ? trimAtWord(page, budget) : "";
    if (trimmedPage) {
      const withBrand = `${trimmedPage}${SEPARATOR}${BRAND}`;
      if (withBrand.length <= maxLength) return withBrand;
    }
  }

  return trimAtWord(page, maxLength);
};
