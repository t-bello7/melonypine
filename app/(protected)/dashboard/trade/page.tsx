"use client";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { createClient } from "@/lib/supabase/client";

type PlanTier = "starter" | "growth" | "premium" | "vip" | "exclusive";

type Trader = {
  id: string;
  name: string;
  handle: string;
  market: string;
  roi: string;
  cumulativePnl: string;
  copiers: string;
  winRate: string;
  sparkline: string;
  tier: PlanTier;
  roiPercent: number;
  subscribersCount: number;
};

const sparkLines = {
  negative: [
    "M0 20 C 20 24 40 36 60 50 C 80 66 100 78 120 88 C 140 98 160 108 180 115",
    "M0 30 C 20 34 40 46 60 60 C 80 72 100 84 120 94 C 140 104 160 112 180 118",
    "M0 24 C 18 30 36 42 54 58 C 72 72 90 86 108 96 C 126 104 144 110 162 116 180 118",
    "M0 28 C 22 36 44 52 66 68 C 88 82 110 94 132 104 C 154 112 168 116 180 119",
  ],
  positive: [
    "M0 90 C 20 30 40 110 60 80 C 80 50 100 70 120 40 C 140 10 160 30 180 20",
    "M0 92 C 18 70 36 110 54 78 C 72 46 90 60 108 44 C 126 28 144 40 162 16 180 30",
    "M0 92 C 18 70 36 110 54 78 C 72 46 90 60 108 44 C 126 28 144 40 162 16 180 30",
    "M0 100 C 22 70 44 115 66 72 C 88 30 110 72 132 40 C 154 18 168 50 180 28",
  ],
};

const pickSparkline = (winRatio: number) => {
  const source = winRatio > 50 ? sparkLines.positive : sparkLines.negative;
  return source[Math.floor(Math.random() * source.length)];
};

const planTabs = [
  { label: "All traders", value: "all" },
  { label: "VIP traders", value: "vip" },
  { label: "Exclusive traders", value: "exclusive" },
  { label: "Starter traders", value: "starter" },
  { label: "Growth traders", value: "growth" },
  { label: "Premium traders", value: "premium" },
] as const;

type DepositedPlan = {
  id: string;
  name: string;
  amount: number;
  active: boolean;
  status: string;
  tier: PlanTier;
  duration: string;
};

const formatAmount = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const getTierFromPlan = (name: string): PlanTier => {
  const normalized = name.trim().toLowerCase();
  if (normalized.includes("exclusive")) return "exclusive";
  if (normalized.includes("vip")) return "vip";
  if (normalized.includes("premium")) return "premium";
  if (normalized.includes("growth")) return "growth";
  return "starter";
};

const metricCards = [
  { label: "Cumulative PnL", key: "cumulativePnl" as const },
  { label: "Copiers", key: "copiers" as const },
  { label: "Win Ratio", key: "winRate" as const },
];

const getInitials = (name: string) =>
  name
    .split(/[\s_]+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const TradePage = () => {
  const [activeTab, setActiveTab] = useState<(typeof planTabs)[number]["value"]>("all");
  const [selectedTrader, setSelectedTrader] = useState<Trader | null>(null);
  const [depositedPlans, setDepositedPlans] = useState<DepositedPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [planError, setPlanError] = useState("");
  const [traders, setTraders] = useState<Trader[]>([]);
  const [isLoadingTraders, setIsLoadingTraders] = useState(true);
  const [tradersError, setTradersError] = useState("");
  const [copyError, setCopyError] = useState("");
  const [copyingTraderId, setCopyingTraderId] = useState<string | null>(null);
  const router = useRouter()
  const topTrader = traders[0] ?? null;
  const allTraders = useMemo(() => traders, [traders]);
  const avatarColors = ["#0c0c0c", "#7f1d1d", "#991b1b", "#b91c1c"];
  const normalizeTier = (value: string) => value.trim().toLowerCase();

  const visibleTraders = useMemo(() => {
    if (activeTab === "all") return allTraders;
    const normalizedTab = normalizeTier(activeTab);
    return allTraders.filter(
      (trader) => normalizeTier(trader.tier) === normalizedTab,
    );
  }, [activeTab, allTraders]);
  const matchingPlans = useMemo(() => {
    if (!selectedTrader) return [];
    return depositedPlans.filter(
      (plan) => plan.tier === selectedTrader.tier && plan.active,
    );
  }, [depositedPlans, selectedTrader]);
  const hasPlanMatch = matchingPlans.length > 0;
  const hasDepositedPlans = depositedPlans.length > 0;

  const parseDurationDays = (duration: string) => {
    const match = duration.match(/(\d+)/);
    return match ? Number(match[1]) : 30;
  };

  const handleCopyTrader = async (trader: Trader) => {
    if (copyingTraderId) return;
    setCopyError("");
    setCopyingTraderId(trader.id);
    let didStartCopy = false;

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setCopyError("Unable to confirm your session. Please try again.");
      setCopyingTraderId(null);
      return;
    }

    const matchingPlan = depositedPlans.find(
      (plan) => plan.tier === trader.tier && plan.active,
    );

    if (!matchingPlan) {
      setCopyError("No active plan available for this tier.");
      setCopyingTraderId(null);
      return;
    }

    const durationDays = parseDurationDays(matchingPlan.duration);
    const startedAt = new Date();
    const endsAt = new Date(
      startedAt.getTime() + durationDays * 24 * 60 * 60 * 1000,
    );

    const { error: subscriptionError } = await supabase
    .from("copy_trader_subscriptions")
    .insert({
      user_id: user.id,
      copy_trader_id: trader.id,
      deposited_plan_id: matchingPlan.id,
      amount: matchingPlan.amount,
      started_at: startedAt.toISOString(),
      ends_at: endsAt.toISOString(),
      status: "active",
    });
    if (subscriptionError) {
      setCopyError("Unable to start copy trade. Please try again.");
      setCopyingTraderId(null);
      return;
    }
    didStartCopy = true;

    const { error: traderUpdateError } = await supabase
      .from("copy_traders")
      .update({ subscribers_count: trader.subscribersCount + 1 })
      .eq("id", trader.id);

    if (traderUpdateError) {
      setCopyError("Copy started, but subscriber count failed to update.");
    } else {
      setTraders((prev) =>
        prev.map((item) =>
          item.id === trader.id
            ? {
                ...item,
                subscribersCount: item.subscribersCount + 1,
                copiers: (item.subscribersCount + 1).toLocaleString("en-US"),
              }
            : item,
        ),
      );
    }

    const { error: planUpdateError } = await supabase
      .from("deposited_plans")
      .update({
        active: false,
        duration_started_at: startedAt.toISOString(),
        duration_ends_at: endsAt.toISOString(),
        profit_amount: 0,
      })
      .eq("id", matchingPlan.id);

    if (planUpdateError) {
      setCopyError("Copy started, but plan status failed to update.");
    } else {
      setDepositedPlans((prev) =>
        prev.map((plan) =>
          plan.id === matchingPlan.id
            ? { ...plan, active: false, status: "In use" }
            : plan,
        ),
      );
    }

    if (didStartCopy && selectedTrader?.id === trader.id) {
      setSelectedTrader(null);
    }
    setCopyingTraderId(null);
  };

  useEffect(() => {
    let isMounted = true;
    const loadTraders = async () => {
      setIsLoadingTraders(true);
      setTradersError("");
      const supabase = createClient();
      const { data, error } = await supabase
        .from("copy_traders")
        .select(
          "id, first_name, last_name, handle, tier, roi_percent, cumulative_pnl, win_ratio, subscribers_count",
        )
        .order("roi_percent", { ascending: false });

      if (!isMounted) return;

      if (error) {
        setTradersError("Unable to load copy traders.");
        setTraders([]);
        setIsLoadingTraders(false);
        return;
      }

      const normalized =
        data?.map((row, index) => {
          const name = [row.first_name, row.last_name]
            .filter(Boolean)
            .join(" ")
            .trim();
          const roiValue = Number(row.roi_percent ?? 0);
          const roi = roiValue.toFixed(2);
          const pnl = Number(row.cumulative_pnl ?? 0).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
          const winRatio = Number(row.win_ratio ?? 0);
          const subscribersCount = Number(row.subscribers_count ?? 0);
          const copiers = subscribersCount.toLocaleString("en-US");
          return {
            id: String(row.id),
            name: name || "Trader",
            handle: row.handle ?? "",
            market: "Perpetual Futures",
            roi: `+${roi}%`,
            cumulativePnl: `+${pnl}`,
            copiers,
            winRate: `${winRatio.toFixed(2)}%`,
            sparkline: pickSparkline(winRatio),
            tier: (row.tier ?? "starter") as PlanTier,
            roiPercent: roiValue,
            subscribersCount,
          };
        }) ?? [];

      setTraders(normalized);
      setIsLoadingTraders(false);
    };

    void loadTraders();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadDepositedPlans = async () => {
      setIsLoadingPlans(true);
      setPlanError("");
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (userError || !user) {
        setPlanError("Unable to load deposited plans.");
        setIsLoadingPlans(false);
        return;
      }

      const { data, error } = await supabase
        .from("deposited_plans")
        .select(
          "id, amount, active, name, duration, duration_started_at, user_plans (name)",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        setPlanError("Unable to load deposited plans.");
        setIsLoadingPlans(false);
        return;
      }

      const normalized =
        data?.map((plan) => {
          const relatedPlan = Array.isArray(plan.user_plans)
            ? plan.user_plans[0]
            : plan.user_plans;
          const name = relatedPlan?.name ?? plan.name ?? "Plan";
          const isInUse = Boolean(plan.duration_started_at);
          const status = plan.active
            ? "Active"
            : isInUse
              ? "In use"
              : "Pending approval";
          return {
            id: String(plan.id),
            name,
            amount: Number(plan.amount ?? 0),
            active: Boolean(plan.active),
            status,
            tier: getTierFromPlan(name),
            duration: plan.duration ?? "",
          };
        }) ?? [];
      setDepositedPlans(normalized);
      setIsLoadingPlans(false);
    };

    void loadDepositedPlans();

    return () => {
      isMounted = false;
    };
  }, []);
    return (
    <div className="space-y-10 text-[#0c0c0c]">
      <section className="relative overflow-hidden rounded-[36px] border border-black/5 bg-gradient-to-br from-[#0c0c0c] via-[#0f1b1a] to-[#0b2a2a] p-8 text-white shadow-[0_50px_120px_-80px_rgba(3,18,18,0.9)]">
        <div className="absolute -left-24 top-8 h-56 w-56 rounded-full bg-[#dfff3f]/15 blur-3xl" />
        <div className="absolute -right-10 bottom-0 h-72 w-72 rounded-full bg-[#1cd6c3]/20 blur-3xl" />
        <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/70">
              Trade · Copy strategies
            </p>
            <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Copy global elite traders
            </h1>
          </div>
          <div className="relative mx-auto w-full max-w-[320px]">
            <div className="absolute -right-6 top-6 h-32 w-32 rounded-full border border-white/10 bg-white/5 blur-2xl" />
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-6 text-white shadow-[0_35px_90px_-60px_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#dfff3f] text-lg font-semibold text-[#0c0c0c] shadow-[0_18px_40px_-26px_rgba(198,214,20,0.7)]">
                  B
                </div>
                <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">
                  Top trader
                </span>
              </div>
              <p className="mt-5 text-sm text-white/70">
                Portfolio momentum signals reaching new highs.
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-semibold">+182.9%</span>
                <span className="text-xs uppercase tracking-[0.3em] text-white/60">
                  30D ROI
                </span>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-white/60">
                <span>Copiers</span>
                <span className="text-sm font-semibold text-white">52,811</span>
              </div>
              <button
                onClick={() => topTrader && handleCopyTrader(topTrader)}
                disabled={copyingTraderId === topTrader?.id}
                className="mt-6 w-full rounded-full bg-[#dfff3f] px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-[0_18px_40px_-26px_rgba(198,214,20,0.7)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {copyingTraderId === topTrader?.id ? "Copying..." : "Copy trader"}
              </button>
            </div>
          </div>
        </div>
      </section>
        <section className="space-y-6">
        <div className="rounded-[28px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                Your plans
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                Deposited plans
              </h2>
            </div>
           <button onClick={() => router.push("/dashboard/trade")} className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-sm">
            Add plan
          </button>
          </div>
          {isLoadingPlans ? (
            <div className="mt-5 rounded-[24px] border border-dashed border-black/10 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              Loading deposited plans...
            </div>
          ) : planError ? (
            <div className="mt-5 rounded-[24px] border border-dashed border-black/10 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              {planError}
            </div>
          ) : hasDepositedPlans ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2 max-h-[30vh] overflow-y-auto">
              {depositedPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex items-center justify-between rounded-[24px] border border-black/5 bg-[#f7f8fa] px-5 py-4"
                >
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                      {plan.name}
                    </p>
                    <p className="mt-2 text-lg font-semibold">
                      {formatAmount(plan.amount)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold",
                      plan.status === "Active"
                        ? "bg-[#e8f8ec] text-emerald-600"
                        : plan.status === "In use"
                          ? "bg-[#e5f0ff] text-[#1e4ea8]"
                          : "bg-[#fff4de] text-[#d28a00]",
                    )}
                  >
                    {plan.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-[24px] border border-dashed border-black/10 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              You have not made any deposit plan yet.
            </div>
          )}
        </div>
      </section>
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Trader directory
            </p>
            <h2 className="mt-2 text-2xl font-semibold">Copy traders</h2>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 ">
          {planTabs.map((tab) => {
            const isActive = activeTab === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition",
                  isActive
                    ? "border-[#0c0c0c]/10 bg-white text-[#0c0c0c] shadow-sm"
                    : "border-black/5 bg-[#f7f8fa] text-[#4b4f5c] hover:text-[#0c0c0c]",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {copyError && (
          <div className="rounded-[20px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
            {copyError}
          </div>
        )}
         
        <div className="grid gap-6 lg:grid-cols-3 max-h-[45vh] overflow-y-scroll">
          {isLoadingTraders && (
            <div className="col-span-full rounded-[24px] border border-black/5 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              Loading traders...
            </div>
          )}
          {!isLoadingTraders && tradersError && (
            <div className="col-span-full rounded-[24px] border border-black/5 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              {tradersError}
            </div>
          )}
          {!isLoadingTraders &&
            !tradersError &&
            visibleTraders.map((trader, index) => (
              <article
                key={`${trader.name}-${trader.handle}`}
                className="group relative overflow-hidden rounded-[32px] border border-black/5 bg-gradient-to-br from-[#0c0c0c] via-[#0f1a1a] to-[#0b2a2a] p-6 text-white shadow-[0_35px_90px_-60px_rgba(0,0,0,0.85)]"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(223,255,63,0.18),transparent_55%)] opacity-0 transition duration-500 group-hover:opacity-100" />
                <div className="relative flex items-center gap-4">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{
                      backgroundColor:
                        avatarColors[index % avatarColors.length],
                    }}
                  >
                    {getInitials(trader.name)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{trader.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/60">
                      <span>{trader.market}</span>
                      <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/80">
                        {trader.tier}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopyTrader(trader)}
                    disabled={copyingTraderId === trader.id}
                    className="rounded-full bg-[#dfff3f] px-4 py-1 text-xs font-semibold text-[#0c0c0c] shadow-[0_16px_40px_-26px_rgba(198,214,20,0.7)] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {copyingTraderId === trader.id ? "Copying..." : "Copy"}
                  </button>
                </div>
                <div className="mt-6">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                    30D ROI
                  </p>
                  <p className="mt-2 text-2xl font-semibold">{trader.roi}</p>
                </div>
                <div className="relative mt-4 h-20">
                  <svg
                    viewBox="0 0 180 120"
                    className="h-full w-full"
                    aria-hidden="true"
                  >
                    <path
                      d={trader.sparkline}
                      fill="none"
                      stroke="rgba(248, 91, 91, 0.9)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d={`${trader.sparkline} L180 120 L0 120 Z`}
                      fill="rgba(248, 91, 91, 0.12)"
                    />
                  </svg>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-3 text-xs">
                  {metricCards.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3"
                    >
                      <dt className="text-[10px] uppercase tracking-[0.3em] text-white/50">
                        {metric.label}
                      </dt>
                      <dd className="mt-2 text-sm font-semibold text-white">
                        {trader[metric.key]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          {!isLoadingTraders &&
            !tradersError &&
            visibleTraders.length === 0 && (
              <div className="col-span-full rounded-[24px] border border-black/5 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
                No traders available for this tier.
              </div>
            )}
        </div>
      </section>
      {selectedTrader ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.6)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  Copy trader
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  {selectedTrader.name}
                </h2>
                <p className="mt-1 text-sm text-[#7d838d]">
                  {selectedTrader.market} · {selectedTrader.tier.toUpperCase()} plan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrader(null)}
                className="rounded-full border border-black/10 p-2 text-[#0c0c0c] transition hover:-translate-y-0.5 hover:bg-[#f7f8fa]"
                aria-label="Close copy trader modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-black/5 bg-[#f7f8fa] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  30D ROI
                </p>
                <p className="mt-2 text-lg font-semibold">
                  {selectedTrader.roi}
                </p>
              </div>
              <div className="rounded-2xl border border-black/5 bg-[#f7f8fa] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  Win ratio
                </p>
                <p className="mt-2 text-lg font-semibold">
                  {selectedTrader.winRate}
                </p>
              </div>
              <div className="rounded-2xl border border-black/5 bg-[#f7f8fa] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  Copiers
                </p>
                <p className="mt-2 text-lg font-semibold">
                  {selectedTrader.copiers}
                </p>
              </div>
              <div className="rounded-2xl border border-black/5 bg-[#f7f8fa] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  Your matching plans
                </p>
                <p className="mt-2 text-lg font-semibold">
                  {matchingPlans.length}
                </p>
              </div>
            </div>

            {hasPlanMatch ? (
              <div className="mt-5 rounded-[20px] border border-emerald-200 bg-[#e8f8ec] px-4 py-3 text-sm font-semibold text-emerald-700">
                You have a plan that matches this trader. You can proceed to copy.
              </div>
            ) : (
              <div className="mt-5 rounded-[20px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
                No matching plan found. Deposit for a {selectedTrader.tier.toUpperCase()} plan to copy this trader.
              </div>
            )}
            {copyError && (
              <div className="mt-4 rounded-[20px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
                {copyError}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setSelectedTrader(null)}
                className="flex-1 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-sm"
              >
                Cancel
              </button>
              {!hasPlanMatch ? (
                <button className="flex-1 rounded-full bg-[#0c0c0c] px-4 py-2 text-sm font-semibold text-white shadow-sm">
                  Deposit
                </button>
              ) : null}
              <button
                className={cn(
                  "flex-1 rounded-full px-4 py-2 text-sm font-semibold shadow-sm",
                  hasPlanMatch
                    ? "bg-[#0c0c0c] text-white"
                    : "cursor-not-allowed bg-[#e5e7eb] text-[#9aa0a6]",
                )}
                disabled={!hasPlanMatch || copyingTraderId === selectedTrader.id}
                onClick={() => handleCopyTrader(selectedTrader)}
              >
                {copyingTraderId === selectedTrader.id
                  ? "Starting..."
                  : "Start copying"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default TradePage;
