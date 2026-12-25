"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, postJson } from "@/lib/http-client";

/**
 * Canonical unified auth form (Constitution §9: one login system). Both
 * /login and /register render this single implementation — no duplicated
 * auth UI. Wired to the Wave-2 canonical endpoints.
 */
export type AuthFormMode = "login" | "register";

interface AuthFormProps {
  mode: AuthFormMode;
}

interface AuthUserResponse {
  user: { id: string; email: string; name: string | null; role: string };
}

export function AuthForm({ mode }: AuthFormProps) {
  const { copy } = useLocale();
  const router = useRouter();
  const isLogin = mode === "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function mapErrorCode(code: string): string | null {
    if (code === "INVALID_CREDENTIALS") return copy.auth.invalidCredentials;
    if (code === "EMAIL_TAKEN") return copy.auth.emailTaken;
    if (code === "ACCOUNT_DISABLED") return copy.auth.accountDisabled;
    if (code === "INVALID_INPUT") return copy.auth.invalidInput;
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const payload = isLogin ? { email, password } : { email, password, name: name || undefined };
      await postJson<AuthUserResponse>(isLogin ? "/api/v1/auth/login" : "/api/v1/auth/register", payload);
      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      const code = caught instanceof Error && "code" in caught ? String((caught as { code: string }).code) : "";
      setError(mapErrorCode(code) ?? apiErrorMessage(caught, copy.common.error));
    } finally {
      setPending(false);
    }
  }

  const auth = copy.auth;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <Image
          src="/m2y-logo.jpg"
          alt="M2Y"
          width={64}
          height={64}
          priority
          className="h-16 w-16 rounded-2xl object-cover shadow-sm ring-1 ring-border"
        />
        <h1 className="text-2xl font-bold tracking-tight">{isLogin ? auth.loginTitle : auth.registerTitle}</h1>
        <p className="text-sm text-muted-foreground">{isLogin ? auth.loginSubtitle : auth.registerSubtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{isLogin ? auth.loginCta : auth.registerCta}</CardTitle>
          <CardDescription>{copy.tagline}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
            {!isLogin ? (
              <div className="space-y-2">
                <Label htmlFor="auth-name">{auth.name}</Label>
                <Input
                  id="auth-name"
                  name="name"
                  autoComplete="name"
                  placeholder={auth.namePlaceholder}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={80}
                />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="auth-email">{auth.email}</Label>
              <Input
                id="auth-email"
                name="email"
                type="email"
                inputMode="email"
                dir="ltr"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="auth-password">{auth.password}</Label>
              <Input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                required
                minLength={isLogin ? undefined : 8}
                maxLength={72}
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {error ? (
              <Alert variant="destructive" role="alert">
                <AlertTitle>{error}</AlertTitle>
                <AlertDescription>{copy.actions.retry}</AlertDescription>
              </Alert>
            ) : null}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? copy.common.loading : isLogin ? auth.loginCta : auth.registerCta}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground">
        <Link
          href={isLogin ? "/register" : "/login"}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {isLogin ? auth.switchToRegister : auth.switchToLogin}
        </Link>
      </p>
    </div>
  );
}
