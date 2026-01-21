"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  ArrowUpRight,
  Bell,
  FileText,
  LayoutGrid,
  MoreVertical,
  Plus,
  Search,
  Settings,
  Sparkles,
  Send,
  Upload,
  Mic,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getUserProfile, type UserProfile } from "@/lib/supabase/user";
import Link from "next/link";
import KycBanner from "@/components/dashboard/KycBanner";
import { cn } from "@/lib/utils";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

// --- Components ---

const StatCard = ({
  label,
  value,
  subValue,
  trend,
  icon: Icon,
}: {
  label: string;
  value: string;
  subValue?: string;
  trend?: string;
  icon?: React.ElementType;
}) => (
  <div className="group relative overflow-hidden rounded-[24px] border border-white/5 bg-card p-5 transition-all hover:bg-card/80">
    <div className="flex items-start justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-sm font-medium text-white/60">
          {Icon && <Icon className="h-4 w-4" />}
          {label}
        </div>
        <div className="mt-2 text-3xl font-semibold text-white">{value}</div>
        {subValue && <div className="text-sm text-white/40">{subValue}</div>}
      </div>
      {trend && (
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          {trend}
        </span>
      )}
    </div>

    {/* Progress Bar Visual */}
    <div className="mt-6 flex items-end gap-1 h-8">
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className={cn(
            "flex-1 rounded-t-sm transition-all duration-500",
            i < 12 ? "bg-white/20" : "bg-white/5",
            i === 11 && "bg-primary"
          )}
          style={{ height: `${Math.random() * 80 + 20}%` }}
        />
      ))}
    </div>
  </div>
);

const InsightCard = ({
  title,
  subtitle,
  value,
  highlight,
  className
}: {
  title: string;
  subtitle: string;
  value: string;
  highlight: string;
  className?: string;
}) => (
  <div className={cn("relative overflow-hidden rounded-[32px] p-8", className)}>
    <div className="relative z-10 flex h-full flex-col justify-between">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 rounded-full bg-black/10 px-3 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-black" />
          <span className="text-xs font-semibold text-black">{title}</span>
        </div>
        <ArrowUpRight className="h-5 w-5 text-black" />
      </div>

      <div className="mt-8">
        <p className="text-2xl font-medium leading-normal text-black/80">
          {subtitle} <span className="font-bold text-black">{highlight}</span>
        </p>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-4xl font-bold text-black">{value}</span>
        </div>
      </div>
    </div>

    {/* Decorative Gradients */}
    <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
    <div className="absolute -left-10 -bottom-10 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
  </div>
)

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [walletSummary, setWalletSummary] = useState({
    totalProfit: 0,
    availableBalance: 0,
    lockedBalance: 0,
    referralProfit: 0,
  });

  const toNumber = (value: unknown) =>
    typeof value === "number" ? value : Number(value ?? 0);

  const loadUser = async (isMountedRef?: { current: boolean }) => {
    const supabase = createClient();
    const {
      data: { user: authUser },
      error: userError,
    } = await supabase.auth.getUser();

    if (isMountedRef && !isMountedRef.current) return;

    if (userError || !authUser) {
      setUser(null);
      setProfile(null);
      setWalletSummary({
        totalProfit: 0,
        availableBalance: 0,
        lockedBalance: 0,
        referralProfit: 0,
      });
      return;
    }

    setUser(authUser);
    const profileData = await getUserProfile(supabase);
    if (isMountedRef && !isMountedRef.current) return;
    setProfile(profileData);
  };

  const fetchWalletSummary = async (
    currentUser: User | null,
    isMountedRef?: { current: boolean },
  ) => {
    if (!currentUser) return;

    const supabase = createClient();
    const { data, error } = await supabase
      .from("wallets")
      .select(
        `total_profit, balance, locked_balance, referral_profit`
      )
      .eq("profile_id", currentUser.id)
      .single();

    if (isMountedRef && !isMountedRef.current) return;

    if (!error && data) {
      setWalletSummary({
        totalProfit: toNumber(data.total_profit),
        availableBalance: toNumber(data.balance),
        lockedBalance: toNumber(data.locked_balance),
        referralProfit: toNumber(data.referral_profit),
      });
    }
  };

  useEffect(() => {
    const isMountedRef = { current: true };
    void loadUser(isMountedRef);
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const isMountedRef = { current: true };
    if (user) void fetchWalletSummary(user, isMountedRef);
    return () => {
      isMountedRef.current = false;
    };
  }, [user]);

  // Visual Only Data
  const recentTransactions = [
    { id: "#0QW87499P", user: "Nazrul Islam Raihan", message: "Hey Minimin, can you check for discrepancies?", time: "12:42 PM", image: "/placeholder-user.jpg" }
  ]

  return (
    <div className="min-h-screen space-y-6">
      <KycBanner isAdmin={profile?.role === "admin"} />

      {/* Header Section */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-1 rounded-2xl bg-card p-1">
          {['Overview', 'Analytics', 'Companies', 'Documents'].map((tab, i) => (
            <button
              key={tab}
              className={cn(
                "rounded-xl px-5 py-2.5 text-sm font-semibold transition-all",
                i === 0 ? "bg-primary text-black" : "text-white/60 hover:text-white"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-1 items-center justify-end gap-3 md:max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search Client Name or ID"
              className="h-12 w-full rounded-2xl border border-white/5 bg-card pl-11 pr-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>
          <button className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/5 bg-card text-white/80 hover:bg-white/5">
            <Bell className="h-5 w-5" />
          </button>
          <button className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/5 bg-card text-white/80 hover:bg-white/5">
            <Settings className="h-5 w-5" />
          </button>
          <div className="h-12 w-12 overflow-hidden rounded-2xl border border-white/5">
            {/* User Avatar Placeholder */}
            <div className="h-full w-full bg-gradient-to-br from-primary to-primary/50" />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-[2.5fr_1fr]">
        <div className="space-y-6">
          {/* Header Text */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/40">Data Based on All Clients</p>
              <h1 className="mt-1 text-3xl font-semibold text-white">Dashboard Overview</h1>
            </div>
          </div>

          {/* Insight Cards Carousel Area - Using CSS Grid for overlap effect if needed, but keeping simple for now */}
          <div className="grid gap-6 md:grid-cols-2">
            <InsightCard
              title="Account Insight"
              subtitle="Last month, trading performance boosted your profit by"
              highlight="+48.3%"
              value={formatCurrency(walletSummary.totalProfit)}
              className="bg-gradient-to-br from-[#e8fcc2] to-[#bbf73c] md:col-span-2 lg:col-span-1 min-h-[280px]"
            />
            {/* Additional Cards meant to look like a stack ideally, but simple grid for V1*/}
            <div className="hidden rounded-[32px] border border-white/5 bg-card p-8 md:block blur-[1px] opacity-60 scale-95 origin-left">
              <div className="flex items-start justify-between">
                <div className="h-8 w-32 rounded-full bg-white/10" />
                <div className="h-8 w-8 rounded-full bg-white/10" />
              </div>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Available Balance"
              value={formatCurrency(walletSummary.availableBalance)}
              subValue="Auto-Processed"
              trend="97.22%"
            />
            <StatCard
              label="Locked Balance"
              value={formatCurrency(walletSummary.lockedBalance)}
              subValue="Pending Check"
              icon={FileText}
              trend="+12%"
            />
            <StatCard
              label="Referral Profit"
              value={formatCurrency(walletSummary.referralProfit)}
              subValue="Total Earned"
              icon={Sparkles}
              trend="+5%"
            />
          </div>

          {/* Large Charts Row */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[32px] border border-white/5 bg-card p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4 text-white/40" />
                  <span className="text-sm font-semibold text-white">Market Utilization</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/40" />
              </div>

              <div className="mt-6 flex items-end justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">58,2%</div>
                  <div className="text-xs text-white/40">Average Account Stats</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">88%</div>
                  <div className="text-xs text-white/40">Syncs</div>
                </div>
              </div>

              {/* Fake Chart */}
              <div className="mt-8 flex h-24 items-end gap-1">
                {[...Array(40)].map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-white/10 rounded-t-[2px]"
                    style={{ height: `${Math.sin(i / 5) * 40 + 50}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-[32px] border border-white/5 bg-card p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-white/40" />
                  <span className="text-sm font-semibold text-white">Timely Closures</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/40" />
              </div>
              <div className="mt-6 flex items-end justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">88,5%</div>
                  <div className="text-xs text-white/40">Average Account Stats</div>
                </div>
              </div>
              <div className="mt-8 flex h-24 items-end gap-1">
                {[...Array(40)].map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-white/10 rounded-t-[2px]"
                    style={{ height: `${Math.cos(i / 5) * 40 + 50}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - AI Assistant */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col justify-between rounded-[32px] border border-white/5 bg-card p-6 min-h-[600px]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold text-white">Ai Assistant</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/40" />
              </div>

              <div className="mt-8 space-y-6">
                {recentTransactions.map((msg, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-white/10">
                      {/* Avatar */}
                      <div className="h-full w-full bg-gradient-to-tr from-blue-400 to-purple-400" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{msg.user}</span>
                        <span className="text-xs text-white/40">{msg.time}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-white/70">{msg.message}</p>

                      {msg.id && (
                        <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 px-3 py-1.5">
                          <div className="h-5 w-5 rounded bg-gradient-to-r from-orange-400 to-yellow-400" />
                          <span className="text-xs font-medium text-white/60">ID : {msg.id}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* System Response */}
                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">CRYPTOGRAM</span>
                    <span className="text-xs text-white/40">12:42 PM</span>
                  </div>
                  <p className="text-sm text-white/80">Main Deviations by Month:</p>
                  <div className="mt-4 space-y-3">
                    {[
                      { label: "Jan", val: "$50.2 K" },
                      { label: "Feb", val: "$47.9 K" },
                      { label: "Mar", val: "$26.7 K", active: true }
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className={cn("h-1.5 w-1.5 rounded-full", item.active ? "bg-primary" : "bg-white/40")} />
                          <span className="text-white/60">{item.label} :</span>
                        </div>
                        <span className="font-semibold text-white">{item.val}</span>
                      </div>
                    ))}
                  </div>
                  {/* Progress bar */}
                  <div className="mt-4 flex h-6 w-full overflow-hidden rounded-lg bg-white/5">
                    <div className="w-1/6 bg-primary" />
                    <div className="flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                  </div>
                </div>
              </div>
            </div>

            {/* Input Area */}
            <div className="mt-auto space-y-3">
              <div className="flex gap-2">
                {['File', 'Image', 'Audio Chat'].map((action) => (
                  <button key={action} className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs font-medium text-white/60 hover:bg-white/10 hover:text-white transition-colors">
                    {action === 'File' && <FileText className="h-3 w-3" />}
                    {action === 'Image' && <ImageIcon className="h-3 w-3" />}
                    {action === 'Audio Chat' && <Mic className="h-3 w-3" />}
                    {action}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter your AI Assistant Request"
                  className="flex-1 rounded-xl border border-white/5 bg-white/5 px-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
                <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white/60 hover:bg-white/20">
                  <Plus className="h-5 w-5" />
                </button>
                <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-black hover:opacity-90">
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
