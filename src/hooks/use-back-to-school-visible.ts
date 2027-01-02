import { usePromotionNow } from "@/hooks/use-promotion-now";
import { isBackToSchoolVisible } from "@/config/backToSchool";

const buildContext =
  import.meta.env.MODE === "test" ? "" : String(import.meta.env.VITE_NETLIFY_CONTEXT || "");

export function useBackToSchoolVisible() {
  const now = usePromotionNow();
  if (typeof window === "undefined") {
    return isBackToSchoolVisible({ now, buildContext });
  }
  return isBackToSchoolVisible({
    now,
    search: window.location.search,
    hostname: window.location.hostname,
    buildContext,
  });
}
