"use client";
import { useState } from "react";
import { Link, Navigate, useLocation } from "@/lib/router";
import { useAuth } from "@/contexts/AuthContext";
import { PaperPage } from "@/components/PaperPage";

export function AccountForm({ signup }: { signup: boolean }) {
  const { profile, signUp, signIn } = useAuth();
  const [error, setError] = useState("");
  const location = useLocation();
  if (profile) return <Navigate to={location.state?.from || "/dashboard"} replace />;
  return <PaperPage title={signup ? "Create your account" : "Sign in"} intro="Your account keeps your birth details and saved people together on this device.">
    <form className="al-form" onSubmit={e => {
      e.preventDefault();
      const values = new FormData(e.currentTarget);
      const email = String(values.get("email"));
      setError((signup ? signUp(String(values.get("name")), email) : signIn(email)) || "");
    }}>
      {signup && <label>Your name<input name="name" autoComplete="name" required /></label>}
      <label>Email address<input type="email" name="email" autoComplete="email" required /></label>
      {error && <p role="alert">{error}</p>}
      <button className="al-btn">{signup ? "Create account" : "Sign in"}</button>
    </form>
    <Link className="al-link" state={location.state} to={signup ? "/login" : "/signup"}>{signup ? "Already registered? Sign in" : "Create an account"}</Link>
  </PaperPage>;
}
