"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { APP_NAME } from "@/lib/constants";
import { Check, X } from "lucide-react";

type TransactionRow = {
  id: string;
  profile_id: string;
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

type PreviewDoc = {
  url: string;
  kind: "pdf" | "image";
  title: string;
};

const getDisplayName = (firstName?: string | null, lastName?: string | null) => {
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  return fullName || "Investor";
};

const isUrl = (value?: string | null) =>
  typeof value === "string" && /^https?:\/\//i.test(value);

const isPreviewable = (value?: string | null) =>
  typeof value === "string" &&
  /\.(pdf|jpe?g|png)(\?|#|$)/i.test(value);

const getPreviewKind = (value: string): "pdf" | "image" =>
  /\.pdf(\?|#|$)/i.test(value) ? "pdf" : "image";

const formatAmount = (value: number | string) => {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return String(value);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(numeric);
};

const toNumber = (value?: number | string | null) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
};

const ApprovalPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deposits, setDeposits] = useState<TransactionView[]>([]);
  const [withdrawals, setWithdrawals] = useState<TransactionView[]>([]);
  const [kycRows, setKycRows] = useState<KycRow[]>([]);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const [updatingKycIds, setUpdatingKycIds] = useState<Set<string>>(new Set());
  const [previewDoc, setPreviewDoc] = useState<PreviewDoc | null>(null);
  useEffect(() => {
    let isMounted = true;

    const loadApprovalData = async () => {
      setIsLoading(true);
      setError("");

      const supabase = createClient();
      const { data: transactions, error: transactionsError } = await supabase
        .from("transactions")
        .select("id, profile_id, type, amount, reference, status");
      if (!isMounted) return;

      if (transactionsError) {
        setError("Unable to load approval data.");
        setIsLoading(false);
        return;
      }
      const profileIds = Array.from(
        new Set((transactions ?? []).map((row) => row.profile_id)),
      );
      let profileMap = new Map<string, { first_name: string | null; last_name: string | null }>();
      if (profileIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, first_name, last_name")
          .in("id", profileIds)
          .eq("app", APP_NAME);
        profileMap = new Map(
          profiles?.map((profile) => [
            profile.id,
            { first_name: profile.first_name, last_name: profile.last_name },
          ]) ?? [],
        );
      }
      const normalized = (transactions ?? [])
        .filter((row) => profileMap.has(row.profile_id))
        .map((row) => {
          const profile = profileMap.get(row.profile_id);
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
      const normalizedWithdrawals = normalized.filter((row) => {
        const type = row.type?.toLowerCase() ?? "";
        return (
          (type === "withdraw" || type === "withdrawal") &&
          (row.status ?? "").toLowerCase() === "pending"
        );
      });
      const { data: kycData } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, kyc_status, kyc_document")
        .eq("app", APP_NAME);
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

  const updateKycStatus = async (profileId: string, nextStatus: boolean) => {
    setUpdatingKycIds((prev) => new Set(prev).add(profileId));
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ kyc_status: nextStatus })
      .eq("id", profileId)
      .eq("app", APP_NAME);

    if (updateError) {
      setError("Unable to update KYC status.");
      setUpdatingKycIds((prev) => {
        const next = new Set(prev);
        next.delete(profileId);
        return next;
      });
      return;
    }

    setKycRows((prev) =>
      prev.map((row) =>
        row.id === profileId ? { ...row, kyc_status: nextStatus } : row,
      ),
    );
    setUpdatingKycIds((prev) => {
      const next = new Set(prev);
      next.delete(profileId);
      return next;
    });
  };

  const updateTransactionStatus = async (
    transaction: TransactionView,
    status: "completed" | "failed",
  ) => {
    setUpdatingIds((prev) => new Set(prev).add(transaction.id));
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("transactions")
      .update({ status })
      .eq("id", transaction.id);

    if (updateError) {
      setError("Unable to update transaction status.");
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(transaction.id);
        return next;
      });
      return;
    }

    if (status === "completed") {
      const amount = toNumber(transaction.amount);
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("balance")
        .eq("profile_id", transaction.profile_id)
        .single();

      if (walletError) {
        setError("Transaction updated, but wallet balance update failed.");
      } else {
        const type = transaction.type?.toLowerCase() ?? "";
        const nextBalance =
          type === "deposit"
            ? toNumber(wallet?.balance) + amount
            : type === "withdraw" || type === "withdrawal"
              ? toNumber(wallet?.balance) - amount
              : toNumber(wallet?.balance);
        const { error: walletUpdateError } = await supabase
          .from("wallets")
          .update({ balance: nextBalance })
          .eq("profile_id", transaction.profile_id);

        if (walletUpdateError) {
          setError("Transaction updated, but wallet balance update failed.");
        }
      }
    }

    setDeposits((prev) => prev.filter((item) => item.id !== transaction.id));
    setWithdrawals((prev) =>
      prev.filter((item) => item.id !== transaction.id),
    );
    setUpdatingIds((prev) => {
      const next = new Set(prev);
      next.delete(transaction.id);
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
                          updateTransactionStatus(deposit, "completed")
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
                          updateTransactionStatus(deposit, "failed")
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
                      <Button
                        size="sm"
                        className="rounded-full"
                        onClick={() =>
                          updateTransactionStatus(withdrawal, "completed")
                        }
                        disabled={updatingIds.has(withdrawal.id)}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        {updatingIds.has(withdrawal.id) ? "Saving..." : "Approve"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() =>
                          updateTransactionStatus(withdrawal, "failed")
                        }
                        disabled={updatingIds.has(withdrawal.id)}
                      >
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
                  {pendingKyc.length} pending / {kycRows.length} total
                </span>
              </div>
              <div className="space-y-3">
                {kycRows.map((kyc) => {
                  const isApproved = kyc.kyc_status === true;
                  const isUpdating = updatingKycIds.has(kyc.id);
                  const userName = getDisplayName(kyc.first_name, kyc.last_name);
                  const previewable = isPreviewable(kyc.kyc_document);

                  return (
                    <div
                      key={kyc.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-black/5 bg-[#f7f8fa] p-4"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">
                          {userName}
                        </p>
                        <p className="text-xs text-[#7d838d]">
                          Status: {isApproved ? "verified" : "not verified"}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        {kyc.kyc_document ? (
                          previewable ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-full"
                              onClick={() =>
                                setPreviewDoc({
                                  url: kyc.kyc_document as string,
                                  kind: getPreviewKind(
                                    kyc.kyc_document as string,
                                  ),
                                  title: userName,
                                })
                              }
                            >
                              Preview document
                            </Button>
                          ) : (
                            <a
                              href={kyc.kyc_document}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-semibold underline underline-offset-4"
                            >
                              View document
                            </a>
                          )
                        ) : (
                          <span className="text-xs text-[#7d838d]">
                            No document
                          </span>
                        )}
                        <Button
                          size="sm"
                          variant={isApproved ? "default" : "outline"}
                          className="rounded-full"
                          onClick={() => updateKycStatus(kyc.id, true)}
                          disabled={isUpdating}
                        >
                          <Check className="mr-2 h-4 w-4" />
                          {isUpdating ? "Saving..." : "Approve"}
                        </Button>
                        <Button
                          size="sm"
                          variant={!isApproved ? "default" : "outline"}
                          className="rounded-full"
                          onClick={() => updateKycStatus(kyc.id, false)}
                          disabled={isUpdating}
                        >
                          <X className="mr-2 h-4 w-4" />
                          {isUpdating ? "Saving..." : "Deny"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
                {kycRows.length === 0 && (
                  <div className="rounded-2xl border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
                    No KYC submissions yet.
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(previewDoc)}
        onOpenChange={(open) => {
          if (!open) setPreviewDoc(null);
        }}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              KYC document
            </p>
            <DialogTitle className="text-2xl font-semibold">
              {previewDoc?.title}
            </DialogTitle>
          </DialogHeader>
          {previewDoc && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-black/5 bg-white">
              {previewDoc.kind === "pdf" ? (
                <iframe
                  src={previewDoc.url}
                  className="h-[70vh] w-full"
                  title="KYC document"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewDoc.url}
                  alt="KYC document"
                  className="h-[70vh] w-full object-contain"
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ApprovalPage;
