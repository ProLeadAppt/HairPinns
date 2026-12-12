/** Live site hosts. Preview, localhost and other hostnames must not send analytics. */
export const PRODUCTION_ANALYTICS_HOSTS = ["hairpinns.com", "www.hairpinns.com"] as const;

export function isProductionAnalyticsHost(hostname: string | undefined): boolean {
  return typeof hostname === "string" && (PRODUCTION_ANALYTICS_HOSTS as readonly string[]).includes(hostname);
}
