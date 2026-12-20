"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Bell, ChevronDown, FileText, LayoutDashboard, LifeBuoy, LogOut, Megaphone, Menu, Settings, Trophy, Video, Wallet,
} from "lucide-react";
import { Skeleton } from "@/app/components/Skeleton";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import { getCreator, getNotifications, logout, markNotificationsRead } from "@/services/modules/ambassador";
import { CreatorContext } from "./CreatorContext";
import { NotificationItem } from "./NotificationItem";
import { Avatar, ErrorState, focusRing, PageSkeleton, PortalButton } from "./ui";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/dashboard/posts", label: "My Posts", icon: Video },
  { href: "/dashboard/payments", label: "Payments", icon: Wallet },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/dashboard/documents", label: "Documents", icon: FileText },
  { href: "/dashboard/support", label: "Support", icon: LifeBuoy },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function signOut() {
  logout();
  // Full load, so nothing from this account stays in memory.
  window.location.assign("/login");
}

function Logo() {
  return (
    <Link href="/dashboard" aria-label="AlphaWrite Ambassadors, overview" className={cn("inline-flex rounded-lg", focusRing)}>
      <Image src="/brand/lockup.svg" alt="" width={240} height={60} priority className="h-12 w-auto" />
    </Link>
  );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  // The server sees the rewritten path (/ambassador/dashboard), the browser sees /dashboard.
  const pathname = usePathname().replace(/^\/ambassador/, "");
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors",
              focusRing,
              active ? "bg-surface-raised text-brand-deep" : "text-ink-muted hover:bg-surface-raised/60 hover:text-ink"
            )}
          >
            <Icon className="size-[18px]" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function DemoNote() {
  return <p className="px-3 text-[13px] leading-snug text-ink-muted">Demo with sample data. Changes reset when you reload.</p>;
}

function Notifications() {
  const { data, setData } = useAmbassadorQuery(getNotifications);
  const unread = data?.filter((n) => !n.read).length ?? 0;
  return (
    <Dialog>
      <DialogTrigger
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className={cn("relative flex size-10 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-raised hover:text-ink", focusRing)}
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && (
          <span aria-hidden className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">{unread}</span>
        )}
      </DialogTrigger>
      <DialogContent title="Notifications">
        {data?.length ? (
          <>
            <ul className="mt-2 divide-y divide-line">
              {data.map((item) => <NotificationItem key={item.id} item={item} showUnread />)}
            </ul>
            {unread > 0 && (
              <PortalButton variant="outline" className="mt-3 w-full" onClick={async () => setData(await markNotificationsRead())}>
                Mark all as read
              </PortalButton>
            )}
          </>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">You have no notifications yet.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function PortalShell({ children }: { children: ReactNode }) {
  const query = useAmbassadorQuery(getCreator);
  const { data: creator, setData: setCreator } = query;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background text-ink lg:pl-60">
      <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-6 overflow-y-auto border-r border-line bg-white p-4 lg:flex">
        <Logo />
        <div className="flex-1"><Navigation /></div>
        <DemoNote />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-white px-4 sm:px-6">
        <div className="flex items-center gap-1 lg:hidden">
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger aria-label="Open menu" className={cn("flex size-10 items-center justify-center rounded-lg hover:bg-surface-raised", focusRing)}>
              <Menu className="size-5" aria-hidden />
            </DialogTrigger>
            <DialogContent side="left" title="Menu">
              <div className="mb-5"><Logo /></div>
              <Navigation onNavigate={() => setMenuOpen(false)} />
              <div className="mt-6"><DemoNote /></div>
            </DialogContent>
          </Dialog>
          <Logo />
        </div>
        <div className="ml-auto flex items-center gap-1">
          <Notifications />
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Account menu" className={cn("flex h-11 items-center gap-2 rounded-lg px-1.5 hover:bg-surface-raised", focusRing)}>
              {creator ? <Avatar name={creator.name} src={creator.avatarUrl} /> : <Skeleton className="size-9 rounded-full" />}
              <span className="hidden text-sm font-semibold sm:block">{creator?.name}</span>
              <ChevronDown className="size-4 text-ink-muted" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings"><Settings className="size-4" aria-hidden /> Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/support"><LifeBuoy className="size-4" aria-hidden /> Support</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={signOut}><LogOut className="size-4" aria-hidden /> Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main id="content" tabIndex={-1} className="mx-auto max-w-[1240px] px-4 py-6 outline-none sm:px-6 sm:py-8">
        {query.error ? (
          <>
            <ErrorState message={query.error} onRetry={query.reload} />
            <div className="mt-4 text-center"><PortalButton variant="ghost" onClick={signOut}>Sign in again</PortalButton></div>
          </>
        ) : creator ? (
          <CreatorContext.Provider value={{ creator, setCreator }}>{children}</CreatorContext.Provider>
        ) : (
          <PageSkeleton />
        )}
      </main>
    </div>
  );
}
