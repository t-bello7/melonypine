"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

type Transaction = {
  id: string;
  amount: number;
  asset: string;
  timestamp: string;
  status: "Completed" | "Pending" | "Failed";
  category: "Deposit" | "Withdrawal";
};

const formatAmount = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const formatStatus = (value?: string | null) => {
  const normalized = (value ?? "pending").toLowerCase();
  return `${normalized[0]?.toUpperCase() ?? ""}${normalized.slice(
    1,
  )}` as Transaction["status"];
};

const formatCategory = (value?: string | null) => {
  const normalized = (value ?? "deposit").toLowerCase();
  return `${normalized[0]?.toUpperCase() ?? ""}${normalized.slice(
    1,
  )}` as Transaction["category"];
};

const formatTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const tabs = ["Deposit", "Withdrawal"] as const;

const TransactionsPage = () => {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Deposit");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadTransactions = async () => {
      setIsLoading(true);
      setError("");
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (userError || !user) {
        setError("Unable to load transactions.");
        setIsLoading(false);
        return;
      }

      const { data, error: txError } = await supabase
        .from("transactions")
        .select("id, amount, payment_mode, created_at, status, type")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (!isMounted) return;

      if (txError) {
        setError("Unable to load transactions.");
        setIsLoading(false);
        return;
      }

      const normalized =
        data?.map((row) => ({
          id: String(row.id),
          amount: Number(row.amount ?? 0),
          asset: row.payment_mode ?? "—",
          timestamp: row.created_at ? formatTime(row.created_at) : "—",
          status: formatStatus(row.status),
          category: formatCategory(row.type),
        })) ?? [];
      setTransactions(normalized);
      setIsLoading(false);
    };

    void loadTransactions();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = useMemo(
    () => transactions.filter((tx) => tx.category === activeTab),
    [activeTab],
  );

  return (
    <div className="space-y-8 text-[#0c0c0c]">
      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Transactions
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              Review your account history
            </h1>
            <p className="mt-2 text-sm text-[#7d838d]">
              Monitor deposits and withdrawals in one organized view.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 rounded-[28px] border border-black/5 bg-[#f7f8fa] p-2 text-sm font-semibold">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 rounded-2xl px-4 py-3 transition",
                activeTab === tab
                  ? "bg-white text-[#0c0c0c] shadow-sm"
                  : "text-[#7d838d] hover:text-[#0c0c0c]",
              )}
            >
              {tab}s
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[28px] border border-black/5 bg-white/90 p-4">
          {isLoading ? (
            <div className="rounded-[24px] border border-dashed border-black/10 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              Loading transactions...
            </div>
          ) : error ? (
            <div className="rounded-[24px] border border-dashed border-black/10 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              {error}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-black/10 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
              {activeTab === "Deposit"
                ? "You have not made any deposit transactions yet."
                : "You have not made any withdrawal transactions yet."}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-black/5 bg-[#f7f8fa] px-5 py-4 shadow-inner shadow-black/5"
                >
                  <div>
                    <p className="text-2xl font-semibold">
                      {formatAmount(item.amount)}
                    </p>
                    <p className="text-sm text-[#7d838d]">{item.asset}</p>
                  </div>
                  <div className="text-right text-xs text-[#7d838d]">
                    <p>{item.timestamp}</p>
                    <span
                      className={cn(
                        "mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold",
                        item.status === "Completed"
                          ? "bg-[#e8f8ec] text-emerald-600"
                          : item.status === "Failed"
                            ? "bg-[#ffe5e5] text-rose-600"
                            : "bg-[#fff4de] text-[#d28a00]",
                      )}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionsPage;
