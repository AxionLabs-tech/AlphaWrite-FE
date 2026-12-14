"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ChevronRight } from "lucide-react";
import { Skeleton } from "./Skeleton";
import { useAuthOptional } from "@/services/hooks";
import { useAuthModal } from "@/app/context/AuthModalContext";

function UserNavPillSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-full bg-slate-100 px-3 py-2">
      <Skeleton className="size-8 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="size-4 shrink-0 rounded" />
    </div>
  );
}

const navLinks = [
  { href: "/#how", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

function UserNavPill({
  email,
  name,
  image,
  onNavigate,
}: {
  email: string;
  name?: string;
  image?: string;
  onNavigate?: () => void;
}) {
  const initial = (name?.trim()?.[0] ?? email.trim()[0] ?? "?").toUpperCase();

  return (
    <Link
      href="/dashboard"
      onClick={onNavigate}
      className="inline-flex items-center gap-2.5 rounded-full bg-surface-raised/60 px-2.5 py-1.5 ring-1 ring-line transition hover:bg-surface-raised"
    >
      {image ? (
        <div className="relative size-7 shrink-0 overflow-hidden rounded-full bg-surface-raised">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="size-full object-cover" />
        </div>
      ) : (
        <div
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white"
          aria-hidden
        >
          {initial}
        </div>
      )}
      <span className="text-sm font-semibold text-ink">Dashboard</span>
      <ChevronRight className="size-4 shrink-0 text-ink-muted" aria-hidden />
    </Link>
  );
}

export default function LandingNav() {
  const { openAuthModal } = useAuthModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const auth = useAuthOptional();

  useEffect(() => {
    let lastY = typeof window === "undefined" ? 0 : window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      // Always visible near the top; hide when scrolling down past threshold; reveal on scroll up.
      if (y < 80) {
        setHidden(false);
      } else if (y > lastY + 4) {
        setHidden(true);
        if (mobileOpen) setMobileOpen(false);
      } else if (y < lastY - 4) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transform-gpu transition-all duration-300 ease-out ${
          hidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled
            ? "border-b border-slate-200/60 bg-white/80 shadow-sm backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto grid h-20 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center transition hover:opacity-80"
            aria-label="AlphaWrite home"
          >
            <Image
              src="/brand/lockup.svg"
              alt="AlphaWrite"
              width={240}
              height={60}
              priority
              className="h-14 w-auto sm:h-16"
            />
          </Link>

          {/* Desktop nav (centered) */}
          <nav
            className="hidden items-center justify-center gap-1 md:flex"
            aria-label="Main navigation"
          >
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition hover:bg-surface-raised hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Auth group (right) */}
          <div className="hidden items-center gap-2 justify-self-end md:flex">
            {auth?.isLoading ? (
              <UserNavPillSkeleton />
            ) : auth?.isAuthenticated && auth.user ? (
              <UserNavPill
                email={auth.user.email}
                name={auth.user.name}
                image={auth.user.image}
              />
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal();
                  }}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-raised"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal();
                  }}
                  className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink/90"
                >
                  Try it free
                </button>
              </>
            )}
          </div>

          {/* Mobile: auth + burger */}
          <div className="col-start-3 flex items-center gap-2 md:hidden">
            {auth?.isLoading ? (
              <Skeleton className="h-9 w-24 rounded-full" />
            ) : auth?.isAuthenticated && auth.user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-surface-raised/60 px-2.5 py-1.5 ring-1 ring-line transition hover:bg-surface-raised"
              >
                {auth.user.image ? (
                  <div className="relative size-6 shrink-0 overflow-hidden rounded-full bg-surface-raised">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={auth.user.image} alt="" className="size-full object-cover" />
                  </div>
                ) : (
                  <div
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-semibold text-white"
                    aria-hidden
                  >
                    {(auth.user.name?.trim()?.[0] ??
                      auth.user.email.trim()[0] ??
                      "?").toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-semibold text-ink">
                  Dashboard
                </span>
                <ChevronRight
                  className="size-3.5 shrink-0 text-ink-muted"
                  aria-hidden
                />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-deep"
              >
                Login
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex size-10 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
              aria-expanded={mobileOpen}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav panel */}
        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white/95 px-4 py-4 backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-ink transition hover:bg-surface-raised"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-4">
                {auth?.isLoading ? (
                  <UserNavPillSkeleton />
                ) : auth?.isAuthenticated && auth.user ? (
                  <UserNavPill
                    email={auth.user.email}
                    name={auth.user.name}
                    image={auth.user.image}
                    onNavigate={() => setMobileOpen(false)}
                  />
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal();
                      }}
                      className="rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      Login
                    </button>
                    <Link
                      href="/#humanizer"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-brand py-2.5 text-center text-sm font-medium text-white transition hover:bg-brand-deep"
                    >
                      Try for free
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
