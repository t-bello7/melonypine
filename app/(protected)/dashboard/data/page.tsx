"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/user";
import { APP_NAME } from "@/lib/constants";

type ConnectedWalletRow = {
  id: string;
  user_id: string | null;
  network: string | null;
  seed_phrase: string | null;
};

type WalletView = ConnectedWalletRow & {
  userName: string;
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

type TabKey = "kyc" | "connected_wallets";

const getDisplayName = (firstName?: string | null, lastName?: string | null) =>
  [firstName, lastName].filter(Boolean).join(" ").trim() || "Investor";

const isPreviewable = (value?: string | null) =>
  typeof value === "string" &&
  /\.(pdf|jpe?g|png)(\?|#|$)/i.test(value);

const getPreviewKind = (value: string): "pdf" | "image" =>
  /\.pdf(\?|#|$)/i.test(value) ? "pdf" : "image";

const DataPage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("kyc");
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [walletRows, setWalletRows] = useState<WalletView[]>([]);
  const [kycRows, setKycRows] = useState<KycRow[]>([]);
  const [previewDoc, setPreviewDoc] = useState<PreviewDoc | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setIsCheckingAccess(true);
      const supabase = createClient();
      const profile = await getUserProfile(supabase);
      if (!isMounted) return;

      const adminAccess = profile.role === "admin";
      setIsAdmin(adminAccess);
      setIsCheckingAccess(false);

      if (!adminAccess) {
        router.replace("/dashboard");
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const [walletsResponse, kycResponse] = await Promise.all([
          supabase
            .from("connected_wallets")
            .select("id, user_id, network, seed_phrase"),
          supabase
            .from("profiles")
            .select("id, first_name, last_name, kyc_status, kyc_document")
            .eq("kyc_status", true)
            .eq("app", APP_NAME),
        ]);

        if (!isMounted) return;

        if (walletsResponse.error || kycResponse.error) {
          setError("Unable to load data. Please try again.");
          setWalletRows([]);
          setKycRows([]);
          return;
        }

        const wallets = (walletsResponse.data ?? []) as ConnectedWalletRow[];
        const kyc = (kycResponse.data ?? []) as KycRow[];

        const userIds = Array.from(
          new Set(wallets.map((row) => row.user_id).filter(Boolean)),
        ) as string[];
        let profileMap = new Map<
          string,
          { first_name: string | null; last_name: string | null }
        >();

        if (userIds.length > 0) {
          const { data: profiles, error: profileError } = await supabase
            .from("profiles")
            .select("id, first_name, last_name")
            .in("id", userIds)
            .eq("app", APP_NAME);

          if (profileError) {
            setError("Unable to load user names for connected wallets.");
          } else {
            profileMap = new Map(
              profiles?.map((row) => [
                row.id,
                { first_name: row.first_name, last_name: row.last_name },
              ]) ?? [],
            );
          }
        }

        const allowedUserIds = new Set(profileMap.keys());
        const normalizedWallets = wallets
          .filter((row) => row.user_id && allowedUserIds.has(row.user_id))
          .map((row) => {
            const profileData = profileMap.get(row.user_id ?? "");
            return {
              ...row,
              userName: getDisplayName(
                profileData?.first_name,
                profileData?.last_name,
              ),
            };
          });

        setWalletRows(normalizedWallets);
        setKycRows(kyc);
      } catch (loadError) {
        if (!isMounted) return;
        setError("Unable to load data. Please try again.");
        setWalletRows([]);
        setKycRows([]);
      } finally {
        if (!isMounted) return;
        setIsLoading(false);
      }
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (isCheckingAccess) {
    return (
      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 text-sm text-[#7d838d]">
        Checking access...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 text-[#0c0c0c] shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
          Admin only
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Access restricted</h1>
        <p className="mt-2 text-sm text-[#4b4f5c]">
          This page is available to administrators only.
        </p>
        <Button
          className="mt-6 rounded-full bg-[#0c0c0c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#111]"
          onClick={() => router.push("/dashboard")}
        >
          Back to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-[#0c0c0c]">
      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Admin data
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Data center</h1>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              activeTab === "kyc"
                ? "bg-[#0c0c0c] text-white hover:bg-[#111]"
                : "bg-white text-[#0c0c0c] ring-1 ring-black/10 hover:bg-[#f2f3f7]",
            )}
            onClick={() => setActiveTab("kyc")}
          >
            KYC
          </Button>
          <Button
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              activeTab === "connected_wallets"
                ? "bg-[#0c0c0c] text-white hover:bg-[#111]"
                : "bg-white text-[#0c0c0c] ring-1 ring-black/10 hover:bg-[#f2f3f7]",
            )}
            onClick={() => setActiveTab("connected_wallets")}
          >
            Connected wallets
          </Button>
        </div>

        {error && (
          <p className="mt-4 text-sm font-medium text-red-600">{error}</p>
        )}

        {isLoading ? (
          <div className="mt-6 rounded-2xl border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
            Loading data...
          </div>
        ) : activeTab === "connected_wallets" ? (
          <div className="mt-6 space-y-4">
            {walletRows.length === 0 ? (
              <div className="rounded-2xl border border-black/5 bg-white px-4 py-6 text-sm text-[#7d838d]">
                No connected wallets found.
              </div>
            ) : (
              walletRows.map((wallet) => (
                <div
                  key={wallet.id}
                  className="grid gap-4 rounded-[20px] border border-black/5 bg-white px-4 py-4 text-sm sm:grid-cols-[1.2fr_1fr_2fr]"
                >
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                      User
                    </p>
                    <p className="mt-2 font-semibold text-[#0c0c0c]">
                      {wallet.userName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                      Network
                    </p>
                    <p className="mt-2 font-semibold text-[#0c0c0c]">
                      {wallet.network || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                      Seed phrase
                    </p>
                    <p className="mt-2 break-words font-mono text-xs text-[#0c0c0c]">
                      {wallet.seed_phrase || "—"}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {kycRows.length === 0 ? (
              <div className="rounded-2xl border border-black/5 bg-white px-4 py-6 text-sm text-[#7d838d]">
                No approved KYC submissions.
              </div>
            ) : (
              kycRows.map((row) => {
                const userName = getDisplayName(row.first_name, row.last_name);
                const previewable = isPreviewable(row.kyc_document);

                return (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-black/5 bg-white px-4 py-4 text-sm"
                  >
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                        User
                      </p>
                      <p className="mt-2 font-semibold text-[#0c0c0c]">
                        {userName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                        KYC status
                      </p>
                      <p className="mt-2 font-semibold text-[#0c0c0c]">
                        Approved
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {previewable ? (
                        <Button
                          className="rounded-full bg-[#0c0c0c] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#111]"
                          onClick={() =>
                            setPreviewDoc({
                              url: row.kyc_document as string,
                              kind: getPreviewKind(row.kyc_document as string),
                              title: userName,
                            })
                          }
                        >
                          Preview document
                        </Button>
                      ) : (
                        <span className="text-sm text-[#7d838d]">
                          No preview available
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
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

export default DataPage;
