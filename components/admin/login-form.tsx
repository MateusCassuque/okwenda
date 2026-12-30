"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, LockKeyhole, LogIn, Mail } from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Preencha o email e a palavra-passe.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch<{ ok: boolean }>("/api/auth/login", {
        method: "POST",
        json: { email: email.trim(), password },
      });
      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Não foi possível iniciar sessão. Tente novamente.");
      }
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="mt-9 space-y-5" noValidate aria-label="Iniciar sessão no painel">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-[13.5px] font-medium leading-snug text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div>
        <label htmlFor="login-email" className="label">
          Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slateink/60" aria-hidden="true" />
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nome@okwenda.ao"
            aria-invalid={Boolean(error)}
            className="input pl-11"
          />
        </div>
      </div>

      <div>
        <label htmlFor="login-password" className="label">
          Palavra-passe
        </label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slateink/60" aria-hidden="true" />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••••"
            aria-invalid={Boolean(error)}
            className="input pl-11 pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slateink transition hover:bg-ink-900/[0.05] hover:text-ink-950 focus-visible:ring-2 focus-visible:ring-brand-blue"
            aria-label={showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" /> : <Eye className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className={cn("btn btn-navy btn-lg group w-full")}
      >
        {submitting ? (
          <>
            <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
            A iniciar sessão…
          </>
        ) : (
          <>
            <LogIn className="h-[18px] w-[18px]" aria-hidden="true" />
            Entrar no painel
          </>
        )}
      </button>

      <p className="text-center text-[12.5px] leading-relaxed text-slateink/80">
        Esqueceu-se da palavra-passe? Contacte um administrador para repor o acesso.
      </p>
    </form>
  );
}
