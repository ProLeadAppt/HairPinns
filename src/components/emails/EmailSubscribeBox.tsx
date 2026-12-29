import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { subscribeToNewsletter } from "@/lib/newsletterSubscription";

const EmailSubscribeBox = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const company = String(new FormData(event.currentTarget).get("company") || "");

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
        source: "emails",
      });

      if (typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", { method: "newsletter" });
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

  return (
    <section
      className="border-y border-[hsl(var(--hp-purple)/0.18)] bg-[hsl(var(--hp-lavender))] px-4 py-10 sm:px-6 lg:px-8"
      aria-labelledby="email-subscribe-title"
      data-email-subscribe=""
    >
      <div className="mx-auto max-w-2xl">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--hp-purple))]">
          Hair Pinns emails
        </p>
        <h2 id="email-subscribe-title" className="mt-3 font-heading text-3xl leading-tight text-[hsl(var(--hp-ink))] sm:text-4xl">
          Get these emails
        </h2>
        <p id="email-subscribe-note" className="mt-3 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">
          Join the list for sale news, product picks and notes from Jena. Sent only when there is something useful to share.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px opacity-0"
          />
          <label htmlFor="email-page-newsletter-email" className="sr-only">
            Email address for Hair Pinns newsletter signup
          </label>
          <Input
            id="email-page-newsletter-email"
            name="email"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            className="h-12 rounded-none border-[hsl(var(--hp-purple)/0.36)] bg-transparent px-4 text-[hsl(var(--hp-ink))] placeholder:text-[hsl(var(--hp-ink)/0.48)] focus-visible:ring-[hsl(var(--hp-purple))]"
            aria-describedby="email-subscribe-note"
            autoComplete="email"
          />
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="h-12 min-h-12 rounded-none px-7 font-semibold"
          >
            {isSubmitting ? "Joining…" : "Join the list"}
          </Button>
          <p className="text-xs leading-5 text-[hsl(var(--hp-ink)/0.72)] sm:col-span-2">
            By joining, you agree to receive Hair Pinns emails. You can unsubscribe any time. See our{" "}
            <Link to="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-[hsl(var(--hp-purple))]">
              privacy policy
            </Link>
            .
          </p>
        </form>
      </div>
    </section>
  );
};

export default EmailSubscribeBox;
