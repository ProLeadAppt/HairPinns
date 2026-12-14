/** Shopify bylines sometimes spell Jena as Jenna. The person is Jena Pinn. */
export const canonicalAuthorName = (name?: string | null): string => {
  const trimmed = name?.trim() || "Jena Pinn";
  if (/^jenna pinn$/i.test(trimmed)) return "Jena Pinn";
  return trimmed;
};
