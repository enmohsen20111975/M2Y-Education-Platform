import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  CalculatorField,
  CalculatorValue,
  CalculatorValues,
} from "@/lib/calculator-helpers";

export interface CalculatorFormProps {
  fields: readonly CalculatorField[];
  values: CalculatorValues;
  /** field key -> Arabic error message (from validateCalculatorInput). */
  errors: Record<string, string>;
  onChange: (key: string, value: CalculatorValue) => void;
}

/** Controlled calculator input form driven by the canonical field schema. */
export function CalculatorForm({ fields, values, errors, onChange }: CalculatorFormProps) {
  return (
    <div className="grid gap-4">
      {fields.map((field) => {
        const fieldId = `calc-${field.key}`;
        const error = errors[field.key];
        const rawValue = values[field.key];
        const displayValue = rawValue === undefined || rawValue === null ? "" : String(rawValue);

        return (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={fieldId}>{field.labelAr}</Label>
            {field.kind === "number" ? (
              <div className="flex items-center gap-2">
                <Input
                  id={fieldId}
                  type="number"
                  inputMode="decimal"
                  step={field.step ?? "any"}
                  min={field.min}
                  max={field.max}
                  value={displayValue}
                  onChange={(event) => onChange(field.key, event.target.value)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${fieldId}-error` : undefined}
                  className="flex-1"
                />
                {field.unit ? (
                  <Badge variant="outline" className="shrink-0" title={field.unit.nameAr}>
                    {field.unit.symbol}
                  </Badge>
                ) : null}
              </div>
            ) : (
              <Select
                value={displayValue || undefined}
                onValueChange={(next) => onChange(field.key, next)}
              >
                <SelectTrigger
                  id={fieldId}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${fieldId}-error` : undefined}
                >
                  <SelectValue placeholder={field.labelAr} />
                </SelectTrigger>
                <SelectContent>
                  {field.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.labelAr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {field.helperTextAr ? (
              <p className="text-xs text-muted-foreground">{field.helperTextAr}</p>
            ) : null}
            {error ? (
              <p id={`${fieldId}-error`} className="text-xs text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
