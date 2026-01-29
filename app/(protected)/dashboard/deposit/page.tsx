"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  RefreshCcw,
  Copy,
  Plus,
  Pencil,
  Trash2,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/user";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { APP_NAME } from "@/lib/constants";

type RecentActivityItem = {
  amount: number | string;
  method: string;
  time: string;
  status: string;
};

type PaymentMethod = {
  id: string;
  name: string;
  label: string;
  rate: string;
  instant: boolean;
  address: string;
};

type AdminModalType =
  | "method-add"
  | "method-edit"
  | null;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const sanitizeAmountInput = (value: string) => {
  const normalized = value.replace(/[^\d.]/g, "");
  const [whole, ...rest] = normalized.split(".");
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join("")}`;
};

const DepositPage = () => {
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>(
    [],
  );
  const [isLoadingActivity, setIsLoadingActivity] = useState(true);
  const [activityError, setActivityError] = useState("");
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [isLoadingMethods, setIsLoadingMethods] = useState(true);
  const [methodsError, setMethodsError] = useState("");
  const [methodActionError, setMethodActionError] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [amountHasInvalidChars, setAmountHasInvalidChars] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAmountWarningOpen, setIsAmountWarningOpen] = useState(false);
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [evidenceFileName, setEvidenceFileName] = useState("");
  const [isUploadingEvidence, setIsUploadingEvidence] = useState(false);
  const [evidenceError, setEvidenceError] = useState("");
  const [adminModalType, setAdminModalType] = useState<AdminModalType>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSavingMethod, setIsSavingMethod] = useState(false);
  const [editingMethodId, setEditingMethodId] = useState<string | null>(null);
  const [isDeleteMethodOpen, setIsDeleteMethodOpen] = useState(false);
  const [deleteMethodTarget, setDeleteMethodTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [methodForm, setMethodForm] = useState({
    name: "",
    label: "",
    rate: "",
    instant: false,
    address: "",
  });
  const [copied, setCopied] = useState(false);
  const [hasSubmittedPayment, setHasSubmittedPayment] = useState(false);
  const minAmount = 200;
  const parsedAmount = useMemo(() => Number(amountInput), [amountInput]);
  const amountError = useMemo(() => {
    if (amountHasInvalidChars) return "Use numbers only.";
    if (amountInput === "") return "";
    if (Number.isNaN(amountInput)) return "Enter a valid amount.";
    if (parsedAmount < minAmount)
      return `Minimum amount is ${formatCurrency(minAmount)}.`;
    return "";
  }, [amountHasInvalidChars, amountInput, parsedAmount, minAmount]);
  const formattedAmount = useMemo(() => {
    if (!amountInput || amountError) return "";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(parsedAmount);
  }, [amountInput, amountError, parsedAmount]);
  const selectedPayment = methods.find(
    (method) => method.name === selectedMethod,
  );
  const paymentAddress = selectedPayment?.address ?? "";
  const isAmountValid =
    !amountError && amountInput !== "" && Number.isFinite(parsedAmount) && parsedAmount >= minAmount;
  const isMethodReady = isAmountValid && Boolean(selectedPayment);
  const hasOpenedPayment = isMethodReady && (isModalOpen || Boolean(evidenceUrl));
  const isEvidenceReady = Boolean(evidenceUrl);
  const stepCompletion = [
    isAmountValid,
    isMethodReady,
    hasOpenedPayment,
    isEvidenceReady,
    hasSubmittedPayment,
  ];
  const activeStepIndex = stepCompletion.findIndex((step) => !step);
  const currentStepIndex =
    activeStepIndex === -1 ? stepCompletion.length - 1 : activeStepIndex;
  const steps = [
    "Amount",
    "Payment Method",
    "Payment Details",
    "Evidence",
    "Review",
  ];
  const qrCodeUrl = useMemo(() => {
    if (!paymentAddress) return "";
    const encoded = encodeURIComponent(paymentAddress);
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encoded}`;
  }, [paymentAddress]);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      const supabase = createClient();
      const profile = await getUserProfile(supabase);
      if (isMounted) {
        setIsAdmin(profile.role === "admin");
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const loadMethods = async (isMountedRef?: { current: boolean }) => {
    setIsLoadingMethods(true);
    setMethodsError("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("methods")
      .select("id, name, label, rate, instant, address")
      .eq("app", APP_NAME)
      .order("name", { ascending: true });

    if (isMountedRef && !isMountedRef.current) return;

    if (error) {
      setMethodsError("Unable to load payment methods.");
      setMethods([]);
      setIsLoadingMethods(false);
      return;
    }

    const normalized =
      data?.map((method) => ({
        id: String(method.id),
        name: method.name ?? "",
        label: method.label ?? "",
        rate: method.rate ?? "",
        instant: Boolean(method.instant),
        address: method.address ?? "",
      })) ?? [];
    setMethods(normalized);
    if (!selectedMethod && normalized[0]) {
      setSelectedMethod(normalized[0].name);
    }
    setIsLoadingMethods(false);
  };

  useEffect(() => {
    const isMountedRef = { current: true };
    void loadMethods(isMountedRef);
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen && !hasSubmittedPayment) {
      setEvidenceUrl("");
      setEvidenceFileName("");
      setEvidenceError("");
      setIsUploadingEvidence(false);
    }
  }, [isModalOpen, hasSubmittedPayment]);

  useEffect(() => {
    setHasSubmittedPayment(false);
    setEvidenceUrl("");
    setEvidenceFileName("");
    setEvidenceError("");
  }, [amountInput, selectedMethod]);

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

  const loadRecentActivity = async (isMountedRef?: { current: boolean }) => {
    setIsLoadingActivity(true);
    setActivityError("");
    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (isMountedRef && !isMountedRef.current) return;

    if (userError || !user) {
      setActivityError("Unable to load recent activity.");
      setIsLoadingActivity(false);
      return;
    }

    const { data, error } = await supabase
      .from("transactions")
      .select("payment_mode, created_at, status, amount")
      .eq("user_id", user.id)
      .eq("type", "deposit")
      .order("created_at", { ascending: false })
      .limit(3);

    if (isMountedRef && !isMountedRef.current) return;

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

  useEffect(() => {
    const isMountedRef = { current: true };
    void loadRecentActivity(isMountedRef);
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handlePaymentDone = async () => {
    if (amountError || !selectedPayment) {
      setPaymentError("Please select a payment method.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setPaymentError("Enter a valid amount.");
      return;
    }
    if (!evidenceUrl) {
      setPaymentError("Upload payment evidence to continue.");
      return;
    }

    setPaymentError("");
    setIsSubmittingPayment(true);
    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setPaymentError("Unable to confirm your session. Please try again.");
      setIsSubmittingPayment(false);
      return;
    }

    const { data: transaction, error } = await supabase
      .from("transactions")
      .insert({
        user_id: user.id,
        profile_id: user.id,
        type: "deposit",
        amount: parsedAmount,
        payment_mode: selectedPayment.name,
        status: "pending",
        reference: evidenceUrl,
      })
      .select("id")
      .single();

    if (error) {
      setPaymentError("Unable to record the transaction. Please try again.");
      setIsSubmittingPayment(false);
      return;
    }

    const { data: existingProfileMethod, error: profileMethodLookupError } =
      await supabase
        .from("profiles_methods")
        .select("profile_id")
        .eq("profile_id", user.id)
        .eq("method_id", selectedPayment.id)
        .maybeSingle();

    if (profileMethodLookupError) {
      toast({
        variant: "destructive",
        title: "Method check failed",
        description: "Unable to check profile method usage.",
      });
    } else if (!existingProfileMethod) {
      const { error: profileMethodError } = await supabase
        .from("profiles_methods")
        .insert({
          profile_id: user.id,
          method_id: selectedPayment.id,
        });

      if (profileMethodError) {
        toast({
          variant: "destructive",
          title: "Method save failed",
          description: "Unable to record profile method usage.",
        });
      }
    }

    await loadRecentActivity();
    setIsSubmittingPayment(false);
    setIsModalOpen(false);
    setHasSubmittedPayment(true);
  };

  const openAddMethodModal = () => {
    setMethodActionError("");
    setEditingMethodId(null);
    setMethodForm({
      name: "",
      label: "",
      rate: "",
      instant: false,
      address: "",
    });
    setAdminModalType("method-add");
  };

  const openEditMethodModal = (method: PaymentMethod) => {
    setMethodActionError("");
    setEditingMethodId(method.id);
    setMethodForm({
      name: method.name,
      label: method.label,
      rate: method.rate,
      instant: method.instant,
      address: method.address,
    });
    setAdminModalType("method-edit");
  };

  const handleSaveMethod = async () => {
    if (!methodForm.name.trim()) {
      setMethodActionError("Method name is required.");
      return;
    }
    setMethodActionError("");
    setIsSavingMethod(true);
    const supabase = createClient();
    const payload = {
      name: methodForm.name.trim(),
      label: methodForm.label.trim(),
      rate: methodForm.rate.trim(),
      instant: Boolean(methodForm.instant),
      address: methodForm.address.trim(),
      app: APP_NAME,
    };
    const { error } =
      adminModalType === "method-edit" && editingMethodId
        ? await supabase.from("methods").update(payload).eq("id", editingMethodId)
        : await supabase.from("methods").insert(payload);

    if (error) {
      setMethodActionError("Unable to save method. Please try again.");
      setIsSavingMethod(false);
      return;
    }

    toast({
      title:
        adminModalType === "method-edit"
          ? "Payment method updated"
          : "Payment method added",
      description:
        adminModalType === "method-edit"
          ? "Your changes have been saved."
          : "The payment method is ready to use.",
    });
    await loadMethods();
    setIsSavingMethod(false);
    setAdminModalType(null);
  };

  const handleDeleteMethod = (methodId: string, methodName: string) => {
    setMethodActionError("");
    setDeleteMethodTarget({ id: methodId, name: methodName });
    setIsDeleteMethodOpen(true);
  };

  const confirmDeleteMethod = async () => {
    if (!deleteMethodTarget) return;
    setMethodActionError("");
    const supabase = createClient();
    const { error } = await supabase
      .from("methods")
      .delete()
      .eq("id", deleteMethodTarget.id);
    if (error) {
      setMethodActionError("Unable to delete payment method.");
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: "Unable to delete payment method.",
      });
      return;
    }
    setMethods((prev) =>
      prev.filter((method) => method.id !== deleteMethodTarget.id),
    );
    toast({
      title: "Payment method deleted",
      description: "The payment method has been removed.",
    });
    setIsDeleteMethodOpen(false);
    setDeleteMethodTarget(null);
  };

  const handleCopy = async () => {
    if (!paymentAddress) return;
    await navigator.clipboard.writeText(paymentAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleContinueToPayment = () => {
    if (amountError || !amountInput || parsedAmount < minAmount) {
      setIsAmountWarningOpen(true);
      return;
    }
    setIsModalOpen(true);
  };

  const handleEvidenceUpload = async (file: File) => {
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    const maxBytes = 3 * 1024 * 1024;
    if (!allowedTypes.includes(file.type)) {
      setEvidenceError("Allowed types: JPEG, PNG, PDF.");
      return;
    }
    if (file.size > maxBytes) {
      setEvidenceError("File must be 3MB or less.");
      return;
    }

    setEvidenceError("");
    setPaymentError("");
    setIsUploadingEvidence(true);
    setEvidenceFileName(file.name);
    setEvidenceUrl("");

    try {
      const supabase = createClient();
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData.user) {
        setEvidenceError("Unable to confirm your session. Please try again.");
        return;
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${userData.user.id}/deposit-evidence/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("kyc-and-profile-pic")
        .upload(filePath, file, { upsert: false });

      if (uploadError) {
        setEvidenceError(uploadError.message);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("kyc-and-profile-pic")
        .getPublicUrl(filePath);
      if (!publicUrlData?.publicUrl) {
        setEvidenceError(
          "Upload succeeded, but the file URL could not be retrieved.",
        );
        return;
      }

      setEvidenceUrl(publicUrlData.publicUrl);
    } catch (error) {
      setEvidenceError("Upload failed. Please try again.");
    } finally {
      setIsUploadingEvidence(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 text-white">
      <div className="rounded-[32px] border border-white/10 bg-gradient-to-br from-[#0c0c0c] via-[#0f1b1a] to-[#0b2a2a] p-6 text-white shadow-[0_50px_120px_-80px_rgba(3,18,18,0.9)]">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">
            Make a deposit
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Add funds securely</h1>
          <p className="mt-2 text-sm text-white/70">
            Choose a payment method and upload your payment evidence to finish.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <button className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:-translate-y-0.5">
            <RefreshCcw className="h-4 w-4" />
            Transaction history
          </button>
        </div>

        <div className="mt-8 rounded-[24px] border border-white/10 bg-white/5 p-4">
          <div className="overflow-x-auto">
            <div className="relative min-w-[560px] px-2 pb-2">
              <div className="absolute left-4 right-4 top-4 h-px bg-white/10" />
              <div className="relative z-10 flex items-center justify-between">
                {steps.map((label, index) => {
                  const isComplete = stepCompletion[index];
                  const isActive = index === currentStepIndex;
                  return (
                    <div key={label} className="flex flex-col items-center gap-2">
                      <div
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition",
                          isComplete
                            ? "border-[#4ade80] bg-[#4ade80] text-black"
                            : isActive
                              ? "border-white/60 bg-white/10 text-white"
                              : "border-white/10 bg-white/5 text-white/60",
                        )}
                      >
                        {isComplete ? <Check className="h-4 w-4" /> : index + 1}
                      </div>
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          isComplete || isActive ? "text-white" : "text-white/60",
                        )}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-5">
          <label className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-white/5 p-5">
            <span className="text-xs uppercase tracking-[0.3em] text-white/60">
              Amount to deposit
            </span>
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm font-semibold shadow-inner shadow-black/50 focus-within:ring-2 focus-within:ring-[#4ade80]">
              <input
                type="number"
                placeholder="Enter amount"
                value={amountInput}
                min={minAmount}
                inputMode="decimal"
                onChange={(event) => {
                  const nextValue = event.target.value;
                  const dotMatches = nextValue.match(/\./g) ?? [];
                  const hasInvalidChars =
                    /[^0-9.]/.test(nextValue) || dotMatches.length > 1;
                  setAmountHasInvalidChars(hasInvalidChars);
                  setAmountInput(sanitizeAmountInput(nextValue));
                }}
                className="w-full border-none bg-transparent text-lg text-white placeholder:text-white/40 focus:outline-none"
              />
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>
                  {formattedAmount
                    ? `Selected: ${formattedAmount}`
                    : `Min: ${formatCurrency(minAmount)}`}
                </span>
                <span>No fees applied</span>
              </div>
              {amountError ? (
                <p className="text-xs font-semibold text-rose-400">
                  {amountError}
                </p>
              ) : null}
            </div>
          </label>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Select payment method
            </p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {isLoadingMethods && (
                <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-6 text-sm text-white/60">
                  Loading methods...
                </div>
              )}
              {!isLoadingMethods && methodsError && (
                <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-6 text-sm text-white/60">
                  {methodsError}
                </div>
              )}
              {!isLoadingMethods &&
                !methodsError &&
                methods.map((method) => {
                  const isActive = selectedMethod === method.name;
                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.name)}
                      className={cn(
                        "flex flex-col gap-4 rounded-[24px] border px-4 py-4 text-left shadow-[0_30px_80px_-60px_rgba(0,0,0,0.85)] transition",
                        isActive
                          ? "border-[#4ade80] bg-white/10"
                          : "border-white/10 bg-white/5 hover:border-white/30",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-base font-semibold">
                            {method.name}
                          </p>
                          <p className="text-xs text-white/60">
                            {method.label}
                          </p>
                        </div>
                        {isAdmin && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                openEditMethodModal(method);
                              }}
                              className="rounded-full border border-white/10 bg-white/10 p-1 text-white transition hover:-translate-y-0.5"
                              aria-label={`Edit ${method.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleDeleteMethod(method.id, method.name);
                              }}
                              className="rounded-full border border-white/10 bg-white/10 p-1 text-white transition hover:-translate-y-0.5"
                              aria-label={`Delete ${method.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                        <span
                          className={cn(
                            "h-5 w-5 rounded-full border-2",
                            isActive ? "border-[#4ade80]" : "border-white/20",
                          )}
                        >
                          <span
                            className={cn(
                              "block h-full w-full rounded-full transition",
                              isActive ? "bg-[#4ade80]" : "bg-transparent",
                            )}
                          />
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-white/60">
                        <span className="inline-flex items-center gap-2">
                          {method.instant
                            ? "⚡ Instant processing"
                            : "Standard processing"}
                        </span>
                        <span>{method.rate}</span>
                      </div>
                    </button>
                  );
                })}
              {!isLoadingMethods && !methodsError && isAdmin && (
                <button
                  type="button"
                  onClick={openAddMethodModal}
                  className="flex flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-white/15 bg-white/5 px-4 py-6 text-sm font-semibold text-white/60 transition hover:border-white/40"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white">
                    <Plus className="h-5 w-5" />
                  </span>
                  Add method
                </button>
              )}
              {!isLoadingMethods && !methodsError && methods.length === 0 && (
                <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-6 text-sm text-white/60">
                  No payment methods available.
                </div>
              )}
            </div>
          </div>
        </div>

        <Button
          className="mt-8 w-full rounded-2xl bg-[#4ade80] py-5 text-base font-semibold text-black hover:bg-[#3ccf70]"
          onClick={handleContinueToPayment}
        >
          Continue to payment <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-[32px] border border-white/10 bg-gradient-to-br from-[#0c0c0c] via-[#0f1b1a] to-[#0b2a2a] p-6 text-white shadow-[0_50px_120px_-80px_rgba(3,18,18,0.9)]">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Recent activity
            </p>
            <h3 className="mt-2 text-2xl font-semibold">Latest deposits</h3>
          </div>
          <Link href="/dashboard/transactions">
            <button className="text-sm font-semibold text-white/80 underline-offset-4 hover:underline">
              View all
            </button>
          </Link>
        </div>

        <div className="space-y-4">
          {isLoadingActivity && (
            <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4 text-sm text-white/60">
              Loading activity...
            </div>
          )}
          {!isLoadingActivity && activityError && (
            <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4 text-sm text-white/60">
              {activityError}
            </div>
          )}
          {!isLoadingActivity &&
            !activityError &&
            recentActivity.map((activity) => (
              <div
                key={`${activity.amount}-${activity.method}-${activity.time}`}
                className="flex items-center justify-between rounded-[24px] border border-white/10 bg-white/5 px-4 py-4 text-sm"
              >
                <div>
                  <p className="text-base font-semibold">
                    {formatCurrency(Number(activity.amount))}
                  </p>
                  <p className="text-xs text-white/60">{activity.method}</p>
                </div>
                <div className="flex flex-col items-end text-xs text-white/60">
                  <span>{activity.time}</span>
                  <span
                    className={cn(
                      "mt-1 rounded-full px-3 py-1 font-semibold",
                      activity.status === "Completed"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : activity.status === "Failed"
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-amber-500/15 text-amber-300",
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
              <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4 text-sm text-white/60">
                No recent deposits yet.
              </div>
            )}
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg border border-white/10 bg-[#0c0c0c] text-white">
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Payment details
            </p>
            <DialogTitle className="text-2xl font-semibold">
              Send {formattedAmount || "payment"}
            </DialogTitle>
          </DialogHeader>

          <div className="mt-2 flex flex-col items-center gap-4 rounded-[24px] border border-white/10 bg-white/5 p-5">
            <div className="rounded-[18px] border border-white/10 bg-black/40 p-3 shadow-inner shadow-black/40">
              {qrCodeUrl ? (
                <img
                  src={qrCodeUrl}
                  alt={`${selectedMethod} QR code`}
                  className="h-48 w-48 rounded-xl"
                />
              ) : (
                <div className="flex h-48 w-48 items-center justify-center rounded-xl bg-white/10 text-sm text-white/60">
                  QR code unavailable
                </div>
              )}
            </div>
            <div className="w-full">
              <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                {selectedMethod} address
              </p>
              <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 px-3 py-3 text-sm font-semibold text-white shadow-inner shadow-black/40">
                <span className="min-w-0 flex-1 break-all">
                  {paymentAddress || "—"}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                Payment evidence
              </p>
              <p className="mt-2 text-sm text-white/60">
                Upload a screenshot or receipt to verify your deposit.
              </p>
            </div>
            <label className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white shadow-inner shadow-black/40">
              <span>Evidence file</span>
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                disabled={isUploadingEvidence}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  void handleEvidenceUpload(file);
                }}
                className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white"
              />
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>
                  {isUploadingEvidence
                    ? "Uploading..."
                    : evidenceFileName || "No file selected"}
                </span>
                <span>Max 3MB</span>
              </div>
            </label>
            {evidenceUrl ? (
              <a
                href={evidenceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-white underline-offset-4 hover:underline"
              >
                View uploaded evidence
              </a>
            ) : (
              <p className="text-xs text-white/60">
                Upload required to enable payment confirmation.
              </p>
            )}
            {evidenceError && (
              <p className="text-xs font-semibold text-rose-400">
                {evidenceError}
              </p>
            )}
          </div>

          <Button
            className="mt-6 w-full rounded-2xl bg-[#4ade80] py-5 text-base font-semibold text-black hover:bg-[#3ccf70]"
            onClick={handlePaymentDone}
            disabled={isSubmittingPayment || isUploadingEvidence || !evidenceUrl}
          >
            {isSubmittingPayment ? "Saving..." : "Payment done"}
          </Button>
          {paymentError && (
            <p className="mt-3 text-sm font-semibold text-rose-400">
              {paymentError}
            </p>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isAmountWarningOpen} onOpenChange={setIsAmountWarningOpen}>
        <DialogContent className="max-w-md border border-amber-500/30 bg-amber-500/10 text-amber-100">
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-200">
              Action required
            </p>
            <DialogTitle className="text-2xl font-semibold text-amber-100">
              Enter a valid amount
            </DialogTitle>
          </DialogHeader>
          <p className="mt-2 text-sm text-amber-100/80">
            Please enter an amount above {formatCurrency(minAmount)} and select
            a payment method to continue.
          </p>
          <div className="mt-6 flex justify-end">
            <Button
              className="rounded-full bg-amber-500 px-5 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-400"
              onClick={() => setIsAmountWarningOpen(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={adminModalType !== null}
        onOpenChange={(open) => {
          if (!open) {
            setAdminModalType(null);
          }
        }}
      >
        <DialogContent className="max-w-lg border border-white/10 bg-[#0c0c0c] text-white">
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Admin tools
            </p>
            <DialogTitle className="text-2xl font-semibold">
              {adminModalType === "method-add"
                ? "Add payment method"
                : "Edit payment method"}
            </DialogTitle>
          </DialogHeader>

          {(adminModalType === "method-add" ||
            adminModalType === "method-edit") && (
            <div className="mt-2 space-y-4">
              <label className="flex flex-col gap-2 text-sm font-semibold text-white">
                Method name
                <input
                  type="text"
                  value={methodForm.name}
                  onChange={(event) =>
                    setMethodForm((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                  className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold text-white">
                Label
                <input
                  type="text"
                  value={methodForm.label}
                  onChange={(event) =>
                    setMethodForm((prev) => ({
                      ...prev,
                      label: event.target.value,
                    }))
                  }
                  className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold text-white">
                  Rate
                  <input
                    type="text"
                    value={methodForm.rate}
                    onChange={(event) =>
                      setMethodForm((prev) => ({
                        ...prev,
                        rate: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-white">
                  Instant processing
                  <select
                    value={methodForm.instant ? "yes" : "no"}
                    onChange={(event) =>
                      setMethodForm((prev) => ({
                        ...prev,
                        instant: event.target.value === "yes",
                      }))
                    }
                    className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-2 text-sm font-semibold text-white">
                Address
                <input
                  type="text"
                  value={methodForm.address}
                  onChange={(event) =>
                    setMethodForm((prev) => ({
                      ...prev,
                      address: event.target.value,
                    }))
                  }
                  className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white"
                />
              </label>
              {methodActionError ? (
                <p className="text-sm font-semibold text-rose-400">
                  {methodActionError}
                </p>
              ) : null}
              <Button
                className="w-full rounded-2xl bg-[#4ade80] py-5 text-base font-semibold text-black hover:bg-[#3ccf70]"
                onClick={handleSaveMethod}
                disabled={isSavingMethod}
              >
                {isSavingMethod ? "Saving..." : "Save method"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={isDeleteMethodOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsDeleteMethodOpen(false);
            setDeleteMethodTarget(null);
          }
        }}
      >
        <DialogContent className="max-w-md border border-white/10 bg-[#0c0c0c] text-white">
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Confirm delete
            </p>
            <DialogTitle className="text-2xl font-semibold">
              Delete payment method
            </DialogTitle>
          </DialogHeader>
          <p className="mt-2 text-sm text-white/70">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-white">
              {deleteMethodTarget?.name ?? "this method"}
            </span>
            ?
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              className="flex-1 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
              onClick={() => {
                setIsDeleteMethodOpen(false);
                setDeleteMethodTarget(null);
              }}
            >
              No, keep
            </Button>
            <Button
              className="flex-1 rounded-full bg-rose-500/80 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500"
              onClick={confirmDeleteMethod}
            >
              Yes, delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DepositPage;
