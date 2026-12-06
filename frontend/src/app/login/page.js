"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Megaphone } from "lucide-react";
import { useEffect } from "react";
import {
  getAccessToken,
  getCurrentUser,
  login,
} from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    async function verifyExistingLogin() {
      await Promise.resolve();
      if (!getAccessToken()) {
        setCheckingSession(false);
        return;
      }
      try {
        const user = await getCurrentUser();
        if (active) {
          router.replace(user.role === "Student" ? "/board" : "/dashboard");
        }
      } catch {
        if (active) {
          setError("Could not verify the saved session. Please sign in again.");
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    verifyExistingLogin();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!identifier.trim()) {
      setError("Enter your email address.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setSubmitting(true);
    try {
      const session = await login(identifier, password);
      const role = session.user?.role;
      router.replace(role === "Student" ? "/board" : "/dashboard");
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.detail ||
        data?.non_field_errors?.[0] ||
        err.message ||
        "Login failed. Verify your email and password.";
      setError(
        message === "Invalid login credentials"
          ? "The email or password is incorrect."
          : message,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-950 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="hidden flex-col justify-between bg-blue-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15">
            <Megaphone size={22} />
          </span>
          <span className="text-sm font-black tracking-wider">DIGITAL BOARD</span>
        </div>
        <div>
          <p className="text-sm font-bold text-blue-200">Campus information, delivered</p>
          <h1 className="mt-3 max-w-xl text-5xl font-black leading-tight">
            Keep every announcement visible.
          </h1>
        </div>
        <p className="text-sm text-blue-100">Administrator · Faculty · Student</p>
      </section>

      <section className="flex items-center justify-center bg-white px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-700 text-white">
              <Megaphone size={22} />
            </span>
          </div>
          <p className="text-sm font-bold text-blue-700">Digital Board</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage campus notices.</p>

          {error ? (
            <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <label className="mt-7 block text-sm font-bold text-slate-700">
            Email address
            <input
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 text-slate-900 focus:border-blue-600 focus:outline-none"
              type="email"
              autoComplete="email"
              required
            />
          </label>

          <label className="mt-5 block text-sm font-bold text-slate-700">
            Password
            <span className="mt-2 flex h-12 items-center rounded-xl border border-slate-300 pr-2 focus-within:border-blue-600">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-full min-w-0 flex-1 px-4 text-slate-900 focus:outline-none"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="grid h-9 w-9 place-items-center text-slate-400"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || checkingSession}
            className="mt-7 h-12 w-full rounded-xl bg-blue-700 text-sm font-extrabold text-white shadow-lg shadow-blue-200 disabled:opacity-60"
          >
            {checkingSession
              ? "Checking session..."
              : submitting
                ? "Signing in..."
                : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
