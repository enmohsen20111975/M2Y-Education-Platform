import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import type { ProductDefinition } from "@/core/products/registry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface ProductCardProps {
  product: ProductDefinition;
  ctaLabel: string;
}

export function ProductCard({ product, ctaLabel }: ProductCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="mb-2 flex items-center justify-between gap-2">
          <Badge variant="secondary">{product.badgeAr}</Badge>
          <span className="text-xs text-muted-foreground">{product.titleEn}</span>
        </div>
        <CardTitle>{product.titleAr}</CardTitle>
        <CardDescription>{product.descriptionAr}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="space-y-2 text-sm">
          {product.highlightsAr.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          نموذج الدخل: {product.monetizationModelAr}
        </p>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={product.href}>
            <span>{ctaLabel}</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
