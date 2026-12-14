"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Check } from "lucide-react";
import { useRequestLogin, useGoogleAuth } from "@/services/hooks";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

const RESEND_COOLDOWN_SECONDS = 60;

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const { requestLogin, isLoading, error, resetError } = useRequestLogin();
  const {
    signInWithGoogle,
    isLoading: googleLoading,
    error: googleError,
    resetError: resetGoogleError,
  } = useGoogleAuth();

  useEffect(() => {
    if (!open) {
      resetError();
      resetGoogleError();
    }
  }, [open, resetError, resetGoogleError]);

  // Resend cooldown timer.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // Lock scroll while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || cooldown > 0) return;
    try {
      await requestLogin({ email });
      setSent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      // error is set by useRequestLogin
    }
  };

  const handleGoogle = () => {
    void signInWithGoogle();
  };

  const handleCancel = () => {
    setSent(false);
    setEmail("");
    setCooldown(0);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <button
            type="button"
            onClick={handleCancel}
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            aria-label="Close"
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-[440px] rounded-[28px] border bg-white p-8 shadow-[0_32px_64px_-24px_rgba(26,18,51,0.35)]"
            style={{ borderColor: "#efeaff" }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={handleCancel}
              className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-surface-raised hover:text-ink"
              aria-label="Close"
            >
              <X className="size-4" strokeWidth={2} aria-hidden />
            </button>

            {/* Brand mark */}
            <div className="flex justify-center">
              <Image
                src="/brand/mark.svg"
                alt="AlphaWrite"
                width={40}
                height={40}
                className="size-10"
              />
            </div>

            <h2
              id="auth-modal-title"
              className="mt-6 text-center font-serif text-[28px] font-semibold tracking-[-0.01em] text-ink"
            >
              Sign in or{" "}
              <span className="italic" style={{ color: "#6642b6" }}>
                sign up
              </span>
            </h2>
            <p className="mt-3 text-center text-[14px] text-ink-muted">
              Start free with 250 words. No card required.
            </p>

            {(error || googleError) && (
              <div
                className="mt-6 rounded-xl border px-3.5 py-3 text-[13px] text-red-700"
                style={{ background: "#fef2f2", borderColor: "#fecaca" }}
              >
                {error || googleError}
              </div>
            )}

            {/* Google */}
            <button
              type="button"
              disabled={googleLoading}
              onClick={handleGoogle}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-full border bg-white py-3.5 text-[14px] font-semibold text-ink transition hover:bg-surface-raised disabled:opacity-70"
              style={{ borderColor: "#e2dbf7" }}
            >
              {googleLoading ? (
                <>
                  <Spinner className="size-[18px] text-ink-muted" />
                  <span className="text-ink-muted">Signing in…</span>
                </>
              ) : (
                <>
                  <GoogleLogo />
                  Continue with Google
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative my-7 flex items-center">
              <div
                className="h-px flex-1"
                style={{ background: "#efeaff" }}
              />
              <span className="px-4 text-[12px] text-ink-muted">
                Or continue with email
              </span>
              <div
                className="h-px flex-1"
                style={{ background: "#efeaff" }}
              />
            </div>

            <form onSubmit={handleMagicLink} className="space-y-5">
              <label htmlFor="auth-email" className="sr-only">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  // Reset sent state so the user can resend immediately after editing
                  if (sent) setSent(false);
                }}
                placeholder="Enter your email"
                autoComplete="email"
                className="w-full rounded-full border px-5 py-3.5 text-[14px] text-ink placeholder:text-ink-muted/60 transition focus:outline-none focus:ring-2 focus:ring-brand/20"
                style={{ borderColor: "#e2dbf7", background: "#fcfbff" }}
              />

              {sent && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] leading-[19px] text-ink"
                  style={{ background: "#f3effd" }}
                >
                  <span
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full"
                    style={{ background: "#7955cb" }}
                    aria-hidden
                  >
                    <Check className="size-3 text-white" strokeWidth={3} />
                  </span>
                  <span>
                    <span className="font-semibold">Magic link sent.</span>{" "}
                    Check your inbox, and your spam or Promotions folder if you
                    don&apos;t see it.
                  </span>
                </motion.div>
              )}

              <button
                type="submit"
                disabled={isLoading || !email.trim() || cooldown > 0}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-[14px] font-semibold text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-ink"
              >
                {isLoading ? (
                  <>
                    <span>Sending link</span>
                    <DotPulse />
                  </>
                ) : cooldown > 0 ? (
                  <>Wait {cooldown}s</>
                ) : sent ? (
                  <>
                    <Mail className="size-4" aria-hidden />
                    Resend magic link
                  </>
                ) : (
                  <>
                    <Mail className="size-4" aria-hidden />
                    Get Magic Link
                  </>
                )}
              </button>
            </form>

            <button
              type="button"
              onClick={handleCancel}
              className="mt-6 w-full text-center text-[13px] font-medium text-ink-muted transition hover:text-ink"
            >
              Cancel
            </button>

            <p className="mt-7 text-center text-[12px] text-ink-muted">
              By signing up, you agree to our{" "}
              <Link
                href="/terms"
                onClick={handleCancel}
                className="font-medium text-ink underline underline-offset-2 hover:text-brand"
              >
                Terms of Service
              </Link>
              .
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DotPulse() {
  return (
    <span aria-hidden className="inline-flex items-end gap-0.5 pb-0.5">
      <span className="size-1 rounded-full bg-current animate-dot-pulse [animation-delay:0ms]" />
      <span className="size-1 rounded-full bg-current animate-dot-pulse [animation-delay:150ms]" />
      <span className="size-1 rounded-full bg-current animate-dot-pulse [animation-delay:300ms]" />
    </span>
  );
}

function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <span
      className={`inline-block ${className} animate-spin`}
      role="status"
      aria-label="Loading"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-full">
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="2.25"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function GoogleLogo() {
  return (
    <svg className="size-[18px]" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
