import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(submission) {
    submission.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const session = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      signIn(session);
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell eyebrow="WELCOME BACK" title="Your next great night starts here.">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <FormField label="Email address" type="email" value={email} onChange={setEmail} />
        <FormField label="Password" type="password" value={password} onChange={setPassword} />
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <button className="button-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New to Encore?{" "}
        <Link className="font-bold text-coral hover:underline" to="/register">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ eyebrow, title, children }) {
  return (
    <main className="auth-background grid min-h-screen place-items-center px-5 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-xl md:grid-cols-[1.05fr_0.95fr]">
        <section className="auth-art hidden flex-col justify-between p-10 text-white md:flex">
          <span className="text-lg font-bold">ENCORE / EVENTS</span>
          <div>
            <p className="mb-3 text-sm font-bold tracking-[0.2em] text-white/70">
              LIVE A LITTLE
            </p>
            <p className="max-w-sm text-4xl font-semibold leading-tight">
              Find your people. Feel the moment.
            </p>
          </div>
          <p className="text-sm text-white/70">A calendar full of possibilities.</p>
        </section>
        <section className="p-8 sm:p-12">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-coral">{eyebrow}</p>
          <h1 className="mb-8 text-3xl font-bold leading-tight tracking-tight text-ink">
            {title}
          </h1>
          {children}
        </section>
      </div>
    </main>
  );
}

export function FormField({ label, type, value, onChange, required = true }) {
  const id = label.toLowerCase().replaceAll(" ", "-");
  return (
    <label className="block text-sm font-semibold text-slate-700" htmlFor={id}>
      {label}
      <input
        className="form-input mt-2"
        id={id}
        type={type}
        value={value}
        required={required}
        onChange={(change) => onChange(change.target.value)}
      />
    </label>
  );
}

export function ErrorMessage({ children }) {
  return (
    <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
      {children}
    </p>
  );
}
