import { isBoxingDaySaleActive } from "@/config/promotions";
import {
  BOXING_DAY_EMAIL_ENDED_DESCRIPTION,
  BOXING_DAY_EMAIL_ENDED_SUMMARY,
  BOXING_DAY_EMAIL_ENDED_TITLE,
  BOXING_DAY_EMAIL_SLUG,
  type OnlineEmail,
} from "@/data/emails";

export function isBoxingDaySaleEmail(email: Pick<OnlineEmail, "slug">) {
  return email.slug === BOXING_DAY_EMAIL_SLUG;
}

export function getPublicEmailTitle(email: OnlineEmail, now = new Date()) {
  if (isBoxingDaySaleEmail(email) && !isBoxingDaySaleActive(now)) {
    return BOXING_DAY_EMAIL_ENDED_TITLE;
  }
  return email.title;
}

export function getPublicEmailPageTitle(email: OnlineEmail, now = new Date()) {
  if (isBoxingDaySaleEmail(email) && !isBoxingDaySaleActive(now)) {
    return BOXING_DAY_EMAIL_ENDED_TITLE;
  }
  return email.pageTitle;
}

export function getPublicEmailDescription(email: OnlineEmail, now = new Date()) {
  if (isBoxingDaySaleEmail(email) && !isBoxingDaySaleActive(now)) {
    return BOXING_DAY_EMAIL_ENDED_DESCRIPTION;
  }
  return email.metaDescription;
}

export function getPublicEmailSummary(email: OnlineEmail, now = new Date()) {
  if (isBoxingDaySaleEmail(email) && !isBoxingDaySaleActive(now)) {
    return BOXING_DAY_EMAIL_ENDED_SUMMARY;
  }
  return email.summary;
}

export function shouldShowBoxingDaySaleEmailBody(email: OnlineEmail, now = new Date()) {
  return !isBoxingDaySaleEmail(email) || isBoxingDaySaleActive(now);
}
