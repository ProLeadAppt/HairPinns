export const BACK_TO_SCHOOL_START = "2027-01-05T00:00:00+11:00";
export const BACK_TO_SCHOOL_PREVIEW_QUERY = "back-to-school";
export const BACK_TO_SCHOOL_PATH = "/back-to-school";

export const BACK_TO_SCHOOL_HEADER = {
  id: "back_to_school_2027",
  message: "Back to school hair: bows, Poppet Locks and Wet Brushes",
  href: BACK_TO_SCHOOL_PATH,
} as const;

export type BackToSchoolGroupId = "accessories" | "poppet-locks" | "wet-brushes";

export type BackToSchoolPick = {
  handle: string;
  group: BackToSchoolGroupId;
};

export const BACK_TO_SCHOOL_GROUPS: Array<{
  id: BackToSchoolGroupId;
  title: string;
  href: string;
  blurb: string;
}> = [
  {
    id: "accessories",
    title: "Hair accessories",
    href: "/collections/hair-pinns-accessories",
    blurb: "Bows, combs and kids shower caps from the salon shelf.",
  },
  {
    id: "poppet-locks",
    title: "Poppet Locks",
    href: "/collections/poppet-locks-reuseable-hair-extension-ponytails",
    blurb: "Reusable ponytails and piggy tails for school hair.",
  },
  {
    id: "wet-brushes",
    title: "Wet Brushes",
    href: "/collections/wet-brush-detanglers",
    blurb: "Detangling brushes for wet or dry hair before school.",
  },
];

/** Handles checked in Shopify Admin on 2 January 2027. Runtime still drops anything not available for sale. */
export const BACK_TO_SCHOOL_PICKS: BackToSchoolPick[] = [
  { handle: "hair-bows-choose-your-fave-size-style", group: "accessories" },
  { handle: "purple-wide-tooth-combs", group: "accessories" },
  { handle: "plastic-lined-shower-cap", group: "accessories" },
  { handle: "hair-tie-surprise-stacks", group: "accessories" },
  { handle: "mini-mermaid-pony", group: "poppet-locks" },
  { handle: "mini-unicorn-ponytail", group: "poppet-locks" },
  { handle: "poppet-locks-little-plaited-piggy-tails", group: "poppet-locks" },
  { handle: "poppet-locks-unicorn-straight-ponytail", group: "poppet-locks" },
  { handle: "wet-brush-original-detangler", group: "wet-brushes" },
  { handle: "wet-brush-mini-detangler", group: "wet-brushes" },
  { handle: "wet-brush-speed-dry", group: "wet-brushes" },
  { handle: "wet-brush-pro-paddle-detangler", group: "wet-brushes" },
];

export function isBackToSchoolPreviewHost(hostname = "") {
  return /^deploy-preview-\d+--hairpinns\.netlify\.app$/i.test(hostname);
}

export function isBackToSchoolPreviewBuild(context = "") {
  return context === "deploy-preview" || context === "branch-deploy";
}

export function hasBackToSchoolPreviewQuery(search = "") {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return params.get("preview") === BACK_TO_SCHOOL_PREVIEW_QUERY;
}

export function isBackToSchoolLive(now = new Date()) {
  return now.getTime() >= new Date(BACK_TO_SCHOOL_START).getTime();
}

export function isBackToSchoolVisible({
  now = new Date(),
  search = "",
  hostname = "",
  buildContext = "",
}: {
  now?: Date;
  search?: string;
  hostname?: string;
  buildContext?: string;
} = {}) {
  if (isBackToSchoolLive(now)) return true;
  if (hasBackToSchoolPreviewQuery(search)) return true;
  if (isBackToSchoolPreviewBuild(buildContext)) return true;
  return isBackToSchoolPreviewHost(hostname);
}
