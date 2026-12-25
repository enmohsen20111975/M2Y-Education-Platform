import type { Metadata } from "next";
import { AppShell } from "@/components/shared/app-shell";
import { AnalyticsScripts } from "@/components/shared/seo/analytics-scripts";
import { OrganizationJsonLd } from "@/components/shared/seo/json-ld";
import { siteUrlFor } from "@/core/security/site-url";
import "./globals.css";

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrlFor("/")),
  title: {
    default: "M2Y Education Platform — منصة M2Y التعليمية والهندسية",
    template: "%s | M2Y Education",
  },
  description:
    "منصة عربية ثنائية اللغة تجمع 7 شهادات هندسية وإدارية دولية (CMRP, CAMA, CRE, PMP, Six Sigma, MLT, CRL)، و20 حاسبة ومحاكيات PLC والهيدروليك، ومنهج الثانوية العامة العلمي والمختبرات التفاعلية.",
  icons: {
    icon: "/m2y-logo.jpg",
    apple: "/m2y-logo.jpg",
  },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "M2Y Education Platform",
    images: [{ url: "/m2y-logo.jpg", width: 1024, height: 1024, alt: "M2Y Education Platform" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/m2y-logo.jpg"],
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <OrganizationJsonLd />
        <AnalyticsScripts />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
