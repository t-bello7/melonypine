"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ElementType } from "react";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpToLine,
  Clock3,
  Coins,
  LineChart,
  Users,
  LifeBuoy,
  LogOut,
  ChevronLeft,
  ChevronRight,
  UserCircle2,
  Moon,
  Sun,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/brand/Logo";

type NavItem = {
  label: string;
  href: string;
  icon: ElementType;
};

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Finance Management",
    items: [
      { label: "Deposit", href: "/dashboard/deposit", icon: ArrowDownToLine },
      { label: "Withdraw", href: "/dashboard/withdraw", icon: ArrowUpToLine },
      { label: "Transactions", href: "/dashboard/transactions", icon: Clock3 },
    ],
  },
  {
    title: "Trading & Investments",
    items: [
      { label: "Trade", href: "/dashboard/trade", icon: Coins },
      { label: "My Trades", href: "/dashboard/my-trade", icon: LineChart },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Referrals", href: "/dashboard/referrals", icon: Users },
      { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
    ],
  },
];

type SidebarProfile = {
  firstName: string;
  lastName: string;
  fullName: string;
  initials: string;
  role: string;
  profilePicture: string;
  kycStatus: boolean;
  kycDocument: string;
};

type SideBarProps = {
  profile: SidebarProfile;
  onProfileClick: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

const SideBar = ({
  profile,
  onProfileClick,
  mobileOpen = false,
  onMobileClose,
}: SideBarProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isThemeMounted, setIsThemeMounted] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    setIsThemeMounted(true);
  }, []);

  const isDarkMode = (resolvedTheme ?? theme) === "dark";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
    setIsLoggingOut(false);
  };

  return (
    <aside
      className={cn(
        "z-30 flex min-h-[calc(100vh-32px)] max-h-[calc(100vh-32px)] flex-col rounded-[32px] border border-black/5 bg-white/95 p-5 text-[#0c0c0c] shadow-[0_35px_90px_-60px_rgba(0,0,0,0.8)] ring-1 ring-black/5 backdrop-blur transition-[width,transform] duration-300",
        "fixed inset-y-4 left-4 flex-shrink-0 lg:sticky lg:top-4",
        mobileOpen ? "translate-x-0" : "-translate-x-[110%] lg:translate-x-0",
        isOpen ? "w-[260px]" : "w-[92px]",
      )}
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <LogoMark className="h-11 w-11" width={44} height={44} />
          {isOpen && (
            <div className="transition-opacity duration-200">
              <p className="text-lg font-semibold leading-tight">
                Capital Catalyst
              </p>
              <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                Control deck
              </p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
          className="hidden h-10 w-10 items-center justify-center rounded-2xl border border-black/10 bg-white text-[#0c0c0c] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f4f5f7] lg:inline-flex"
        >
          {isOpen ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onMobileClose}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-black/10 bg-white text-[#0c0c0c] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f4f5f7] lg:hidden"
          aria-label="Close navigation"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      <div
        className={cn(
          "mb-6 flex items-center gap-3 rounded-[24px] border border-black/5 bg-[#f7f8fa] px-3 py-3 shadow-inner shadow-black/5",
          !isOpen && "justify-center px-2",
        )}
      >
        <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#dfff3f] via-[#c5f63b] to-[#0c0c0c] text-sm font-semibold text-[#0c0c0c]">
          {profile.profilePicture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.profilePicture}
              alt={profile.firstName}
              className="h-full w-full object-cover"
            />
          ) : (
            profile.initials
          )}
        </div>
        {isOpen && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0c0c0c]">
              {profile.fullName}
            </p>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              {profile.role}
            </p>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onProfileClick}
        className={cn(
          "mb-6 flex items-center gap-3 rounded-2xl border border-black/10 bg-white px-3 py-2.5 text-sm font-semibold text-[#0c0c0c] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f4f5f7]",
          !isOpen && "justify-center px-0",
        )}
      >
        <UserCircle2 className="h-4 w-4 shrink-0" />
        {isOpen && <span className="truncate">Profile</span>}
      </button>

      <nav
        className={cn(
          "flex-1 space-y-7 overflow-y-auto pr-1 text-sm",
          !isOpen && "text-center sm:text-left",
        )}
        aria-label="Primary"
      >
      <Link
        key={"/dashboard"}
        href={"/dashboard"}
        onClick={onMobileClose}
        className={cn(
            "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all",
            "text-[#4b4f5c] hover:bg-[#f2f3f7] hover:text-[#0c0c0c]",
            pathname === "/dashboard" &&
            "bg-[#e8f8ec] text-[#0c0c0c] ring-1 ring-[#b5ebc7]",
            !isOpen && "justify-center gap-0 px-0",
        )}
        >
        <LayoutDashboard className="h-4 w-4 shrink-0" />
        {isOpen && <span className="truncate">Dashboard</span>}
      </Link>
      {profile.role === "admin" && (
        <Link
          key={"/dashboard/approval"}
          href={"/dashboard/approval"}
          onClick={onMobileClose}
          className={cn(
            "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all",
            "text-[#4b4f5c] hover:bg-[#f2f3f7] hover:text-[#0c0c0c]",
            pathname === "/dashboard/approval" &&
              "bg-[#e8f8ec] text-[#0c0c0c] ring-1 ring-[#b5ebc7]",
            !isOpen && "justify-center gap-0 px-0",
          )}
        >
          <ShieldCheck className="h-4 w-4 shrink-0" />
          {isOpen && <span className="truncate">Approvals</span>}
        </Link>
      )}
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="space-y-3">
            {isOpen && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8c92a3]">
                {section.title}
              </p>
            )}
          
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onMobileClose}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all",
                      "text-[#4b4f5c] hover:bg-[#f2f3f7] hover:text-[#0c0c0c]",
                      isActive &&
                        "bg-[#e8f8ec] text-[#0c0c0c] ring-1 ring-[#b5ebc7]",
                      !isOpen && "justify-center gap-0 px-0",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {isOpen && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {isThemeMounted && (
        <div className="pt-6">
          <div className="rounded-3xl border border-black/5 bg-[#f7f8fa] p-4">
            <div
              className={cn(
                "flex items-center justify-between gap-3",
                !isOpen && "justify-center",
              )}
            >
              {isOpen ? (
                <div>
                  <p className="text-sm font-semibold text-[#0c0c0c]">
                    {isDarkMode ? "Dark mode" : "Light mode"}
                  </p>
                  <p className="text-xs text-[#7d838d]">
                    Tap to switch themes
                  </p>
                </div>
              ) : (
                <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#7d838d]">
                  Mode
                </span>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={isDarkMode}
                onClick={() => setTheme(isDarkMode ? "light" : "dark")}
                className={cn(
                  "relative inline-flex h-6 w-11 items-center rounded-full border border-black/10 bg-white shadow-inner transition",
                  isDarkMode && "bg-[#0c0c0c]",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#0c0c0c] shadow transition-transform",
                    isDarkMode ? "translate-x-5" : "translate-x-1",
                  )}
                >
                  {isDarkMode ? (
                    <Moon className="h-3 w-3" />
                  ) : (
                    <Sun className="h-3 w-3" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="pt-6">
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className={cn(
            "flex w-full items-center gap-3 rounded-2xl border border-black/10 bg-white px-3 py-2.5 text-sm font-semibold text-[#0c0c0c] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f4f5f7] disabled:cursor-not-allowed disabled:opacity-70",
            !isOpen && "justify-center px-0",
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {isOpen && (
            <span className="truncate">
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};

export default SideBar;
