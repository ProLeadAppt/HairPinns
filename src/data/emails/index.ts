import catalog from "./catalog.json";
import kidsSaleStillOnHtml from "./kids-sale-still-on.html?raw";

export interface OnlineEmail {
  slug: string;
  title: string;
  pageTitle: string;
  date: string;
  summary: string;
  metaDescription: string;
  ogImage: string;
  htmlFile: string;
  sent: boolean;
  html: string;
}

const HTML_BY_FILE: Record<string, string> = {
  "kids-sale-still-on.html": kidsSaleStillOnHtml,
};

const emails: OnlineEmail[] = (catalog as Omit<OnlineEmail, "html">[]).map((entry) => {
  const html = HTML_BY_FILE[entry.htmlFile];
  if (!html) {
    throw new Error(`Missing HTML for email ${entry.slug}`);
  }
  return { ...entry, html };
});

export const listOnlineEmails = () =>
  [...emails].sort((left, right) => Date.parse(right.date) - Date.parse(left.date));

export const listSentOnlineEmails = () => listOnlineEmails().filter((email) => email.sent);

export const getOnlineEmail = (slug: string | undefined) =>
  emails.find((email) => email.slug === slug) ?? null;

export const emailPagePath = (slug: string) => `/emails/${slug}/`;

export const emailPageUrl = (slug: string) => `https://hairpinns.com/emails/${slug}/`;
