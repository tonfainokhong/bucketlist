"use client";

import { useSearchParams } from "next/navigation";
import { signIn, signUp } from "./actions";
import { Suspense, useState } from "react";

function LoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const message = searchParams.get("message");
  const next = searchParams.get("next");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(formData: FormData) {
    setLoading(true);
    if (isSignUp) {
      signUp(formData);
    } else {
      signIn(formData);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6">
      <div className="w-full max-w-sm">
        <h1
          className="font-display text-5xl font-bold lowercase text-foreground sm:text-6xl"
          style={{ letterSpacing: "-0.045em", lineHeight: "0.88" }}
        >
          bucket list
        </h1>
        <p className="mt-4 text-sm text-muted">
          {isSignUp
            ? "create an account to start making lists"
            : "sign in to your lists"}
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-6 rounded-xl border border-mint/20 bg-mint/10 px-4 py-3 text-sm text-mint">
            {message}
          </div>
        )}

        <form action={handleSubmit} className="mt-8 space-y-4">
          {next && <input type="hidden" name="next" value={next} />}
          <div>
            <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wider text-muted">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1.5 w-full rounded-xl border border-card-border bg-surface px-4 py-3 text-sm text-foreground placeholder-muted/50 outline-none transition-colors focus:border-pink"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wider text-muted">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              className="mt-1.5 w-full rounded-xl border border-card-border bg-surface px-4 py-3 text-sm text-foreground placeholder-muted/50 outline-none transition-colors focus:border-pink"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-pink py-3 text-sm font-semibold text-[#121013] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading
              ? "..."
              : isSignUp
                ? "sign up"
                : "sign in"}
          </button>
        </form>

        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="mt-6 w-full text-center text-sm text-muted transition-colors hover:text-foreground"
        >
          {isSignUp
            ? "already have an account? sign in"
            : "need an account? sign up"}
        </button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-pink border-t-transparent" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
