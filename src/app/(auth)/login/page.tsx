import type { Metadata } from "next";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "تسجيل الدخول — M2Y Education" };

/** Unified login page — renders the canonical auth form (single implementation). */
export default function LoginPage() {
  return <AuthForm mode="login" />;
}
