import type { Metadata } from "next";
import { AppShell } from "@/components/shared/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "M2Y Education Platform",
  description: "Unified platform for Professional Certifications (CMRP), Engineering Tools, and High School Math & Physics.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
