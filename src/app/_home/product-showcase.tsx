import { ProductCard } from "@/components/shared/product-card";
import { PRODUCTS } from "@/core/products/registry";
import { getCopy } from "@/lib/i18n";
import { HOME_COPY } from "./copy";

/**
 * Flagship product showcase (Wave W8-B): the three commercial verticals come
 * straight from the canonical product registry (Constitution §8) through the
 * shared ProductCard — zero duplicated card markup, zero local pricing text.
 */
export function ProductShowcase() {
  const copy = getCopy("ar");
  return (
    <section aria-labelledby="home-products-title" className="space-y-6">
      <div className="text-center">
        <h2 id="home-products-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {HOME_COPY.productsIntro.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {HOME_COPY.productsIntro.subtitle}
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} ctaLabel={copy.actions.explore} />
        ))}
      </div>
    </section>
  );
}
