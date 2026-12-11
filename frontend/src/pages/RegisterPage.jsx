import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../auth/AuthContext";
import { AuthShell, ErrorMessage, FormField } from "./LoginPage";

export default function RegisterPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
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
      const session = await apiRequest("/auth/register", {
        method: "POST",
        body: { name, email, password },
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
    <AuthShell eyebrow="JOIN THE CROWD" title="Make your weekends count.">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <FormField label="Full name" type="text" value={name} onChange={setName} />
        <FormField label="Email address" type="email" value={email} onChange={setEmail} />
        <FormField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
        />
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <button className="button-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link className="font-bold text-coral hover:underline" to="/login">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
