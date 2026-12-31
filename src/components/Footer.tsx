import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useState, FormEvent } from "react";
import { BOOK_CTA_LABEL } from "@/config/bookingConfig";
import { BUSINESS_NAP, BUSINESS_WEEK_DISPLAY as salonHours } from "@/config/businessConfig";
import { ENTITY_REGISTRY } from "@/config/entityRegistry";
import { straightUpGuideSlugs } from "@/data/blogTopics";
import { FREE_SHIPPING_THRESHOLD_DISPLAY } from "@/config/shippingConfig";
import hairPinnsLogo from "@/assets/images/hair-pinns-logo-full.webp";
import { subscribeToNewsletter } from "@/lib/newsletterSubscription";

const shopLinks = [
  ["Shop products", "/collections"],
  ["Advice", "/blog"],
  ["Email updates", "/updates"],
  ["Past emails", "/emails/"],
  ["Shipping", "/policies/shipping"],
  ["Returns", "/policies/returns"],
  ["FAQ", "/faq"],
  ["Glossary", "/glossary"],
  ["Sitemap", "/sitemap"],
] as const;

const salonLinks = [
  ["Services & pricing", "/services"],
  [BOOK_CTA_LABEL, "/booking"],
  ["About Jena", "/about"],
  ["Areas we serve", "/areas"],
  ["Contact", "/contact"],
] as const;

const Footer = () => {
  const { pathname } = useLocation();
  const onBlog = pathname === "/blog" || pathname.startsWith("/blog/");
  const onEmails = pathname === "/emails" || pathname === "/emails/" || pathname.startsWith("/emails/");
  const hideFooterNewsletter = onBlog || onEmails;
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNewsletterSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const company = String(new FormData(e.currentTarget).get("company") || "");

    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await subscribeToNewsletter({
        email,
        company,
        source: "footer",
      });

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', { method: 'newsletter' });
      }

      toast({
        title: "You're in.",
        description: "You're on the list. New here? Look out for your welcome email and first-order code.",
      });
      setEmail("");
    } catch (error) {
      console.error("Newsletter signup error:", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again or contact us directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const linkClass = "inline-flex min-h-11 items-center text-sm text-[hsl(var(--hp-ink)/0.76)] transition-colors hover:text-[hsl(var(--after-hours-copper))]";

  return (
    <footer
      className="border-t border-[hsl(var(--after-hours-copper)/0.55)] bg-[hsl(var(--hp-lavender))] text-[hsl(var(--hp-ink))]"
      data-home-footer=""
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid gap-10 border-b border-[hsl(var(--hp-purple)/0.18)] pb-10 md:grid-cols-12 md:gap-10 lg:pb-12">
          <div className={`min-w-0 ${hideFooterNewsletter ? "md:col-span-12" : "md:col-span-5"}`}>
            <Link to="/" className="inline-flex min-h-11 items-center" aria-label="Hair Pinns home">
              <img
                src={hairPinnsLogo}
                alt="Hair Pinns, Happy Hair Specialist"
                className="h-14 w-auto "
                loading="lazy"
                decoding="async"
                width="250"
                height="160"
              />
            </Link>
            <p className="mt-5 max-w-md font-heading text-[clamp(2rem,5vw,3.7rem)] leading-[1.02] tracking-[-0.035em]">
              Hair care picked by Jena.
            </p>
            <p className="mt-3 max-w-md text-sm leading-6 text-[hsl(var(--hp-ink)/0.7)]">
              Shipped anywhere in Australia. Free over {FREE_SHIPPING_THRESHOLD_DISPLAY}.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-7">
              <a
                href={ENTITY_REGISTRY.profiles.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
                aria-label="Follow Hair Pinns on Instagram (opens in a new tab)"
              >
                Instagram ↗
              </a>
              <a
                href={ENTITY_REGISTRY.profiles.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
                aria-label="Follow Hair Pinns on Facebook (opens in a new tab)"
              >
                Facebook ↗
              </a>
            </div>
          </div>

          {hideFooterNewsletter ? null : <div className="min-w-0 md:col-span-7 md:border-l md:border-[hsl(var(--hp-purple)/0.18)] md:pl-10 lg:pl-14">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">
              From behind the chair
            </p>
            <h2 className="mt-4 max-w-[12ch] font-heading text-[clamp(2rem,6vw,4.5rem)] leading-[0.98] tracking-[-0.04em] text-[hsl(var(--hp-ink))]">
              Get Jena's best hair advice.
            </h2>
            <p id="footer-newsletter-note" className="mt-3 max-w-xl text-sm leading-6 text-[hsl(var(--hp-ink)/0.68)]">
              Practical hair advice, product news and salon updates, sent only when there is something useful to share.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-[1fr_auto]">
              <input
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-px w-px opacity-0"
              />
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for Hair Pinns newsletter signup
              </label>
              <Input
                id="footer-newsletter-email"
                name="email"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className="h-12 rounded-none border-[hsl(var(--hp-purple)/0.36)] bg-transparent px-4 text-[hsl(var(--hp-ink))] placeholder:text-[hsl(var(--hp-ink)/0.48)] focus-visible:ring-[hsl(var(--after-hours-copper))]"
                aria-describedby="footer-newsletter-note"
                autoComplete="email"
              />
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="h-12 rounded-none !bg-[hsl(var(--after-hours-cream))] px-7 font-semibold !text-[hsl(var(--hp-ink))] hover:!bg-[hsl(var(--hp-lilac))]"
              >
                {isSubmitting ? "Joining…" : "Join the list"}
              </Button>
              <p className="text-xs leading-5 text-[hsl(var(--hp-ink)/0.72)] sm:col-span-2">
                By joining, you agree to receive Hair Pinns emails. You can unsubscribe any time. See our{' '}
                <Link to="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-[hsl(var(--hp-purple))]">
                  privacy policy
                </Link>.
              </p>
            </form>
          </div>}
        </div>

        <div className="grid gap-10 border-b border-[hsl(var(--hp-purple)/0.18)] py-10 md:grid-cols-12 md:gap-10 lg:py-12">
          <div className="min-w-0 md:col-span-5">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">
              Visit Hair Pinns
            </p>
            <address className="mt-4 not-italic">
              <p className="font-heading text-2xl leading-tight">
                {BUSINESS_NAP.address.street}<br />
                {BUSINESS_NAP.address.locality} {BUSINESS_NAP.address.region} {BUSINESS_NAP.address.postcode}
              </p>
            </address>
            <div className="mt-3 flex flex-wrap gap-x-6">
              <a href={BUSINESS_NAP.phone.tel} className={linkClass}>
                {BUSINESS_NAP.phone.display}
              </a>
              <a
                href={`${BUSINESS_NAP.phone.sms}?body=Hi%20Hair%20Pinns%2C%20I'd%20like%20to%20enquire%20about%20`}
                className={linkClass}
              >
                Text us
              </a>
              <a
                href={`${BUSINESS_NAP.phone.whatsapp}?text=Hi%20Jena%2C%20I%27d%20like%20to%20enquire%20about%20`}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                WhatsApp ↗
              </a>
            </div>

            <p className="mt-5 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">
              Salon hours
            </p>
            <dl className="mt-3 grid grid-cols-2 border-t border-[hsl(var(--hp-purple)/0.18)] text-sm sm:max-w-md">
              {salonHours.map(([day, hours]) => (
                <div key={day} className="flex min-h-11 items-center justify-between gap-3 border-b border-[hsl(var(--hp-purple)/0.14)] py-2 odd:pr-4 even:pl-4">
                  <dt className="text-[hsl(var(--hp-ink)/0.72)]">{day}</dt>
                  <dd>{hours}</dd>
                </div>
              ))}
            </dl>
          </div>

          <nav className="grid min-w-0 grid-cols-2 gap-7 md:col-span-7 md:border-l md:border-[hsl(var(--hp-purple)/0.18)] md:pl-10 lg:grid-cols-3 lg:gap-8 lg:pl-14" aria-label="Footer navigation">
            <div>
              <p className="mb-3 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">
                Shop & learn
              </p>
              {shopLinks.map(([label, to]) => (
                <Link key={to} to={to} className={`${linkClass} w-full`}>
                  {label}
                </Link>
              ))}
            </div>
            <div>
              <p className="mb-3 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">
                Popular guides
              </p>
              <Link to="/straight-up-smoothing" className={`${linkClass} w-full`}>Straight Up</Link>
              <Link to="/blog/topic/colour" className={`${linkClass} w-full`}>Colour care</Link>
              <Link to="/blog/?q=frizz" className={`${linkClass} w-full`}>Frizz</Link>
              <Link to="/blog/topic/gifts-products" className={`${linkClass} w-full`}>Gifts</Link>
              <Link to={`/blog/${straightUpGuideSlugs[1]}`} className={`${linkClass} w-full`}>Aftercare</Link>
            </div>
            <div>
              <p className="mb-3 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">
                Salon & help
              </p>
              {salonLinks.map(([label, to]) => (
                <Link key={to} to={to} className={`${linkClass} w-full`}>
                  {label}
                </Link>
              ))}
            </div>
          </nav>
        </div>

        <div className="pt-8 text-xs text-[hsl(var(--hp-ink)/0.72)]">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p>© {new Date().getFullYear()} Hair Pinns. All rights reserved. Est. by Jena Pinn.</p>
            </div>
            <nav className="flex flex-wrap gap-x-5" aria-label="Legal links">
              <Link to="/policies/shipping" className={linkClass}>Shipping</Link>
              <Link to="/policies/returns" className={linkClass}>Returns</Link>
              <Link to="/privacy" className={linkClass}>Privacy</Link>
              <Link to="/terms" className={linkClass}>Terms</Link>
            </nav>
          </div>
          <div className="mt-6 flex flex-col gap-5 border-t border-[hsl(var(--hp-purple)/0.18)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <a
              href="https://www.munyal.com.au/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Built by Munyal · Personally crafted by Tyson Kaye"
              className="group inline-flex min-h-11 max-w-full items-center gap-4 py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[hsl(var(--hp-purple))] focus-visible:outline-offset-4"
            >
              <span aria-hidden="true" className="h-8 w-px shrink-0 bg-[hsl(var(--after-hours-copper))]" />
              <span className="min-w-0">
                <span className="block text-sm leading-6 text-[hsl(var(--hp-ink)/0.8)]">Built by <span className="font-heading text-xl tracking-[-0.02em] text-[hsl(var(--hp-ink))] group-hover:underline decoration-[hsl(var(--after-hours-copper))] underline-offset-4">Munyal</span></span>
                <span className="sr-only"> · </span>
                <span className="block text-xs leading-5 text-[hsl(var(--hp-ink)/0.8)]">Personally crafted by <span className="font-medium">Tyson Kaye</span></span>
              </span>
            </a>
            <div className="flex flex-wrap gap-x-5 gap-y-2 uppercase tracking-[0.16em] text-[0.62rem] text-[hsl(var(--hp-ink)/0.68)]" aria-label="Accepted payment methods">
              <span>Visa</span>
              <span>Mastercard</span>
              <span>Afterpay</span>
              <span>Zip</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

