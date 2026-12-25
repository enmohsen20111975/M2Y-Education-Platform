import { ProductCard } from "@/components/shared/product-card";
import { Badge } from "@/components/ui/badge";
import { PRODUCTS } from "@/core/products/registry";
import { getCopy } from "@/lib/i18n";

export default function HomePage() {
  const copy = getCopy("ar");

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-border bg-card p-8 text-center shadow-xs sm:p-12">
        <Badge variant="secondary" className="mb-4">
          {copy.tagline}
        </Badge>
        <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
          {copy.heroTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground">{copy.heroSubtitle}</p>
      </section>

      <section aria-label="المنتجات التعليمية" className="grid gap-6 md:grid-cols-3">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} ctaLabel={copy.actions.explore} />
        ))}
      </section>
    </div>
  );
}
