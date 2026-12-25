import type { Metadata } from "next";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "إنشاء حساب — M2Y Education" };

/** Unified registration page — creates a STUDENT account via the canonical API. */
export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
