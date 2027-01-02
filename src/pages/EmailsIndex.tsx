import { Link } from "react-router-dom";
import Breadcrumbs from "@/components/Breadcrumbs";
import EmailSubscribeBox from "@/components/emails/EmailSubscribeBox";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SEOHead from "@/components/SEOHead";
import { emailPagePath, listSentOnlineEmails } from "@/data/emails";
import { getPublicEmailSummary, getPublicEmailTitle } from "@/lib/saleEmail";
import { usePromotionNow } from "@/hooks/use-promotion-now";
import { generateBreadcrumbSchema, generateWebPageSchema, listItemReference } from "@/lib/schema";
import { getOGImage } from "@/lib/sitemap";

const EMAILS_URL = "https://hairpinns.com/emails/";
const PAGE_TITLE = "Hair Pinns emails";
const PAGE_DESCRIPTION =
  "Read Hair Pinns emails from Jena online. See sale news, product picks and salon notes, then join the list for future emails.";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Australia/Sydney",
  }).format(new Date(`${value}T00:00:00+11:00`));

const EmailsIndex = () => {
  const emails = listSentOnlineEmails();
  const now = usePromotionNow();
  const schemas = [
    generateWebPageSchema({
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: EMAILS_URL,
      pageType: "CollectionPage",
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Emails", url: EMAILS_URL },
    ]),
    ...(emails.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Hair Pinns emails",
            numberOfItems: emails.length,
            itemListElement: emails.map((email, index) => {
              const url = `https://hairpinns.com${emailPagePath(email.slug)}`;
              return {
                "@type": "ListItem",
                position: index + 1,
                name: getPublicEmailTitle(email, now),
                url,
                item: listItemReference(url, getPublicEmailTitle(email, now)),
              };
            }),
          },
        ]
      : []),
  ];

  return (
    <div className="editorial-route min-h-screen bg-[hsl(var(--hp-white))] text-[hsl(var(--hp-ink))]">
      <SEOHead
        title={`${PAGE_TITLE} | Hair Pinns`}
        description={PAGE_DESCRIPTION}
        canonical={EMAILS_URL}
        ogImage={getOGImage("blog")}
        schemaJson={schemas}
      />
      <Header />
      <div className="border-b border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[78rem]">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Emails" }]} variant="dark" />
        </div>
      </div>
      <main id="main-content" tabIndex={-1}>
        <section className="bg-[hsl(var(--hp-lavender))]" aria-labelledby="emails-title">
          <div className="mx-auto max-w-[78rem] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--hp-purple))]">
              Hair Pinns / Read online
            </p>
            <h1 id="emails-title" className="mt-5 max-w-[14ch] font-heading text-[clamp(2.4rem,8vw,5.5rem)] font-semibold leading-[0.94] tracking-[-0.04em]">
              Emails from Jena
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[hsl(var(--hp-ink)/0.74)]">
              Open a Hair Pinns email on the website, then join the list if you want the next one in your inbox.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[78rem] px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-label="Past emails">
          {emails.length === 0 ? (
            <div className="border-y border-[hsl(var(--hp-ink)/0.16)] py-10">
              <h2 className="font-heading text-3xl leading-tight">New emails will appear here</h2>
              <p className="mt-4 max-w-2xl leading-7 text-[hsl(var(--hp-ink)/0.72)]">
                When Jena sends the next Hair Pinns email, the online copy will be listed on this page.
              </p>
            </div>
          ) : (
            <ol className="grid gap-8">
              {emails.map((email) => (
                <li key={email.slug} className="border-t border-[hsl(var(--hp-ink)/0.18)] pt-5">
                  <p className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--hp-purple))]">
                    <time dateTime={email.date}>{formatDate(email.date)}</time>
                  </p>
                  <h2 className="mt-3 font-heading text-3xl leading-tight">
                    <Link to={emailPagePath(email.slug)} className="text-[hsl(var(--hp-ink))] hover:text-[hsl(var(--hp-purple))]">
                      {getPublicEmailTitle(email, now)}
                    </Link>
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{getPublicEmailSummary(email, now)}</p>
                  <Link
                    to={emailPagePath(email.slug)}
                    className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))]"
                  >
                    View this email
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
        <EmailSubscribeBox />
      </main>
      <Footer />
    </div>
  );
};

export default EmailsIndex;
