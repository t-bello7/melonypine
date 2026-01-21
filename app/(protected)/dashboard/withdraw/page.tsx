"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ChevronDown,
  Shield,
  Clock3,
  Wallet,
  ArrowRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

type MethodOption = {
  id: string;
  label: string;
  desc: string;
};

type RecentActivityItem = {
  amount: number | string;
  method: string;
  time: string;
  status: string;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

const highlights = [
  { title: "Secure processing", icon: Shield, copy: "Enterprise-grade protection keeps every withdrawal encrypted and protected." },
  { title: "Fast withdrawals", icon: Clock3, copy: "Priority routing ensures your funds land fast, regardless of network load." },
];

const WithdrawPage = () => {
  const [methods, setMethods] = useState<MethodOption[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<MethodOption | null>(
    null,
  );
  const [isLoadingMethods, setIsLoadingMethods] = useState(true);
  const [methodsError, setMethodsError] = useState("");
  const [walletBalance, setWalletBalance] = useState({
    balance: 0,
    lockedBalance: 0,
  });
  const [isLoadingBalance, setIsLoadingBalance] = useState(true);
  const [balanceError, setBalanceError] = useState("");
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>(
    [],
  );
  const [isLoadingActivity, setIsLoadingActivity] = useState(true);
  const [activityError, setActivityError] = useState("");
  const [withdrawError, setWithdrawError] = useState("");
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false);
  const [open, setOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    accountName: "",
    bankName: "",
    accountNumber: "",
    routingNumber: "",
  });
  const [cryptoAddress, setCryptoAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const toNumber = (value: unknown) =>
    typeof value === "number" ? value : Number(value ?? 0);
  const withdrawableBalance = useMemo(
    () => Math.max(0, walletBalance.balance - walletBalance.lockedBalance),
    [walletBalance.balance, walletBalance.lockedBalance],
  );
  const parsedWithdrawAmount = useMemo(
    () => (withdrawAmount === "" ? NaN : Number(withdrawAmount)),
    [withdrawAmount],
  );
  const withdrawAmountError = useMemo(() => {
    if (withdrawAmount === "") return "";
    if (!Number.isFinite(parsedWithdrawAmount) || parsedWithdrawAmount <= 0) {
      return "Enter a valid amount.";
    }
    if (parsedWithdrawAmount > withdrawableBalance) {
      return "Amount exceeds your withdrawable balance.";
    }
    return "";
  }, [withdrawAmount, parsedWithdrawAmount, withdrawableBalance]);
  const isBankTransfer = useMemo(
    () => selectedMethod?.label === "Bank transfer",
    [selectedMethod?.label],
  );
  const withdrawableBalanceText = isLoadingBalance
    ? "Loading..."
    : formatCurrency(withdrawableBalance);
  const availableBalanceText = isLoadingBalance
    ? "Loading..."
    : formatCurrency(walletBalance.balance);
  const formatStatus = (status?: string | null) => {
    const normalized = (status ?? "pending").toLowerCase();
    return `${normalized[0]?.toUpperCase() ?? ""}${normalized.slice(1)}`;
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

  useEffect(() => {
    let isMounted = true;

    const loadWalletBalance = async () => {
      setIsLoadingBalance(true);
      setBalanceError("");
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (userError || !user) {
        setBalanceError("Unable to load balance.");
        setWalletBalance({ balance: 0, lockedBalance: 0 });
        setIsLoadingBalance(false);
        return;
      }

      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("balance, locked_balance")
        .eq("profile_id", user.id)
        .single();

      if (!isMounted) return;

      if (walletError || !wallet) {
        setBalanceError("Unable to load balance.");
        setWalletBalance({ balance: 0, lockedBalance: 0 });
        setIsLoadingBalance(false);
        return;
      }

      setWalletBalance({
        balance: toNumber(wallet.balance),
        lockedBalance: toNumber(wallet.locked_balance),
      });
      setIsLoadingBalance(false);
    };

    void loadWalletBalance();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadRecentActivity = async () => {
      setIsLoadingActivity(true);
      setActivityError("");
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (userError || !user) {
        setActivityError("Unable to load recent activity.");
        setIsLoadingActivity(false);
        return;
      }

      const { data, error } = await supabase
        .from("transactions")
        .select("payment_mode, created_at, status, amount, type")
        .eq("user_id", user.id)
        .in("type", ["withdraw", "withdrawal"])
        .order("created_at", { ascending: false })
        .limit(3);

      if (!isMounted) return;

      if (error) {
        setActivityError("Unable to load recent activity.");
        setIsLoadingActivity(false);
        return;
      }

      const normalized =
        data?.map((row) => ({
          amount: row.amount,
          method: row.payment_mode ?? "Unknown",
          time: row.created_at ? formatTime(row.created_at) : "—",
          status: formatStatus(row.status),
        })) ?? [];

      setRecentActivity(normalized);
      setIsLoadingActivity(false);
    };

    void loadRecentActivity();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleWithdrawDone = async () => {
    setWithdrawError("");

    if (!selectedMethod) {
      setWithdrawError("Select a withdrawal method.");
      return;
    }

    if (withdrawAmountError) {
      setWithdrawError(withdrawAmountError);
      return;
    }

    if (isBankTransfer) {
      if (
        !bankDetails.accountName.trim() ||
        !bankDetails.bankName.trim() ||
        !bankDetails.accountNumber.trim() ||
        !bankDetails.routingNumber.trim()
      ) {
        setWithdrawError("Enter your bank account details.");
        return;
      }
    } else if (!cryptoAddress.trim()) {
      setWithdrawError("Enter your wallet address.");
      return;
    }

    setIsSubmittingWithdrawal(true);
    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setWithdrawError("Unable to confirm your session. Please try again.");
      setIsSubmittingWithdrawal(false);
      return;
    }

    const { error } = await supabase.from("transactions").insert({
      user_id: user.id,
      profile_id: user.id,
      type: "withdrawal",
      amount: parsedWithdrawAmount,
      payment_mode: selectedMethod.label,
      status: "pending",
    });

    if (error) {
      setWithdrawError("Unable to submit the withdrawal request.");
      setIsSubmittingWithdrawal(false);
      return;
    }

    setIsSubmittingWithdrawal(false);
    setIsModalOpen(false);
    setWithdrawAmount("");
    setCryptoAddress("");
    setBankDetails({
      accountName: "",
      bankName: "",
      accountNumber: "",
      routingNumber: "",
    });
  };

  useEffect(() => {
    let isMounted = true;

    const loadMethodsForProfile = async () => {
      setIsLoadingMethods(true);
      setMethodsError("");
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (userError || !user) {
        setMethodsError("Unable to load withdrawal methods.");
        setMethods([]);
        setIsLoadingMethods(false);
        return;
      }

      const { data: profileMethods, error: profileMethodsError } =
        await supabase
          .from("profiles_methods")
          .select("method_id")
          .eq("profile_id", user.id);

      if (!isMounted) return;

      if (profileMethodsError) {
        setMethodsError("Unable to load withdrawal methods.");
        setMethods([]);
        setIsLoadingMethods(false);
        return;
      }

      const methodIds =
        profileMethods?.map((row) => row.method_id).filter(Boolean) ?? [];

      if (methodIds.length === 0) {
        setMethods([]);
        setIsLoadingMethods(false);
        return;
      }

      const { data: methodRows, error: methodsLoadError } = await supabase
        .from("methods")
        .select("id, name, label, rate, instant")
        .in("id", methodIds);

      if (!isMounted) return;

      if (methodsLoadError) {
        setMethodsError("Unable to load withdrawal methods.");
        setMethods([]);
        setIsLoadingMethods(false);
        return;
      }

      const normalized =
        methodRows?.map((method) => ({
          id: String(method.id),
          label: method.name ?? "Method",
          desc:
            method.label ||
            method.rate ||
            (method.instant ? "Instant processing" : "Standard processing"),
        })) ?? [];
      setMethods(normalized);
      setSelectedMethod((prev) => prev ?? normalized[0] ?? null);
      setIsLoadingMethods(false);
    };

    void loadMethodsForProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-8 text-[#0c0c0c]">
      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-[#7d838d]">
            Withdraw your funds
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Move capital securely</h1>
          <p className="mt-2 text-sm text-[#7d838d]">
            Select your preferred withdrawal method to continue.
          </p>
        </div>

        <div className="mt-10 space-y-6">
          <div className="relative">
            <button
              onClick={() => setOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-[24px] border border-black/5 bg-[#f7f8fa] px-5 py-4 text-left text-sm font-semibold shadow-inner shadow-black/5"
            >
              <div>
                <p className="text-base font-semibold">
                  {selectedMethod?.label ?? "Select a method"}
                </p>
                <p className="text-xs text-[#7d838d]">
                  {selectedMethod?.desc ?? "Choose your withdrawal method"}
                </p>
              </div>
              <ChevronDown
                className={cn(
                  "h-5 w-5 text-[#7d838d] transition-transform",
                  open && "rotate-180",
                )}
              />
            </button>
            {open && (
              <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-10 rounded-[24px] border border-black/5 bg-white p-3 shadow-[0_25px_80px_-50px_rgba(0,0,0,0.7)]">
                {isLoadingMethods && (
                  <div className="rounded-2xl px-3 py-3 text-sm text-[#7d838d]">
                    Loading methods...
                  </div>
                )}
                {!isLoadingMethods && methodsError && (
                  <div className="rounded-2xl px-3 py-3 text-sm text-[#7d838d]">
                    {methodsError}
                  </div>
                )}
                {!isLoadingMethods &&
                  !methodsError &&
                  methods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => {
                        setSelectedMethod(method);
                        setOpen(false);
                      }}
                      className="w-full rounded-2xl px-3 py-3 text-left text-sm font-semibold text-[#0c0c0c] hover:bg-[#f7f8fa]"
                    >
                      <p>{method.label}</p>
                      <p className="text-xs text-[#7d838d]">{method.desc}</p>
                    </button>
                  ))}
                {!isLoadingMethods && !methodsError && methods.length === 0 && (
                  <div className="rounded-2xl px-3 py-3 text-sm text-[#7d838d]">
                    No withdrawal methods available yet.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="rounded-[32px] border border-black/5 bg-[#0c0c0c] p-6 text-white shadow-[0_35px_90px_-70px_rgba(0,0,0,0.9)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
              <Wallet className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-center text-2xl font-semibold">
              Safe and secure withdrawals
            </h2>
            <p className="mt-3 text-center text-sm text-white/75">
              Choose your preferred withdrawal method. We support multiple
              cryptocurrencies and payout options so your capital is always in
              motion.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-5 text-center text-sm"
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <p className="mt-3 font-semibold">{item.title}</p>
                  <p className="mt-2 text-xs text-white/70">{item.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Button
          className="mt-8 w-full rounded-2xl bg-[#0c0c0c] py-5 text-base font-semibold text-white hover:bg-[#111]"
          onClick={() => setIsModalOpen(true)}
        >
          Proceed to withdraw <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Recent activity
            </p>
            <h3 className="mt-2 text-2xl font-semibold">Latest withdrawals</h3>
          </div>
          <Link href="/dashboard/transactions">
            <button className="text-sm font-semibold text-[#0c0c0c] underline-offset-4 hover:underline">
              View all
            </button>
          </Link>
        </div>

        <div className="space-y-4">
          {isLoadingActivity && (
            <div className="rounded-[24px] border border-black/5 bg-[#f7f8fa] px-4 py-4 text-sm text-[#7d838d]">
              Loading activity...
            </div>
          )}
          {!isLoadingActivity && activityError && (
            <div className="rounded-[24px] border border-black/5 bg-[#f7f8fa] px-4 py-4 text-sm text-[#7d838d]">
              {activityError}
            </div>
          )}
          {!isLoadingActivity &&
            !activityError &&
            recentActivity.map((activity) => (
              <div
                key={`${activity.amount}-${activity.method}-${activity.time}`}
                className="flex items-center justify-between rounded-[24px] border border-black/5 bg-[#f7f8fa] px-4 py-4 text-sm"
              >
                <div>
                  <p className="text-base font-semibold">
                    {formatCurrency(Number(activity.amount))}
                  </p>
                  <p className="text-xs text-[#7d838d]">{activity.method}</p>
                </div>
                <div className="flex flex-col items-end text-xs text-[#7d838d]">
                  <span>{activity.time}</span>
                  <span
                    className={cn(
                      "mt-1 rounded-full px-3 py-1 font-semibold",
                      activity.status === "Completed"
                        ? "bg-[#e8f8ec] text-emerald-600"
                        : activity.status === "Failed"
                          ? "bg-[#ffe5e5] text-rose-600"
                          : "bg-[#fff4de] text-[#d28a00]",
                    )}
                  >
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
          {!isLoadingActivity &&
            !activityError &&
            recentActivity.length === 0 && (
              <div className="rounded-[24px] border border-black/5 bg-[#f7f8fa] px-4 py-4 text-sm text-[#7d838d]">
                No recent withdrawals yet.
              </div>
            )}
        </div>
      </div>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-lg rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.6)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  Withdraw via {selectedMethod?.label ?? "your method"}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  Enter payout details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full border border-black/10 p-2 text-[#0c0c0c] transition hover:-translate-y-0.5 hover:bg-[#f7f8fa]"
                aria-label="Close withdrawal modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                Amount to withdraw
                <input
                  value={withdrawAmount}
                  onChange={(event) => setWithdrawAmount(event.target.value)}
                  className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                  placeholder="Enter amount"
                  type="number"
                />
                <span className="text-xs font-normal text-[#7d838d]">
                  Available balance: {availableBalanceText}
                </span>
                <span className="text-xs font-normal text-[#7d838d]">
                  Withdrawable balance: {withdrawableBalanceText}
                </span>
                {balanceError ? (
                  <span className="text-xs font-semibold text-rose-500">
                    {balanceError}
                  </span>
                ) : null}
                {withdrawAmountError ? (
                  <span className="text-xs font-semibold text-rose-500">
                    {withdrawAmountError}
                  </span>
                ) : null}
                {withdrawError ? (
                  <span className="text-xs font-semibold text-rose-500">
                    {withdrawError}
                  </span>
                ) : null}
              </label>
              {isBankTransfer ? (
                <>
                  <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                    Account name
                    <input
                      value={bankDetails.accountName}
                      onChange={(event) =>
                        setBankDetails((prev) => ({
                          ...prev,
                          accountName: event.target.value,
                        }))
                      }
                      className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                      placeholder="Full name on account"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                    Bank name
                    <input
                      value={bankDetails.bankName}
                      onChange={(event) =>
                        setBankDetails((prev) => ({
                          ...prev,
                          bankName: event.target.value,
                        }))
                      }
                      className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                      placeholder="Bank"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                    Account number
                    <input
                      value={bankDetails.accountNumber}
                      onChange={(event) =>
                        setBankDetails((prev) => ({
                          ...prev,
                          accountNumber: event.target.value,
                        }))
                      }
                      className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                      placeholder="Account number"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                    Routing number
                    <input
                      value={bankDetails.routingNumber}
                      onChange={(event) =>
                        setBankDetails((prev) => ({
                          ...prev,
                          routingNumber: event.target.value,
                        }))
                      }
                      className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                      placeholder="Routing number"
                    />
                  </label>
                </>
              ) : (
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Wallet address
                  <input
                    value={cryptoAddress}
                    onChange={(event) => setCryptoAddress(event.target.value)}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="Paste wallet address"
                  />
                </label>
              )}
            </div>

            <Button
              className="mt-6 w-full rounded-2xl bg-[#0c0c0c] py-5 text-base font-semibold text-white hover:bg-[#111]"
              onClick={handleWithdrawDone}
              disabled={
                isLoadingBalance ||
                Boolean(withdrawAmountError) ||
                balanceError !== "" ||
                isSubmittingWithdrawal
              }
            >
              {isSubmittingWithdrawal
                ? "Submitting..."
                : "Submit withdrawal request"}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default WithdrawPage;
