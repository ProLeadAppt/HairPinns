import { useEffect, useState } from "react";
import { BACK_TO_SCHOOL_PICKS, type BackToSchoolGroupId } from "@/config/backToSchool";
import { mapCollectionProduct } from "@/lib/collectionProduct";
import { getProductByHandle } from "@/lib/shopify";

export type BackToSchoolProduct = ReturnType<typeof mapCollectionProduct> & {
  group: BackToSchoolGroupId;
};

export function useBackToSchoolProducts(enabled: boolean) {
  const [products, setProducts] = useState<BackToSchoolProduct[]>([]);
  const [loading, setLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) {
      setProducts([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    Promise.all(
      BACK_TO_SCHOOL_PICKS.map(async (pick) => {
        const product = await getProductByHandle(pick.handle);
        if (!product?.handle || !product.availableForSale) return null;
        return { ...mapCollectionProduct(product), group: pick.group };
      }),
    )
      .then((rows) => {
        if (!cancelled) setProducts(rows.filter((row): row is BackToSchoolProduct => Boolean(row)));
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { products, loading };
}
