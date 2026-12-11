import { sanitiseCampaign, CLICK_ID_KEYS } from '../../shared/campaignAttribution.js';
import { marketingAttributionAllowed } from './attributionConsent';

const STORAGE_KEY = 'hp_campaign_v1';
const MAX_AGE = 30 * 60 * 1000;
let memory: { capturedAt: number; campaign: Record<string, string> } | undefined;
let lastSearch: string | undefined;
let lastAllowed: boolean | undefined;

function currentReferrer() {
  try { return typeof document === 'undefined' ? '' : document.referrer || ''; } catch { return ''; }
}

function currentLanding() {
  try {
    return typeof window === 'undefined' ? '/' : `${window.location.pathname || '/'}${window.location.search || ''}`;
  } catch { return '/'; }
}

function persist() {
  try {
    if (memory) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch { /* Memory still works. */ }
}

function hydrate(now: number, allowed: boolean) {
  if (!memory) {
    try { memory = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null') || undefined; } catch { /* No attribution. */ }
  }
  if (!memory) return;
  if (!Number.isFinite(memory.capturedAt) || now < memory.capturedAt || now - memory.capturedAt >= MAX_AGE) {
    memory = undefined;
    persist();
    return;
  }
  const previous = memory.campaign;
  const clean = sanitiseCampaign(previous, allowed) as Record<string, string>;
  if (!Object.keys(clean).length) {
    memory = undefined;
    persist();
  } else if (JSON.stringify(previous) !== JSON.stringify(clean)) {
    memory = { ...memory, campaign: clean };
    persist();
  }
}

/** Keep the original visit through SPA navigation; only a newly tagged visit replaces it. */
export function captureCampaign(
  search?: string,
  now = Date.now(),
  referrer = currentReferrer(),
  landing = currentLanding(),
) {
  const query = search ?? (typeof window === 'undefined' ? '' : window.location.search);
  const allowed = marketingAttributionAllowed();
  hydrate(now, allowed);
  if (query === lastSearch && allowed === lastAllowed) return;
  const params = new URLSearchParams(query);
  const explicitlyTagged = params.has('utm_source') || (allowed && CLICK_ID_KEYS.some(key => params.has(key)));
  // document.referrer belongs to the document, not to every React route.
  // Use it on the first capture only, not as a new visit on internal links.
  const firstExternalVisit = lastSearch === undefined && !memory;
  if (explicitlyTagged || firstExternalVisit) {
    const campaign = sanitiseCampaign({
      ...Object.fromEntries(params),
      referrer: firstExternalVisit ? referrer : '',
      landing,
    }, allowed) as Record<string, string>;
    if (Object.keys(campaign).length) {
      memory = { capturedAt: now, campaign };
      persist();
    }
  }
  lastSearch = query;
  lastAllowed = allowed;
}

export function getCampaign(now = Date.now()): Record<string, string> {
  if (typeof window === 'undefined') return {};
  captureCampaign(window.location.search, now);
  hydrate(now, marketingAttributionAllowed());
  return memory?.campaign ?? {};
}
