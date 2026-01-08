"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { Check, X } from "lucide-react";

type TransactionRow = {
  id: string;
  user_id: string;
  type: string;
  amount: number | string;
  reference: string | null;
  status: string | null;
};

type TransactionView = TransactionRow & {
  userName: string;
  evidenceUrl: string | null;
};

type KycRow = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  kyc_status: boolean | null;
  kyc_document: string | null;
};

const getDisplayName = (firstName?: string | null, lastName?: string | null) => {
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  return fullName || "Investor";
};

const isUrl = (value?: string | null) =>
  typeof value === "string" && /^https?:\/\//i.test(value);

const formatAmount = (value: number | string) => {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return String(value);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(numeric);
};

const ApprovalPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deposits, setDeposits] = useState<TransactionView[]>([]);
  const [withdrawals, setWithdrawals] = useState<TransactionView[]>([]);
  const [kycRows, setKycRows] = useState<KycRow[]>([]);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let isMounted = true;

    const loadApprovalData = async () => {
      setIsLoading(true);
      setError("");

      const supabase = createClient();
      const { data: transactions, error: transactionsError } = await supabase
        .from("transactions")
        .select("id, user_id, type, amount, reference, status");

      if (!isMounted) return;

      if (transactionsError) {
        setError("Unable to load approval data.");
        setIsLoading(false);
        return;
      }

      const userIds = Array.from(
        new Set((transactions ?? []).map((row) => row.user_id)),
      );
      let profileMap = new Map<string, { first_name: string | null; last_name: string | null }>();

      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, first_name, last_name")
          .in("id", userIds);
        profileMap = new Map(
          profiles?.map((profile) => [
            profile.id,
            { first_name: profile.first_name, last_name: profile.last_name },
          ]) ?? [],
        );
      }

      const normalized = (transactions ?? []).map((row) => {
        const profile = profileMap.get(row.user_id);
        return {
          ...row,
          userName: getDisplayName(profile?.first_name, profile?.last_name),
          evidenceUrl: isUrl(row.reference) ? row.reference : null,
        };
      });

      const normalizedDeposits = normalized.filter(
        (row) =>
          row.type?.toLowerCase() === "deposit" &&
          (row.status ?? "").toLowerCase() === "pending",
      );
      const normalizedWithdrawals = normalized.filter(
        (row) =>
          row.type?.toLowerCase() === "withdraw" &&
          (row.status ?? "").toLowerCase() === "pending",
      );

      const { data: kycData } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, kyc_status, kyc_document")
        .not("kyc_document", "is", null);

      if (!isMounted) return;

      setDeposits(normalizedDeposits);
      setWithdrawals(normalizedWithdrawals);
      setKycRows(kycData ?? []);
      setIsLoading(false);
    };

    void loadApprovalData();

    return () => {
      isMounted = false;
    };
  }, []);

  const pendingKyc = useMemo(
    () => kycRows.filter((row) => !row.kyc_status),
    [kycRows],
  );

  const updateTransactionStatus = async (
    id: string,
    status: "completed" | "failed",
  ) => {
    setUpdatingIds((prev) => new Set(prev).add(id));
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("transactions")
      .update({ status })
      .eq("id", id);

    if (updateError) {
      setError("Unable to update transaction status.");
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      return;
    }

    if (status === "completed") {
      const { error: planError } = await supabase
        .from("deposited_plans")
        .update({ active: true })
        .eq("transaction_id", id);

      if (planError) {
        setError("Transaction updated, but plan activation failed.");
      }
    }

    setDeposits((prev) => prev.filter((item) => item.id !== id));
    setUpdatingIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  return (
    <div className="space-y-8 text-[#0c0c0c]">
      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Admin approvals
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Pending reviews</h1>
          </div>
        </div>

        {isLoading ? (
          <div className="mt-6 rounded-2xl border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
            Loading approvals...
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
            {error}
          </div>
        ) : null}

        {!isLoading && !error && (
          <div className="mt-6 space-y-6">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Deposits</h2>
                <span className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  {deposits.length} items
                </span>
              </div>
              <div className="space-y-3">
                {deposits.map((deposit) => (
                  <div
                    key={deposit.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-black/5 bg-[#f7f8fa] p-4"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">
                        {deposit.userName}
                      </p>
                      <p className="text-xs text-[#7d838d]">
                        Amount: {formatAmount(deposit.amount)}
                      </p>
                      <p className="text-xs text-[#7d838d]">
                        Status: {deposit.status ?? "pending"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {deposit.evidenceUrl ? (
                        <a
                          href={deposit.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold underline underline-offset-4"
                        >
                          View evidence
                        </a>
                      ) : (
                        <span className="text-xs text-[#7d838d]">
                          No evidence
                        </span>
                      )}
                      <Button
                        size="sm"
                        className="rounded-full"
                        onClick={() =>
                          updateTransactionStatus(deposit.id, "completed")
                        }
                        disabled={updatingIds.has(deposit.id)}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        {updatingIds.has(deposit.id) ? "Saving..." : "Approve"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() =>
                          updateTransactionStatus(deposit.id, "failed")
                        }
                        disabled={updatingIds.has(deposit.id)}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Deny
                      </Button>
                    </div>
                  </div>
                ))}
                {deposits.length === 0 && (
                  <div className="rounded-2xl border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
                    No deposits awaiting approval.
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Withdrawals</h2>
                <span className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  {withdrawals.length} items
                </span>
              </div>
              <div className="space-y-3">
                {withdrawals.map((withdrawal) => (
                  <div
                    key={withdrawal.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-black/5 bg-[#f7f8fa] p-4"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">
                        {withdrawal.userName}
                      </p>
                      <p className="text-xs text-[#7d838d]">
                        Amount: {formatAmount(withdrawal.amount)}
                      </p>
                      <p className="text-xs text-[#7d838d]">
                        Status: {withdrawal.status ?? "pending"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button size="sm" className="rounded-full">
                        <Check className="mr-2 h-4 w-4" />
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-full">
                        <X className="mr-2 h-4 w-4" />
                        Deny
                      </Button>
                    </div>
                  </div>
                ))}
                {withdrawals.length === 0 && (
                  <div className="rounded-2xl border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
                    No withdrawals awaiting approval.
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">KYC approvals</h2>
                <span className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  {pendingKyc.length} items
                </span>
              </div>
              <div className="space-y-3">
                {pendingKyc.map((kyc) => (
                  <div
                    key={kyc.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-black/5 bg-[#f7f8fa] p-4"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">
                        {getDisplayName(kyc.first_name, kyc.last_name)}
                      </p>
                      <p className="text-xs text-[#7d838d]">
                        Status: unverified
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {kyc.kyc_document ? (
                        <a
                          href={kyc.kyc_document}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold underline underline-offset-4"
                        >
                          View document
                        </a>
                      ) : (
                        <span className="text-xs text-[#7d838d]">
                          No document
                        </span>
                      )}
                      <Button size="sm" className="rounded-full">
                        <Check className="mr-2 h-4 w-4" />
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-full">
                        <X className="mr-2 h-4 w-4" />
                        Deny
                      </Button>
                    </div>
                  </div>
                ))}
                {pendingKyc.length === 0 && (
                  <div className="rounded-2xl border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
                    No KYC submissions awaiting approval.
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprovalPage;
