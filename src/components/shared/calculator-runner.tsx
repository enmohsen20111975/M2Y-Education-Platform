"use client";

import * as React from "react";
import { Download, Save } from "lucide-react";
import { StatusBanner } from "@/components/shared/status-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalculatorForm } from "@/components/shared/calculator/calculator-form";
import { CalculatorResults } from "@/components/shared/calculator/calculator-results";
import {
  defaultCalculatorValues,
  serializeCalculatorRun,
  validateCalculatorInput,
  type CalculatorDefinition,
  type CalculatorResult,
  type CalculatorValue,
  type CalculatorValues,
} from "@/lib/calculator-helpers";

export type CalculatorRun = { toolSlug: string; inputJson: string; outputJson: string };

export interface CalculatorRunnerProps {
  definition: CalculatorDefinition;
  computeLabel?: string;
  saveLabel?: string;
  exportLabel?: string;
  onSave?: (run: CalculatorRun) => void | Promise<void>;
  onExport?: (run: CalculatorRun) => void;
}

const COMPUTE_ERROR_MESSAGE = "تعذر إجراء الحساب — تحقق من القيم المدخلة وحاول مرة أخرى.";
const SAVE_ERROR_MESSAGE = "تعذر حفظ نتيجة الحساب، حاول مرة أخرى.";

/**
 * Generic Wave-5 calculator runner: schema-driven form → validated compute →
 * results, with optional save/export hooks (no business logic lives here).
 */
export function CalculatorRunner({
  definition,
  computeLabel = "احسب",
  saveLabel = "حفظ النتيجة",
  exportLabel = "تصدير JSON",
  onSave,
  onExport,
}: CalculatorRunnerProps) {
  const [values, setValues] = React.useState<CalculatorValues>(() =>
    defaultCalculatorValues(definition.fields),
  );
  const [result, setResult] = React.useState<CalculatorResult | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [computeError, setComputeError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  function handleChange(key: string, value: CalculatorValue) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleCompute() {
    const validation = validateCalculatorInput(definition.fields, values);
    setErrors(validation.errors);
    setComputeError(null);
    if (!validation.isValid) {
      setResult(null);
      return;
    }
    try {
      setResult(definition.compute(validation.parsed));
    } catch {
      // Never fake results: a throwing compute surfaces an explicit error state.
      setResult(null);
      setComputeError(COMPUTE_ERROR_MESSAGE);
    }
  }

  const currentRun = result ? serializeCalculatorRun(definition, values, result) : null;

  async function handleSave() {
    if (!currentRun || !onSave) return;
    setSaving(true);
    try {
      await onSave(currentRun);
    } catch {
      setComputeError(SAVE_ERROR_MESSAGE);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{definition.titleAr}</CardTitle>
          {definition.descriptionAr ? <CardDescription>{definition.descriptionAr}</CardDescription> : null}
        </CardHeader>
        <CardContent className="space-y-4">
          <CalculatorForm fields={definition.fields} values={values} errors={errors} onChange={handleChange} />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={handleCompute}>
              {computeLabel}
            </Button>
            {onSave && currentRun ? (
              <Button type="button" variant="secondary" onClick={() => void handleSave()} disabled={saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                {saveLabel}
              </Button>
            ) : null}
            {onExport && currentRun ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (currentRun) onExport(currentRun);
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {exportLabel}
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {computeError ? <StatusBanner state="error" message={computeError} /> : null}
        {result ? (
          <CalculatorResults result={result} />
        ) : (
          <StatusBanner
            state="empty"
            message="أدخل القيم المطلوبة ثم اضغط زر الحساب لعرض النتائج."
          />
        )}
      </div>
    </div>
  );
}
