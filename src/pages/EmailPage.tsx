import { useEffect, useMemo } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Breadcrumbs from "@/components/Breadcrumbs";
import EmailSubscribeBox from "@/components/emails/EmailSubscribeBox";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SEOHead from "@/components/SEOHead";
import { emailPagePath, emailPageUrl, getOnlineEmail } from "@/data/emails";
import { prepareOnlineEmailHtml } from "@/lib/onlineEmailHtml";
import { generateBreadcrumbSchema, generateWebPageSchema } from "@/lib/schema";
import "@/styles/onlineEmail.css";

const PLAYFAIR_ITALIC_HREF =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap";

const EmailPage = () => {
  const { slug } = useParams();
  const email = getOnlineEmail(slug);
  const html = useMemo(() => (email ? prepareOnlineEmailHtml(email.html) : ""), [email]);

  useEffect(() => {
    if (!email) return;
    const existing = document.querySelector(`link[data-online-email-font="${email.slug}"]`);
    if (existing) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = PLAYFAIR_ITALIC_HREF;
    link.setAttribute("data-online-email-font", email.slug);
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, [email]);

  if (!email) return <Navigate to="/404" replace />;

  const canonical = emailPageUrl(email.slug);
  const schemas = [
    generateWebPageSchema({
      name: email.pageTitle,
      description: email.metaDescription,
      url: canonical,
      datePublished: email.date,
      dateModified: email.date,
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Emails", url: "https://hairpinns.com/emails/" },
      { name: email.title, url: canonical },
    ]),
  ];

  return (
    <div className="editorial-route min-h-screen bg-[hsl(var(--hp-white))] text-[hsl(var(--hp-ink))]">
      <SEOHead
        title={email.pageTitle}
        description={email.metaDescription}
        canonical={canonical}
        ogImage={email.ogImage}
        ogImageAlt={email.ogImageAlt}
        noIndex={!email.sent}
        schemaJson={schemas}
      />
      <Header />
      <div className="border-b border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[78rem]">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Emails", href: "/emails/" },
              { label: email.title },
            ]}
            variant="dark"
          />
        </div>
      </div>
      <main id="main-content" tabIndex={-1}>
        {!email.sent ? (
          <p className="bg-[#3a2540] px-4 py-3 text-center text-sm leading-6 text-white" role="status">
            This email is not sent yet. The online copy is here for checking, and search engines are asked not to list it.
          </p>
        ) : null}
        <div className="hp-online-email" data-online-email={email.slug} dangerouslySetInnerHTML={{ __html: html }} />
        <EmailSubscribeBox />
        <p className="px-4 py-6 text-center text-sm">
          <Link to="/emails/" className="inline-flex min-h-11 items-center font-semibold text-[hsl(var(--hp-purple))]">
            See all Hair Pinns emails
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default EmailPage;
