"use client";

import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Lock, ShieldQuestion } from "lucide-react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, postJson } from "@/lib/http-client";
import type { CmrpOverviewPayload } from "@/domains/certifications/cmrp-service";

/**
 * Canonical request-access flow for the CMRP paid product: creates a PENDING
 * subscription + payment request verified manually by a SUPER_ADMIN (no fake
 * auto-paid mock — Constitution §9). Used by both CMRP overview pages.
 */

interface AccessRequestCardProps {
  pricing: CmrpOverviewPayload["pricing"];
  access: CmrpOverviewPayload["access"];
  isAuthenticated: boolean;
}

type Phase = "form" | "pending" | "done";

export function AccessRequestCard({ pricing, access, isAuthenticated }: AccessRequestCardProps) {
  const { copy } = useLocale();
  const [phase, setPhase] = useState<Phase>("form");
  const [method, setMethod] = useState<string>(pricing.paymentMethods[0]?.id ?? "");
  const [reference, setReference] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [instructions, setInstructions] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const payload = {
        productSlug: "CERTIFICATIONS" as const,
        method,
        reference: reference || undefined,
        proofUrl: proofUrl || undefined,
      };
      const result = await postJson<{
        payment: { status: string; amountCents: number; currency: string };
        instructions: { instructionsAr: string; instructionsEn: string } | null;
      }>("/api/v1/billing/subscriptions", payload);
      setInstructions(result.instructions?.instructionsAr ?? null);
      setPhase("done");
    } catch (caught) {
      const message = apiErrorMessage(caught, copy.common.error);
      if (message.includes("already have active access")) {
        setPhase("pending");
      }
      setError(message);
    } finally {
      setPending(false);
    }
  }

  if (access.hasAccess) {
    return (
      <Card className="border-primary/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BadgeCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            {copy.cmrp.accessActive}
          </CardTitle>
          <CardDescription>
            {access.expiresAt ? new Date(access.expiresAt).toLocaleDateString("ar") : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm">
            <Link href="/certifications/cmrp">{copy.cmrp.startLearning}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldQuestion className="h-5 w-5 text-primary" aria-hidden="true" />
            {copy.cmrp.requestAccess}
          </CardTitle>
          <CardDescription>{copy.common.requiredLogin}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/login">{copy.nav.login}</Link>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <Link href="/register">{copy.nav.register}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (phase === "done") {
    return (
      <StatusBanner
        state="success"
        title={copy.cmrp.requestSent}
        message={`${copy.cmrp.requestSentHint}${instructions ? ` — ${instructions}` : ""}`}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Lock className="h-5 w-5 text-primary" aria-hidden="true" />
          {copy.cmrp.unlockCta}
        </CardTitle>
        <CardDescription>
          {pricing.displayPriceAr} — {copy.cmrp.pricingTitle}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cmrp-method">{copy.cmrp.method}</Label>
            <Select value={method} onValueChange={setMethod} required>
              <SelectTrigger id="cmrp-method" className="w-full">
                <SelectValue placeholder={copy.cmrp.method} />
              </SelectTrigger>
              <SelectContent>
                {pricing.paymentMethods.map((entry) => (
                  <SelectItem key={entry.id} value={entry.id}>
                    {entry.labelAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="cmrp-reference">{copy.cmrp.reference}</Label>
            <Input
              id="cmrp-reference"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder={copy.cmrp.referencePlaceholder}
              maxLength={120}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cmrp-proof">رابط إثبات التحويل (اختياري)</Label>
            <Input
              id="cmrp-proof"
              type="url"
              dir="ltr"
              value={proofUrl}
              onChange={(event) => setProofUrl(event.target.value)}
              placeholder="https://..."
              maxLength={500}
            />
          </div>
          {error ? (
            <Alert variant="destructive" role="alert">
              <AlertTitle>{error}</AlertTitle>
            </Alert>
          ) : null}
          <Button type="submit" className="w-full" disabled={pending || method === ""}>
            {pending ? copy.common.loading : copy.cmrp.submitRequest}
          </Button>
          <p className="text-xs text-muted-foreground">
            <Badge variant="outline">PENDING</Badge> — {copy.cmrp.requestSentHint}
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
