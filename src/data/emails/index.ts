import catalog from "./catalog.json";
import kidsSaleStillOnHtml from "./kids-sale-still-on.html?raw";

export interface OnlineEmail {
  slug: string;
  title: string;
  pageTitle: string;
  date: string;
  summary: string;
  metaDescription: string;
  ogImage?: string;
  ogImageAlt?: string;
  htmlFile: string;
  sent: boolean;
  html: string;
}

const HTML_BY_FILE: Record<string, string> = {
  "kids-sale-still-on.html": kidsSaleStillOnHtml,
};

export const DEFAULT_EMAIL_OG_IMAGE = "https://hairpinns.com/og-default.jpg";
export const DEFAULT_EMAIL_OG_IMAGE_ALT = "Hair Pinns email";

const emails: OnlineEmail[] = (catalog as Omit<OnlineEmail, "html">[]).map((entry) => {
  const html = HTML_BY_FILE[entry.htmlFile];
  if (!html) {
    throw new Error(`Missing HTML for email ${entry.slug}`);
  }
  return {
    ...entry,
    ogImage: entry.ogImage || DEFAULT_EMAIL_OG_IMAGE,
    ogImageAlt: entry.ogImageAlt || DEFAULT_EMAIL_OG_IMAGE_ALT,
    html,
  };
});

export const listOnlineEmails = () =>
  [...emails].sort((left, right) => Date.parse(right.date) - Date.parse(left.date));

export const listSentOnlineEmails = () => listOnlineEmails().filter((email) => email.sent);

export const getOnlineEmail = (slug: string | undefined) =>
  emails.find((email) => email.slug === slug) ?? null;

export const emailPagePath = (slug: string) => `/emails/${slug}/`;

export const emailPageUrl = (slug: string) => `https://hairpinns.com/emails/${slug}/`;

export const BOXING_DAY_EMAIL_SLUG = "kids-sale-still-on";

export const BOXING_DAY_EMAIL_ENDED_TITLE = "Kids hair care email from 30 December 2026";
export const BOXING_DAY_EMAIL_ENDED_DESCRIPTION =
  "Read the Hair Pinns email Jena sent on 30 December 2026 about kids hair care in the summer holidays.";
export const BOXING_DAY_EMAIL_ENDED_SUMMARY =
  "Summer holidays mean knots and tangles. This email is kept as a past Hair Pinns note.";
