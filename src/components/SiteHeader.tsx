"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth, UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { Menu, MessageSquare, Shield, User, X } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { siteConfig } from "@/site.config";
import { WootyLogo } from "@/components/BrandMarks";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useConvexEnabled } from "@/components/Providers";

function AdminNavBadge({ onClick }: { onClick?: () => void }) {
  const me = useQuery(api.users.currentUser);
  if (me?.role !== "admin") return null;

  return (
    <Link
      href="/admin"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-xl border border-gold/50 bg-gold/15 px-2.5 py-1.5 text-xs font-bold text-gold transition-colors hover:bg-gold/25"
    >
      <Shield className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Admin</span>
    </Link>
  );
}

function HeaderAuthControls({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const { isSignedIn, isLoaded } = useAuth();
  const convexEnabled = useConvexEnabled();

  if (!isLoaded) {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-20 animate-pulse rounded-xl bg-surface-2"
      />
    );
  }

  if (isSignedIn) {
    return (
      <div
        className={`flex items-center gap-2 ${mobile ? "mt-2 pt-2 border-t border-line" : ""}`}
      >
        <Link
          href="/account"
          onClick={onNavigate}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink hover:border-purple"
        >
          <User className="h-3.5 w-3.5 text-purple" aria-hidden="true" />
          <span>Account</span>
        </Link>
        {convexEnabled && <AdminNavBadge onClick={onNavigate} />}
        <UserButton />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 ${mobile ? "mt-2 pt-2 border-t border-line" : ""}`}
    >
      <Link
        href="/sign-in"
        onClick={onNavigate}
        className="rounded-xl px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
      >
        Sign in
      </Link>
      <Link
        href="/sign-up"
        onClick={onNavigate}
        className="wooty-btn-gold px-3.5 py-1.5 text-sm"
      >
        Join
      </Link>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const hasClerk = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim(),
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <WootyLogo
            size={38}
            className="rounded-xl shadow-[0_0_0_2.5px_#140e1c] transition-transform duration-150 group-hover:scale-105"
          />
          <span className="font-display text-xl font-bold tracking-tight text-ink">
            {siteConfig.brand.name}
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {siteConfig.nav.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-surface-2 text-ink ring-1 ring-line"
                    : "text-muted hover:bg-surface-2/70 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <a
            href={siteConfig.community.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join Wooty Discord"
            className="wooty-btn-surface hidden px-3 py-1.5 text-sm lg:inline-flex"
          >
            <MessageSquare className="h-4 w-4 text-purple" aria-hidden="true" />
            <span>Discord</span>
          </a>

          {hasClerk && (
            <div className="hidden sm:flex">
              <HeaderAuthControls />
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 pb-4 pt-2 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {siteConfig.nav.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-surface-2 text-ink"
                      : "text-muted hover:bg-surface-2/60 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={siteConfig.community.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wooty-btn-surface mt-2 px-4 py-2 text-sm"
            >
              <MessageSquare className="h-4 w-4 text-purple" aria-hidden="true" />
              <span>Join Wooty Discord</span>
            </a>
            {hasClerk && (
              <HeaderAuthControls
                mobile
                onNavigate={() => setMobileOpen(false)}
              />
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
