"use client";
import { cn } from "@/lib/utils";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/user";
import { APP_NAME } from "@/lib/constants";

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
  duration: number;
  minAmount: number;
  maxAmount: number;
  sparkline: string;
  tier: PlanTier;
  roiPercent: number;
  subscribersCount: number;
  firstName: string;
  lastName: string;
  profilePicture: string;
  cumulativePnlValue: number;
  winRatio: number;
  isTopTrader: boolean;
  createdAt: string | null;
};

type CopyTraderRow = {
  id: string | number;
  first_name: string | null;
  last_name: string | null;
  profile_picture: string | null;
  handle: string | null;
  tier: string | null;
  roi_percent: number | null;
  cumulative_pnl: number | null;
  win_ratio: number | null;
  subscribers_count: number | null;
  duration: number | null;
  min_amount: number | null;
  max_amount: number | null;
  is_top_trader: boolean | null;
  created_at: string | null;
};

type CopyTraderFormState = {
  firstName: string;
  lastName: string;
  profilePicture: string;
  roiPercent: string;
  winRatio: string;
  subscribersCount: string;
  handle: string;
  cumulativePnl: string;
  tier: PlanTier;
  duration: string;
  minAmount: string;
  maxAmount: string;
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
  { label: "Pro traders", value: "growth" },
  { label: "Premium traders", value: "premium" },
] as const;

const planTierOptions: PlanTier[] = [
  "starter",
  "growth",
  "premium",
  "vip",
  "exclusive",
];

const buildEmptyFormState = (): CopyTraderFormState => ({
  firstName: "",
  lastName: "",
  profilePicture: "",
  roiPercent: "",
  winRatio: "",
  subscribersCount: "",
  handle: "",
  cumulativePnl: "",
  tier: "starter",
  duration: "",
  minAmount: "",
  maxAmount: "",
});

const buildFormStateFromTrader = (trader: Trader): CopyTraderFormState => ({
  firstName: trader.firstName,
  lastName: trader.lastName,
  profilePicture: trader.profilePicture,
  roiPercent: trader.roiPercent.toString(),
  winRatio: trader.winRatio.toString(),
  subscribersCount: trader.subscribersCount.toString(),
  handle: trader.handle,
  cumulativePnl: trader.cumulativePnlValue.toString(),
  tier: trader.tier,
  duration: trader.duration.toString(),
  minAmount: trader.minAmount.toString(),
  maxAmount: trader.maxAmount.toString(),
});

const formatSignedNumber = (value: number, fractionDigits: number) => {
  const formatted = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return `${value >= 0 ? "+" : "-"}${formatted}`;
};

const formatTierLabel = (tier: string) => {
  const normalized = tier.trim().toLowerCase();
  if (normalized.includes("exclusive")) return "Exclusive";
  if (normalized.includes("vip")) return "VIP";
  if (normalized.includes("premium")) return "Premium";
  if (normalized.includes("growth") || normalized.includes("pro")) return "Pro";
  if (normalized.includes("starter")) return "Starter";
  return tier;
};

const formatTierPlanLabel = (tier: string) => `${formatTierLabel(tier)} plan`;
const formatAmount = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const metric = [
  { label: "Copiers", key: "copiers" as const },
  { label: "Win Ratio", key: "winRate" as const },
  { label: "Cumulative PnL", key: "cumulativePnl" as const },
];

const getInitials = (name: string) =>
  name
    .split(/[\s_]+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const normalizeTraderRow = (row: CopyTraderRow): Trader => {
  const firstName = row.first_name ?? "";
  const lastName = row.last_name ?? "";
  const name = [firstName, lastName].filter(Boolean).join(" ").trim();
  const roiValue = Number(row.roi_percent ?? 0);
  const pnlValue = Number(row.cumulative_pnl ?? 0);
  const winRatioValue = Number(row.win_ratio ?? 0);
  const subscribersCount = Number(row.subscribers_count ?? 0);

  return {
    id: String(row.id),
    firstName,
    lastName,
    profilePicture: row.profile_picture ?? "",
    name: name || "Trader",
    handle: row.handle ?? "",
    market: "Perpetual Futures",
    roi: `${formatSignedNumber(roiValue, 2)}%`,
    cumulativePnl: formatSignedNumber(pnlValue, 2),
    copiers: subscribersCount.toLocaleString("en-US"),
    winRate: `${winRatioValue.toFixed(2)}%`,
    sparkline: pickSparkline(winRatioValue),
    tier: (row.tier ?? "starter") as PlanTier,
    roiPercent: roiValue,
    subscribersCount,
    duration: Number(row.duration ?? 30),
    minAmount: Number(row.min_amount ?? 0),
    maxAmount: Number(row.max_amount ?? 0),
    cumulativePnlValue: pnlValue,
    winRatio: winRatioValue,
    isTopTrader: Boolean(row.is_top_trader),
    createdAt: row.created_at ?? null,
  };
};

const TradePage = () => {
  const [activeTab, setActiveTab] = useState<(typeof planTabs)[number]["value"]>("all");
  const [selectedTrader, setSelectedTrader] = useState<Trader | null>(null);
  const [traders, setTraders] = useState<Trader[]>([]);
  const [isLoadingTraders, setIsLoadingTraders] = useState(true);
  const [tradersError, setTradersError] = useState("");
  const [copyError, setCopyError] = useState("");
  const [copyingTraderId, setCopyingTraderId] = useState<string | null>(null);
  const [copyAmountInput, setCopyAmountInput] = useState("");
  const [availableBalance, setAvailableBalance] = useState(0);
  const [isLoadingBalance, setIsLoadingBalance] = useState(true);
  const [balanceError, setBalanceError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formState, setFormState] = useState<CopyTraderFormState>(() =>
    buildEmptyFormState(),
  );
  const [formError, setFormError] = useState("");
  const [isSavingForm, setIsSavingForm] = useState(false);
  const [profilePicturePreview, setProfilePicturePreview] = useState("");
  const [profilePictureFileName, setProfilePictureFileName] = useState("");
  const [isUploadingProfilePicture, setIsUploadingProfilePicture] = useState(false);
  const [profilePictureError, setProfilePictureError] = useState("");
  const [kycStatus, setKycStatus] = useState(false);
  const [kycDocument, setKycDocument] = useState("");
  const [isUploadingKyc, setIsUploadingKyc] = useState(false);
  const [kycFileName, setKycFileName] = useState("");
  const [kycUploadError, setKycUploadError] = useState("");
  const [editingTrader, setEditingTrader] = useState<Trader | null>(null);
  const [adminActionError, setAdminActionError] = useState("");
  const [togglingTopTraderId, setTogglingTopTraderId] = useState<string | null>(
    null,
  );
  const [deletingTraderId, setDeletingTraderId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Trader | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const previewObjectUrl = useRef<string | null>(null);
  const topTrader = useMemo(() => {
    const topCandidates = traders.filter((trader) => trader.isTopTrader);
    if (topCandidates.length === 0) return null;
    return topCandidates.reduce((latest, trader) => {
      const latestTime = latest.createdAt
        ? new Date(latest.createdAt).getTime()
        : Number.NEGATIVE_INFINITY;
      const traderTime = trader.createdAt
        ? new Date(trader.createdAt).getTime()
        : Number.NEGATIVE_INFINITY;
      return traderTime > latestTime ? trader : latest;
    }, topCandidates[0]);
  }, [traders]);
  const allTraders = useMemo(() => traders, [traders]);
  const avatarColors = ["#0c0c0c", "#7f1d1d", "#991b1b", "#b91c1c"];
  const normalizeTier = (value: string) => {
    const normalized = value.trim().toLowerCase();
    if (normalized.includes("exclusive")) return "exclusive";
    if (normalized.includes("vip")) return "vip";
    if (normalized.includes("premium")) return "premium";
    if (normalized.includes("pro")) return "growth";
    if (normalized.includes("starter")) return "starter";
    return normalized;
  };
  const parseNumberInput = (value: string) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const visibleTraders = useMemo(() => {
    if (activeTab === "all") return allTraders;
    const normalizedTab = normalizeTier(activeTab);
    return allTraders.filter(
      (trader) => normalizeTier(trader.tier) === normalizedTab,
    );
  }, [activeTab, allTraders]);



  const parseDurationDays = (duration: string) => {
    const match = duration.match(/(\d+)/);
    return match ? Number(match[1]) : 30;
  };

  const parsedCopyAmount = useMemo(
    () => (copyAmountInput === "" ? NaN : Number(copyAmountInput)),
    [copyAmountInput],
  );
  const isCopyIneligible = Boolean(
    selectedTrader && availableBalance < selectedTrader.minAmount,
  );
  const copyAmountError = useMemo(() => {
    if (!selectedTrader || copyAmountInput === "") return "";
    if (!Number.isFinite(parsedCopyAmount) || parsedCopyAmount <= 0) {
      return "Enter a valid amount.";
    }
    if (
      parsedCopyAmount < selectedTrader.minAmount ||
      parsedCopyAmount > selectedTrader.maxAmount
    ) {
      return `Amount must be between ${formatAmount(
        selectedTrader.minAmount,
      )} and ${formatAmount(selectedTrader.maxAmount)}.`;
    }
    if (parsedCopyAmount > availableBalance) {
      return "Amount exceeds your available balance.";
    }
    return "";
  }, [availableBalance, copyAmountInput, parsedCopyAmount, selectedTrader]);

  const loadTraders = useCallback(async () => {
    setIsLoadingTraders(true);
    setTradersError("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("copy_traders")
      .select(
        "id, first_name, last_name, profile_picture, handle, tier, roi_percent, cumulative_pnl, win_ratio, subscribers_count, duration, min_amount, max_amount, is_top_trader, created_at",
      )
      .eq("app", APP_NAME)
      .order("roi_percent", { ascending: false });

    if (error) {
      setTradersError("Unable to load copy traders.");
      setTraders([]);
      setIsLoadingTraders(false);
      return;
    }

    const normalized = data?.map((row) => normalizeTraderRow(row)) ?? [];
    setTraders(normalized);
    setIsLoadingTraders(false);
  }, []);

  const handleOpenCreateModal = () => {
    setFormMode("create");
    setEditingTrader(null);
    setFormState(buildEmptyFormState());
    setProfilePicturePreview("");
    setProfilePictureFileName("");
    setProfilePictureError("");
    setFormError("");
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (trader: Trader) => {
    setFormMode("edit");
    setEditingTrader(trader);
    setFormState(buildFormStateFromTrader(trader));
    setProfilePicturePreview(trader.profilePicture || "");
    setProfilePictureFileName("");
    setProfilePictureError("");
    setFormError("");
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (isSavingForm) return;
    setIsFormOpen(false);
    setEditingTrader(null);
    setFormError("");
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
      previewObjectUrl.current = null;
    }
  };

  const handleFormChange = (
    field: keyof CopyTraderFormState,
  ) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormState((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleProfilePictureUpload = async (file: File) => {
    const allowedTypes = ["image/jpeg", "image/png"];
    const maxBytes = 3 * 1024 * 1024;
    if (!allowedTypes.includes(file.type)) {
      setProfilePictureError("Allowed types: JPEG, PNG.");
      return;
    }
    if (file.size > maxBytes) {
      setProfilePictureError("File must be 3MB or less.");
      return;
    }

    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
      previewObjectUrl.current = null;
    }

    setProfilePictureError("");
    setIsUploadingProfilePicture(true);
    setProfilePictureFileName(file.name);
    const objectUrl = URL.createObjectURL(file);
    previewObjectUrl.current = objectUrl;
    setProfilePicturePreview(objectUrl);

    try {
      const supabase = createClient();
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData.user) {
        setProfilePictureError("Unable to confirm your session. Please try again.");
        return;
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${userData.user.id}/copy-traders/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("kyc-and-profile-pic")
        .upload(filePath, file, { upsert: false });

      if (uploadError) {
        setProfilePictureError(uploadError.message);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("kyc-and-profile-pic")
        .getPublicUrl(filePath);
      if (!publicUrlData?.publicUrl) {
        setProfilePictureError(
          "Upload succeeded, but the file URL could not be retrieved.",
        );
        return;
      }

      setFormState((prev) => ({
        ...prev,
        profilePicture: publicUrlData.publicUrl,
      }));
      setProfilePicturePreview(publicUrlData.publicUrl);
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current);
        previewObjectUrl.current = null;
      }
    } catch (error) {
      setProfilePictureError("Upload failed. Please try again.");
    } finally {
      setIsUploadingProfilePicture(false);
    }
  };

  useEffect(() => {
    return () => {
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current);
        previewObjectUrl.current = null;
      }
    };
  }, []);

  const handleSaveTrader = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingForm) return;
    setIsSavingForm(true);
    setFormError("");
    setAdminActionError("");

    if (formMode === "edit" && !editingTrader) {
      setFormError("Select a copy trader to update.");
      setIsSavingForm(false);
      return;
    }

    const payload = {
      first_name: formState.firstName.trim(),
      last_name: formState.lastName.trim(),
      profile_picture: formState.profilePicture.trim(),
      handle: formState.handle.trim(),
      tier: formState.tier,
      roi_percent: parseNumberInput(formState.roiPercent),
      win_ratio: parseNumberInput(formState.winRatio),
      subscribers_count: parseNumberInput(formState.subscribersCount),
      cumulative_pnl: parseNumberInput(formState.cumulativePnl),
      duration: parseNumberInput(formState.duration),
      min_amount: parseNumberInput(formState.minAmount),
      max_amount: parseNumberInput(formState.maxAmount),
      app: APP_NAME,
    };

    const supabase = createClient();
    const { error } =
      formMode === "create"
        ? await supabase.from("copy_traders").insert(payload)
        : await supabase
            .from("copy_traders")
            .update(payload)
            .eq("id", editingTrader?.id ?? "");

    if (error) {
      setFormError("Unable to save copy trader. Please try again.");
      setIsSavingForm(false);
      return;
    }

    await loadTraders();
    setIsSavingForm(false);
    setIsFormOpen(false);
    setEditingTrader(null);
  };

  const handleOpenDeleteModal = (trader: Trader) => {
    setDeleteTarget(trader);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    if (deletingTraderId) return;
    setIsDeleteModalOpen(false);
    setDeleteTarget(null);
  };

  const handleDeleteTrader = async () => {
    if (!deleteTarget || deletingTraderId) return;
    if (deletingTraderId) return;
    setAdminActionError("");
    setDeletingTraderId(deleteTarget.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("copy_traders")
      .delete()
      .eq("id", deleteTarget.id);

    if (error) {
      setAdminActionError("Unable to delete copy trader.");
      setDeletingTraderId(null);
      return;
    }

    setTraders((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeletingTraderId(null);
    setIsDeleteModalOpen(false);
    setDeleteTarget(null);
  };

  const handleToggleTopTrader = async (trader: Trader) => {
    if (togglingTopTraderId) return;
    setAdminActionError("");
    setTogglingTopTraderId(trader.id);
    const supabase = createClient();

    try {
      if (trader.isTopTrader) {
        const { error } = await supabase
          .from("copy_traders")
          .update({ is_top_trader: false })
          .eq("id", trader.id);
        if (error) throw error;
        setTraders((prev) =>
          prev.map((item) =>
            item.id === trader.id ? { ...item, isTopTrader: false } : item,
          ),
        );
      } else {
        const { error: resetError } = await supabase
          .from("copy_traders")
          .update({ is_top_trader: false })
          .neq("id", trader.id);
        if (resetError) throw resetError;

        const { error: setError } = await supabase
          .from("copy_traders")
          .update({ is_top_trader: true })
          .eq("id", trader.id);
        if (setError) throw setError;

        setTraders((prev) =>
          prev.map((item) => ({
            ...item,
            isTopTrader: item.id === trader.id,
          })),
        );
      }
    } catch (error) {
      setAdminActionError("Unable to update top trader.");
    } finally {
      setTogglingTopTraderId(null);
    }
  };

  const handleOpenCopyModal = (trader: Trader) => {
    setCopyError("");
    setCopyAmountInput("");
    setKycUploadError("");
    setKycFileName("");
    setSelectedTrader(trader);
  };

  const handleCopyTrader = async (trader: Trader, amount: number) => {
    if (copyingTraderId) return;
    if (!kycDocument) {
      setCopyError("Upload KYC to continue trading.");
      return;
    }
    if (!kycStatus) {
      setCopyError("Your KYC is pending verification. Contact admin.");
      return;
    }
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

    const startedAt = new Date();
    const endsAt = new Date(
      startedAt.getTime() + trader.duration * 24 * 60 * 60 * 1000,
    );

    const { error: subscriptionError } = await supabase
    .from("copy_trader_subscriptions")
    .insert({
      user_id: user.id,
      copy_trader_id: trader.id,
      amount,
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

    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("locked_balance")
      .eq("profile_id", user.id)
      .single();

    if (walletError) {
      setCopyError("Copy started, but wallet update failed.");
    } else {
      const currentLocked = Number(wallet?.locked_balance ?? 0);
      const nextLocked = currentLocked + amount;
      const { error: walletUpdateError } = await supabase
        .from("wallets")
        .update({ locked_balance: nextLocked })
        .eq("profile_id", user.id);

      if (walletUpdateError) {
        setCopyError("Copy started, but wallet update failed.");
      }
    }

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

  

    if (didStartCopy && selectedTrader?.id === trader.id) {
      setSelectedTrader(null);
    }
    setCopyingTraderId(null);
  };

  useEffect(() => {
    let isMounted = true;

    const loadBalance = async () => {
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
        setAvailableBalance(0);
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
        setAvailableBalance(0);
        setIsLoadingBalance(false);
        return;
      }

      const balanceValue = Number(wallet.balance ?? 0);
      const lockedValue = Number(wallet.locked_balance ?? 0);
      setAvailableBalance(Math.max(0, balanceValue - lockedValue));
      setIsLoadingBalance(false);
    };

    void loadBalance();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const loadAdminStatus = async () => {
      const supabase = createClient();
      const profile = await getUserProfile(supabase);
      setIsAdmin(profile.role === "admin");
      setKycStatus(profile.kycStatus);
      setKycDocument(profile.kycDocument || "");
    };

    void loadAdminStatus();
  }, []);

  useEffect(() => {
    void loadTraders();
  }, [loadTraders]);

  const handleKycUpload = async (file: File) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
      "text/plain",
      "application/msword",
    ];
    const maxBytes = 3 * 1024 * 1024;
    if (!allowedTypes.includes(file.type)) {
      setKycUploadError("Allowed types: JPEG, PNG, PDF, TXT, DOC.");
      return;
    }
    if (file.size > maxBytes) {
      setKycUploadError("File must be 3MB or less.");
      return;
    }

    setKycUploadError("");
    setIsUploadingKyc(true);
    setKycFileName(file.name);

    try {
      const supabase = createClient();
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData.user) {
        setKycUploadError("Unable to confirm your session. Please try again.");
        return;
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${userData.user.id}/kyc/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("kyc-and-profile-pic")
        .upload(filePath, file, { upsert: false });

      if (uploadError) {
        setKycUploadError(uploadError.message);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("kyc-and-profile-pic")
        .getPublicUrl(filePath);
      if (!publicUrlData?.publicUrl) {
        setKycUploadError(
          "Upload succeeded, but the file URL could not be retrieved.",
        );
        return;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          kyc_document: publicUrlData.publicUrl,
          kyc_status: false,
        })
        .eq("id", userData.user.id)
        .eq("app", APP_NAME);
      if (profileError) {
        setKycUploadError("Unable to save KYC document. Please try again.");
        return;
      }

      setKycDocument(publicUrlData.publicUrl);
      setKycStatus(false);
    } catch (error) {
      setKycUploadError("Upload failed. Please try again.");
    } finally {
      setIsUploadingKyc(false);
    }
  };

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
                  {getInitials(topTrader?.name ?? "Top")}
                </div>
                <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">
                  Top trader
                </span>
              </div>
              <p className="mt-5 text-sm text-white/70">
                {topTrader
                  ? `${topTrader.name}${topTrader.handle ? ` · ${topTrader.handle}` : ""}`
                  : "No top trader selected yet."}
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-semibold">
                  {topTrader ? topTrader.roi : "--"}
                </span>
                <span className="text-xs uppercase tracking-[0.3em] text-white/60">
                  30D ROI
                </span>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-white/60">
                <span>Copiers</span>
                <span className="text-sm font-semibold text-white">
                  {topTrader ? topTrader.copiers : "--"}
                </span>
              </div>
              <button
                onClick={() => topTrader && handleOpenCopyModal(topTrader)}
                disabled={!topTrader || copyingTraderId === topTrader?.id}
                className="mt-6 w-full rounded-full bg-[#dfff3f] px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-[0_18px_40px_-26px_rgba(198,214,20,0.7)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {copyingTraderId === topTrader?.id ? "Copying..." : "Copy trader"}
              </button>
            </div>
          </div>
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
          {isAdmin ? (
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-sm transition hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" />
              Add copy trader
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3 ">
          {planTabs.map((tab) => {
            const isActive = activeTab === tab.value;
            console.log("Rendering tab:", tab.value, "isActive:", isActive);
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
        {adminActionError && (
          <div className="rounded-[20px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
            {adminActionError}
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
            visibleTraders.map((trader, index) => {
              const profilePicture = trader.profilePicture.trim();

              return (
                <article
                  key={trader.id}
                  className="group relative overflow-hidden rounded-[32px] border border-black/5 bg-gradient-to-br from-[#0c0c0c] via-[#0f1a1a] to-[#0b2a2a] p-5 text-white shadow-[0_35px_90px_-60px_rgba(0,0,0,0.85)] sm:p-6"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(223,255,63,0.18),transparent_55%)] opacity-0 transition duration-500 group-hover:opacity-100" />
                  <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div
                      className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full text-sm font-semibold text-white"
                      style={{
                        backgroundColor:
                          avatarColors[index % avatarColors.length],
                      }}
                    >
                      <span>{getInitials(trader.name)}</span>
                      {profilePicture ? (
                        <img
                          src={profilePicture}
                          alt={`${trader.name} profile`}
                          className="absolute inset-0 h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold">{trader.name}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/60">
                        <span>{trader.market}</span>
                      <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/80">
                        {formatTierLabel(trader.tier)}
                      </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:ml-auto sm:flex-nowrap">
                      <button
                        onClick={() => handleOpenCopyModal(trader)}
                        disabled={copyingTraderId === trader.id}
                        className="w-full rounded-full bg-[#dfff3f] px-4 py-1 text-xs font-semibold text-[#0c0c0c] shadow-[0_16px_40px_-26px_rgba(198,214,20,0.7)] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                      >
                        {copyingTraderId === trader.id ? "Copying..." : "Copy"}
                      </button>
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => handleToggleTopTrader(trader)}
                        disabled={togglingTopTraderId === trader.id}
                        aria-pressed={trader.isTopTrader}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] transition",
                          trader.isTopTrader
                            ? "border-[#dfff3f]/60 bg-[#dfff3f] text-[#0c0c0c]"
                            : "border-white/20 bg-white/5 text-white/80 hover:bg-white/10",
                          togglingTopTraderId === trader.id &&
                            "cursor-not-allowed opacity-70",
                        )}
                      >
                        <Star
                          className="h-3.5 w-3.5"
                          fill={trader.isTopTrader ? "currentColor" : "none"}
                        />
                        {trader.isTopTrader ? "Top" : "Set top"}
                      </button>
                    ) : null}
                    {isAdmin ? (
                      <>
                        <button
                          type="button"
                            onClick={() => handleOpenEditModal(trader)}
                            className="rounded-full border border-white/20 bg-white/5 p-2 text-white transition hover:bg-white/10"
                            aria-label={`Edit ${trader.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteModal(trader)}
                            disabled={deletingTraderId === trader.id}
                            className="rounded-full border border-white/20 bg-white/5 p-2 text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                            aria-label={`Delete ${trader.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : null}
                    </div>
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
                  <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">
                        Min amount
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {formatAmount(trader.minAmount)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">
                        Max amount
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {formatAmount(trader.maxAmount)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          {!isLoadingTraders &&
            !tradersError &&
            visibleTraders.length === 0 && (
              <div className="col-span-full rounded-[24px] border border-black/5 bg-[#f7f8fa] px-5 py-6 text-sm font-semibold text-[#7d838d]">
                No traders available.
              </div>
            )}
        </div>
      </section>
      {isFormOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.6)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  Copy trader
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  {formMode === "create" ? "Add copy trader" : "Edit copy trader"}
                </h2>
                {formMode === "edit" && editingTrader ? (
                  <p className="mt-1 text-sm text-[#7d838d]">
                    Updating {editingTrader.name || "trader profile"}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={handleCloseForm}
                className="rounded-full border border-black/10 p-2 text-[#0c0c0c] transition hover:-translate-y-0.5 hover:bg-[#f7f8fa]"
                aria-label="Close copy trader form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTrader} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  First name
                  <input
                    value={formState.firstName}
                    onChange={handleFormChange("firstName")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="Jane"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Last name
                  <input
                    value={formState.lastName}
                    onChange={handleFormChange("lastName")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="Doe"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c] sm:col-span-2">
                  Handle
                  <input
                    value={formState.handle}
                    onChange={handleFormChange("handle")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="@janedoe"
                  />
                </label>
                <label className="flex flex-col gap-3 text-sm font-semibold text-[#0c0c0c] sm:col-span-2">
                  Profile picture
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-[#f7f8fa] text-sm font-semibold text-[#7d838d]">
                      {profilePicturePreview ? (
                        <img
                          src={profilePicturePreview}
                          alt="Profile preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>{getInitials(`${formState.firstName} ${formState.lastName}`) || "CT"}</span>
                      )}
                    </div>
                    <div className="flex min-w-[220px] flex-1 flex-col gap-2">
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        disabled={isUploadingProfilePicture}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          void handleProfilePictureUpload(file);
                        }}
                        className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-xs shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                      />
                      <div className="flex items-center justify-between text-xs text-[#7d838d]">
                        <span>
                          {isUploadingProfilePicture
                            ? "Uploading..."
                            : profilePictureFileName || "JPEG or PNG"}
                        </span>
                        <span>Max 3MB</span>
                      </div>
                      {profilePictureError ? (
                        <span className="text-xs font-semibold text-rose-500">
                          {profilePictureError}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Tier
                  <select
                    value={formState.tier}
                    onChange={handleFormChange("tier")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                  >
                    {planTierOptions.map((tier) => (
                      <option key={tier} value={tier}>
                        {formatTierLabel(tier)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Duration (days)
                  <input
                    value={formState.duration}
                    onChange={handleFormChange("duration")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="30"
                    type="number"
                    min="0"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  ROI percent
                  <input
                    value={formState.roiPercent}
                    onChange={handleFormChange("roiPercent")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="12.5"
                    type="number"
                    step="0.01"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Win ratio
                  <input
                    value={formState.winRatio}
                    onChange={handleFormChange("winRatio")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="68"
                    type="number"
                    step="0.01"
                    min="0"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Subscribers count
                  <input
                    value={formState.subscribersCount}
                    onChange={handleFormChange("subscribersCount")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="1200"
                    type="number"
                    min="0"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Cumulative PnL
                  <input
                    value={formState.cumulativePnl}
                    onChange={handleFormChange("cumulativePnl")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="40210"
                    type="number"
                    step="0.01"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Min amount
                  <input
                    value={formState.minAmount}
                    onChange={handleFormChange("minAmount")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="500"
                    type="number"
                    step="0.01"
                    min="0"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Max amount
                  <input
                    value={formState.maxAmount}
                    onChange={handleFormChange("maxAmount")}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                    placeholder="10000"
                    type="number"
                    step="0.01"
                    min="0"
                  />
                </label>
              </div>

              {formError ? (
                <div className="rounded-[20px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
                  {formError}
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="flex-1 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingForm || isUploadingProfilePicture}
                  className={cn(
                    "flex-1 rounded-full px-4 py-2 text-sm font-semibold shadow-sm",
                    isSavingForm || isUploadingProfilePicture
                      ? "cursor-not-allowed bg-[#e5e7eb] text-[#9aa0a6]"
                      : "bg-[#0c0c0c] text-white",
                  )}
                >
                  {isSavingForm || isUploadingProfilePicture
                    ? "Saving..."
                    : formMode === "create"
                      ? "Add trader"
                      : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
      {isDeleteModalOpen && deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-md rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.6)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  Delete copy trader
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  Confirm deletion
                </h2>
                <p className="mt-2 text-sm text-[#7d838d]">
                  This will remove {deleteTarget.name || "this trader"} and their
                  profile data.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseDeleteModal}
                className="rounded-full border border-black/10 p-2 text-[#0c0c0c] transition hover:-translate-y-0.5 hover:bg-[#f7f8fa]"
                aria-label="Close delete confirmation modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCloseDeleteModal}
                className="flex-1 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-[#0c0c0c] shadow-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTrader}
                disabled={Boolean(deletingTraderId)}
                className={cn(
                  "flex-1 rounded-full px-4 py-2 text-sm font-semibold shadow-sm",
                  deletingTraderId
                    ? "cursor-not-allowed bg-[#e5e7eb] text-[#9aa0a6]"
                    : "bg-[#c1121f] text-white",
                )}
              >
                {deletingTraderId ? "Deleting..." : "Delete trader"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {selectedTrader && !kycDocument ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-md rounded-[28px] border border-amber-200 bg-amber-50 p-6 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.6)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-amber-700">
                  KYC required
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-amber-900">
                  Upload KYC to continue trading
                </h2>
                <p className="mt-2 text-sm text-amber-800">
                  Submit a valid document so we can verify your account.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedTrader(null);
                  setKycUploadError("");
                  setKycFileName("");
                }}
                className="rounded-full border border-amber-200 bg-amber-100 p-2 text-amber-900 transition hover:-translate-y-0.5 hover:bg-amber-200"
                aria-label="Close KYC modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <label className="flex flex-col gap-2 text-sm font-semibold text-amber-900">
                KYC document
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf,text/plain,application/msword"
                  disabled={isUploadingKyc}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    void handleKycUpload(file);
                  }}
                  className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-xs text-amber-900 shadow-inner shadow-amber-200/40 focus:outline-none focus:ring-2 focus:ring-amber-300"
                />
                <div className="flex items-center justify-between text-xs text-amber-800">
                  <span>
                    {isUploadingKyc
                      ? "Uploading..."
                      : kycFileName || "No file selected"}
                  </span>
                  <span>Max 3MB</span>
                </div>
              </label>
              {kycUploadError ? (
                <p className="text-xs font-semibold text-rose-600">
                  {kycUploadError}
                </p>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedTrader(null);
                  setKycUploadError("");
                  setKycFileName("");
                }}
                className="flex-1 rounded-full border border-amber-200 bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900 shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : selectedTrader && !kycStatus ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-md rounded-[28px] border border-amber-200 bg-amber-50 p-6 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.6)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-amber-700">
                  Verification pending
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-amber-900">
                  Contact support to continue
                </h2>
                <p className="mt-2 text-sm text-amber-800">
                  Your KYC document has been submitted and is awaiting review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrader(null)}
                className="rounded-full border border-amber-200 bg-amber-100 p-2 text-amber-900 transition hover:-translate-y-0.5 hover:bg-amber-200"
                aria-label="Close verification modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSelectedTrader(null)}
                className="flex-1 rounded-full border border-amber-200 bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900 shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : selectedTrader ? (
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
                  {selectedTrader.market} · {formatTierPlanLabel(selectedTrader.tier)}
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
            </div>

            <div className="mt-6 space-y-3">
              <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                Amount to copy
                <input
                  value={copyAmountInput}
                  onChange={(event) => setCopyAmountInput(event.target.value)}
                  className={cn(
                    "rounded-2xl border bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2",
                    copyAmountError
                      ? "border-rose-200 focus:ring-rose-200"
                      : "border-black/10 focus:ring-[#0c0c0c]",
                  )}
                  placeholder={`Min ${formatAmount(
                    selectedTrader.minAmount,
                  )}`}
                  type="number"
                  min={selectedTrader.minAmount}
                  max={selectedTrader.maxAmount}
                />
                <div className="flex flex-wrap items-center justify-between text-xs text-[#7d838d]">
                  <span>
                    Range: {formatAmount(selectedTrader.minAmount)} -{" "}
                    {formatAmount(selectedTrader.maxAmount)}
                  </span>
                  <span>
                    Available:{" "}
                    {isLoadingBalance
                      ? "Loading..."
                      : formatAmount(availableBalance)}
                  </span>
                </div>
              </label>

              {balanceError ? (
                <div className="rounded-[18px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                  {balanceError}
                </div>
              ) : null}

              {isCopyIneligible ? (
                <div className="rounded-[18px] border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
                  You are ineligible to copy this trade. Fund your account.
                </div>
              ) : null}

              {copyAmountError ? (
                <div className="rounded-[18px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                  {copyAmountError}
                </div>
              ) : null}
            </div>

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
       
              <button
                className={cn(
                  "flex-1 rounded-full px-4 py-2 text-sm font-semibold shadow-sm",
                  true
                    ? "bg-[#0c0c0c] text-white"
                    : "cursor-not-allowed bg-[#e5e7eb] text-[#9aa0a6]",
                )}
                disabled={
                  isLoadingBalance ||
                  balanceError !== "" ||
                  isCopyIneligible ||
                  Boolean(copyAmountError) ||
                  !Number.isFinite(parsedCopyAmount) ||
                  copyingTraderId === selectedTrader.id
                }
                onClick={() =>
                  Number.isFinite(parsedCopyAmount) &&
                  handleCopyTrader(selectedTrader, parsedCopyAmount)
                }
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
