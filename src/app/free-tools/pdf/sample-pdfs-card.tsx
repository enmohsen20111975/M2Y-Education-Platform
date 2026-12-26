"use client";

import * as React from "react";
import { FileDown, FlaskConical, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { downloadSamplePdf, generateSamplePdfs, type GeneratedSamplePdf } from "./sample-pdfs";

/**
 * 1-click "Load Realistic Engineering Sample" flow for Free PDF Studio
 * (Wave S1 — Edge): generates two genuine engineering PDFs in-browser with
 * pdf-lib and downloads them so the visitor can immediately exercise the
 * inspect / merge / split / annotate tools above. 100% client-side.
 */

interface SampleCopy {
  title: string;
  hint: string;
  cta: string;
  busy: string;
  done: string;
  failed: string;
}

const SAMPLE_COPY: Record<"ar" | "en", SampleCopy> = {
  ar: {
    title: "جرّب مثالاً هندسياً جاهزاً",
    hint: "ولّد ملفَي PDF هندسيين حقيقيين (ورقة بيانات مضخة + تقرير اختبار محرّك) داخل متصفحك، ثم جرّبهما فوراً في أدوات الفحص والدمج والتقسيم والتحشير أعلاه — بدون رفع أي ملف لأي خادم.",
    cta: "توليد وتنزيل الملفات التجريبية",
    busy: "جارٍ توليد الملفات...",
    done: "تم توليد وتنزيل الملفين بنجاح — جرّبهما الآن في البطاقات أعلاه.",
    failed: "تعذر توليد الملفات التجريبية، حاول مرة أخرى.",
  },
  en: {
    title: "Try a ready engineering sample",
    hint: "Generate two real engineering PDFs (a pump datasheet + a motor test report) inside your browser, then use them instantly with the inspect / merge / split / annotate tools above — nothing is uploaded to any server.",
    cta: "Generate & download sample files",
    busy: "Generating files...",
    done: "Both files were generated and downloaded — try them now in the cards above.",
    failed: "Could not generate the sample files, please try again.",
  },
};

export function SamplePdfsCard() {
  const { locale } = useLocale();
  const t = SAMPLE_COPY[locale];
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  async function handleGenerate() {
    setBusy(true);
    setDone(false);
    setFailed(false);
    try {
      const samples: GeneratedSamplePdf[] = await generateSamplePdfs();
      samples.forEach(downloadSamplePdf);
      setDone(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="space-y-3 p-6">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <FlaskConical className="h-4 w-4 text-primary" aria-hidden="true" />
          {t.title}
        </p>
        <p className="text-sm leading-7 text-muted-foreground">{t.hint}</p>
        <Button type="button" size="sm" onClick={() => void handleGenerate()} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FileDown className="h-4 w-4" aria-hidden="true" />}
          {busy ? t.busy : t.cta}
        </Button>
        {done ? <StatusBanner state="success" message={t.done} /> : null}
        {failed ? <StatusBanner state="error" message={t.failed} /> : null}
      </CardContent>
    </Card>
  );
}
