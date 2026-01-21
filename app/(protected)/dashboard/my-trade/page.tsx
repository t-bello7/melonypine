"use client";

import { useEffect, useState } from "react";
import { useRouter } from "nextjs-toploader/app";
import { createClient } from "@/lib/supabase/client";

type CopiedTrade = {
  id: string;
  trader: string;
  handle: string;
  market: string;
  status: "Active" | "Trailing" | "Paused";
  allocation: string;
  entry: string;
  current: string;
  pnl: string;
  roi: string;
  duration: string;
  progress: number;
  riskLevel: "Low" | "Medium" | "High";
  avatarColor: string;
  tier: string
};

type SummaryStat = {
  label: string;
  value: string;
  helper: string;
};

type PositionHistory = {
  id: string;
  trader: string;
  market: string;
  side: "Long" | "Short";
  size: string;
  entry: string;
  exit: string;
  pnl: string;
  closedAt: string;
  status: "Closed" | "Partially Closed";
};

type TradeResponse = {
  summary: SummaryStat[];
  active: CopiedTrade[];
  history: PositionHistory[];
};

type CopyTraderRow = {
  id: string | number;
  first_name: string | null;
  last_name: string | null;
  handle: string | null;
  tier: string | null;
  roi_percent: number | null;
  profit_amount: number | null;
};

type CopyTradeSubscriptionRow = {
  id: string | number;
  status: string | null;
  amount: number | null;
  started_at: string | null;
  ends_at: string | null;
  copy_trader: CopyTraderRow | CopyTraderRow[] | null;
};

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const formatTierLabel = (tier: string) => {
  const normalized = tier.trim().toLowerCase();
  if (normalized.includes("growth")) return "pro";
  return tier;
};

const MyTrade = () => {
  const [data, setData] = useState<TradeResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const router = useRouter();
  useEffect(() => {
    let isMounted = true;

    const loadTrades = async () => {
      setLoadError("");
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (userError || !user) {
        setLoadError("Unable to confirm your session.");
        setData({
          summary: [
            {
              label: "Active copy trades",
              value: "0 trades",
              helper: "Across 0 open copy traders",
            },
            {
              label: "Total Invested",
              value: "$0",
              helper: "Auto-rebalanced daily",
            },
            {
              label: "Unrealized Profit",
              value: "$0",
              helper: "Last 24h $0",
            },
            {
              label: "Win rate",
              value: "0%",
              helper: "30D performance",
            },
          ],
          active: [],
          history: [],
        });
        return;
      }

      const { data: subscriptions, error } = await supabase
        .from("copy_trader_subscriptions")
        .select(
          "id, status, amount, started_at, ends_at, copy_trader:copy_trader_id (id, first_name, last_name, handle, tier, roi_percent)",)
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("started_at", { ascending: false });
      if (!isMounted) return;

      if (error) {
        setLoadError("Unable to load active copy trades.");
        setData({
          summary: [
            {
              label: "Active copy trades",
              value: "0 trades",
              helper: "Across 0 open copy traders",
            },
            {
              label: "Total Invested",
              value: "$0",
              helper: "Auto-rebalanced daily",
            },
            {
              label: "Unrealized Profit",
              value: "$0",
              helper: "Last 24h $0",
            },
            {
              label: "Win rate",
              value: "0%",
              helper: "30D performance",
            },
          ],
          active: [],
          history: [],
        });
        return;
      }

      const formatAmount = (value: number) =>
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }).format(value);

      const getDuration = (endsAt?: string | null) => {
        if (!endsAt) return "—";
        const end = new Date(endsAt);
        const now = new Date();
        const diffMs = Math.max(end.getTime() - now.getTime(), 0);
        const totalHours = Math.ceil(diffMs / (1000 * 60 * 60));
        const days = Math.floor(totalHours / 24);
        const hours = totalHours % 24;
        if (days <= 0) return `${hours}h`;
        return `${days}d ${hours}h`;
      };

      const getRemainingProgress = (
        startedAt?: string | null,
        endsAt?: string | null,
      ) => {
        if (!startedAt || !endsAt) return 0;
        const start = new Date(startedAt).getTime();
        const end = new Date(endsAt).getTime();
        const now = Date.now();
        const total = Math.max(end - start, 0);
        if (total === 0) return 0;
        const remaining = Math.max(end - now, 0);
        return Math.min(Math.max((remaining / total) * 100, 0), 100);
      };

      const mapRiskLevel = (tier?: string | null): CopiedTrade["riskLevel"] => {
        const normalized = tier?.toLowerCase() ?? "";
        if (normalized.includes("exclusive")) return "High";
        if (normalized.includes("vip")) return "High";
        if (normalized.includes("premium")) return "Medium";
        if (normalized.includes("growth")) return "Medium";
        return "Low";
      };

      const mapStatus = (value?: string | null): CopiedTrade["status"] => {
        const normalized = value?.toLowerCase() ?? "";
        if (normalized.includes("trail")) return "Trailing";
        if (normalized.includes("pause")) return "Paused";
        return "Active";
      };

      const active = ((subscriptions ?? []) as CopyTradeSubscriptionRow[]).map((row) => {
        const copyTrader = Array.isArray(row.copy_trader)
          ? row.copy_trader[0] ?? null
          : row.copy_trader;
        const traderName = [copyTrader?.first_name, copyTrader?.last_name]
          .filter(Boolean)
          .join(" ")
          .trim();

        const amountValue = Number(row.amount ?? 0);
        const profitValue = Number(copyTrader?.profit_amount ?? 0);
        const roiValue = Number(copyTrader?.roi_percent ?? 0);
        const tier = copyTrader?.tier ?? "";
        const progress = getRemainingProgress(row.started_at, row.ends_at);
        return {
          id: String(row.id),
          trader: traderName || "Trader",
          handle: copyTrader?.handle ?? "",
          market: "Perpetual Futures",
          status: mapStatus(row.status),
          allocation: formatAmount(amountValue),
          entry: "—",
          current: "—",
          pnl: formatAmount(profitValue),
          roi: `${roiValue.toFixed(2)}%`,
          tier: tier,
          duration: getDuration(row.ends_at),
          progress,
          riskLevel: mapRiskLevel(copyTrader?.tier),
          avatarColor: "#0c0c0c",
        };
      });

      const totalInvested = ((subscriptions ?? []) as CopyTradeSubscriptionRow[]).reduce((sum, row) => {
        const amountValue = Number(row.amount ?? 0);
        return sum + (Number.isNaN(amountValue) ? 0 : amountValue);
      }, 0);

      const summary: SummaryStat[] = [
        {
          label: "Active copy trades",
          value: `${active.length} ${active.length === 1 ? "trade" : "trades"}`,
          helper: `Across ${active.length} open copy traders`,
        },
        {
          label: "Total Invested",
          value: formatAmount(totalInvested),
          helper: "Auto-rebalanced daily",
        },
        {
          label: "Unrealized Profit",
          value: "$0",
          helper: "Last 24h $0",
        },
        {
          label: "Win rate",
          value: "0%",
          helper: "30D performance",
        },
      ];

      setData({ summary, active, history: [] });
    };

    void loadTrades();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!data) {
    return (
      <div className="space-y-8 text-[#0c0c0c]">
        <div className="rounded-[32px] border border-black/5 bg-[#0c0c0c] p-6 text-white shadow-[0_35px_90px_-70px_rgba(0,0,0,0.9)]">
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">
            My trades
          </p>
          <p className="mt-4 text-lg font-semibold">Loading live data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-[#0c0c0c]">
      <section className="rounded-[32px] border border-black/5 bg-gradient-to-br from-[#0c0c0c] via-[#0f1a1a] to-[#0b2a2a] p-6 text-white shadow-[0_35px_90px_-60px_rgba(0,0,0,0.85)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              My trades
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              Track the trades you are copying
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => router.push("/dashboard/deposit")} className="rounded-full bg-[#dfff3f] px-5 py-2 text-sm font-semibold text-[#0c0c0c] shadow-[0_20px_60px_-35px_rgba(198,214,20,0.6)] transition hover:-translate-y-0.5">
              Add funds
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.summary.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[24px] border border-white/10 bg-white/5 px-5 py-4"
            >
              <p className="text-xs uppercase tracking-[0.3em] text-white/50">
                {stat.label}
              </p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-white/60">{stat.helper}</p>
            </div>
          ))}
        </div>
      </section>

  
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-[#0c0c0c]">
            Active copy positions
          </h2>
          <button onClick={() => router.push("/dashboard/trade")} className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-sm">
            Add Trade
          </button>
        </div>

        {loadError ? (
          <div className="rounded-[24px] border border-black/10 bg-white px-5 py-4 text-sm text-[#0c0c0c]">
            {loadError}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-3 max-h-[40vh] overflow-y-scroll">
          {data.active.map((trade) => (
            <article
              key={trade.id}
              className="flex h-full flex-col justify-between rounded-[32px] border border-black/5 bg-gradient-to-br from-[#0c0c0c] via-[#0f1717] to-[#0b2525] p-6 text-white shadow-[0_35px_90px_-60px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center gap-4">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: trade.avatarColor }}
                >
                  {getInitials(trade.trader)}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{trade.trader}</h3>
                  <p className="text-xs text-white/60">{trade.handle}</p>
                </div>
                <span
                  className={
                    trade.status === "Active"
                      ? "rounded-full bg-[#dfff3f] px-3 py-1 text-xs font-semibold text-[#0c0c0c]"
                      : trade.status === "Trailing"
                        ? "rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white"
                        : "rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/70"
                  }
                >
                  {trade.status}
                </span>
              </div>

              <div className="mt-6">
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                  {trade.market}
                </p>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs text-white/60">ROI</p>
                    <p className="text-2xl font-semibold">{trade.roi}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/60">PnL</p>
                    <p className="text-lg font-semibold">{trade.pnl}</p>
                  </div>
                </div>
                <div className="mt-4 h-2 rounded-full bg-white/10">
                  <div
                    className="h-2 rounded-full bg-[#dfff3f]"
                    style={{ width: `${trade.progress}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-xs text-white/60">
                  <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/80">
                    {formatTierLabel(trade.tier)}
                  </span>
                  <span>Open {trade.duration}</span>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <dt className="text-[10px] uppercase tracking-[0.3em] text-white/50">
                    Allocation
                  </dt>
                  <dd className="mt-2 text-sm font-semibold text-white">
                    {trade.allocation}
                  </dd>
                </div>
                {/* <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <dt className="text-[10px] uppercase tracking-[0.3em] text-white/50">
                    Current
                  </dt>
                  <dd className="mt-2 text-sm font-semibold text-white">
                    {trade.current}
                  </dd>
                </div> */}
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <dt className="text-[10px] uppercase tracking-[0.3em] text-white/50">
                    Risk level
                  </dt>
                  <dd className="mt-2 text-sm font-semibold text-white">
                    {trade.riskLevel}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[32px] border border-black/5 bg-gradient-to-br from-[#0c0c0c] via-[#0f1717] to-[#0b2525] p-6 text-white shadow-[0_35px_90px_-60px_rgba(0,0,0,0.85)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Position history
            </p>
            <h2 className="mt-2 text-2xl font-semibold">Recently closed</h2>
          </div>
          <button className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10">
            Export history
          </button>
        </div>

        <div className="mt-6 overflow-hidden rounded-[24px] border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-[11px] uppercase tracking-[0.28em] text-white/50">
              <tr>
                <th className="px-4 py-3 font-semibold">Trader</th>
                <th className="px-4 py-3 font-semibold">Market</th>
                <th className="px-4 py-3 font-semibold">Side</th>
                <th className="px-4 py-3 font-semibold">Size</th>
                <th className="px-4 py-3 font-semibold">Entry</th>
                <th className="px-4 py-3 font-semibold">Exit</th>
                <th className="px-4 py-3 font-semibold">PnL</th>
                <th className="px-4 py-3 font-semibold">Closed</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {data.history.map((row) => (
                <tr key={row.id} className="bg-white/2">
                  <td className="px-4 py-3 font-medium text-white">
                    {row.trader}
                  </td>
                  <td className="px-4 py-3 text-white/70">{row.market}</td>
                  <td className="px-4 py-3 text-white/70">{row.side}</td>
                  <td className="px-4 py-3 text-white/70">{row.size}</td>
                  <td className="px-4 py-3 text-white/70">{row.entry}</td>
                  <td className="px-4 py-3 text-white/70">{row.exit}</td>
                  <td className="px-4 py-3 text-white">
                    {row.pnl}
                  </td>
                  <td className="px-4 py-3 text-white/70">
                    {row.closedAt}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        row.status === "Closed"
                          ? "rounded-full bg-[#dfff3f] px-3 py-1 text-xs font-semibold text-[#0c0c0c]"
                          : "rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white"
                      }
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default MyTrade;
