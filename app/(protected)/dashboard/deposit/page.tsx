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

type RecentActivityItem = {
  amount: number | string;
  method: string;
  time: string;
  status: string;
};

type Plan = {
  id: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  roi: string;
  duration: string;
  support: string;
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
  | "plan-add"
  | "plan-edit"
  | "method-add"
  | "method-edit"
  | null;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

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
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [planError, setPlanError] = useState("");
  const [planActionError, setPlanActionError] = useState("");
  const [methodActionError, setMethodActionError] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adminModalType, setAdminModalType] = useState<AdminModalType>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [isSavingMethod, setIsSavingMethod] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editingMethodId, setEditingMethodId] = useState<string | null>(null);
  const [planForm, setPlanForm] = useState({
    name: "",
    minAmount: "",
    maxAmount: "",
    roi: "",
    duration: "",
    support: "",
  });
  const [methodForm, setMethodForm] = useState({
    name: "",
    label: "",
    rate: "",
    instant: false,
    address: "",
  });
  const [copied, setCopied] = useState(false);
  const selectedPlanData = useMemo(
    () => plans.find((plan) => plan.name === selectedPlan) ?? plans[0],
    [selectedPlan],
  );
  const minAmount = selectedPlanData?.minAmount ?? 0;
  const maxAmount = selectedPlanData?.maxAmount ?? 0;
  const parsedAmount = useMemo(() => Number(amountInput), [amountInput]);
  const amountError = useMemo(() => {
    if (amountInput === "") return "";
    if (Number.isNaN(parsedAmount)) return "Enter a valid amount.";
    if (parsedAmount < minAmount)
      return `Minimum amount is ${formatCurrency(minAmount)}.`;
    if (parsedAmount > maxAmount)
      return `Maximum amount is ${formatCurrency(maxAmount)}.`;
    return "";
  }, [amountInput, parsedAmount, minAmount, maxAmount]);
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
    if (amountError || !selectedPlanData || !selectedPayment) {
      setPaymentError("Please select a plan and payment method.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setPaymentError("Enter a valid amount.");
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
        type: "deposit",
        amount: parsedAmount,
        payment_mode: selectedPayment.name,
        status: "pending",
        plan_id: selectedPlanData.id,
      })
      .select("id")
      .single();

    if (error) {
      setPaymentError("Unable to record the transaction. Please try again.");
      setIsSubmittingPayment(false);
      return;
    }

    const { error: planError } = await supabase
      .from("deposited_plans")
      .insert({
        user_id: user.id,
        plan_id: selectedPlanData.id,
        transaction_id: transaction?.id,
        amount: parsedAmount,
        active: false,
        name: selectedPlanData.name,
        duration: selectedPlanData.duration,
      });

    if (planError) {
      setPaymentError("Unable to record the deposited plan. Please try again.");
      setIsSubmittingPayment(false);
      return;
    }

    await loadRecentActivity();
    setIsSubmittingPayment(false);
    setIsModalOpen(false);
  };

  const loadPlans = async (isMountedRef?: { current: boolean }) => {
    setIsLoadingPlans(true);
    setPlanError("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("user_plans")
      .select("id, name, min_amount, max_amount, roi, duration, support")
      .order("min_amount", { ascending: true });

    if (isMountedRef && !isMountedRef.current) return;

    if (error) {
      setPlanError("Unable to load plans.");
      setPlans([]);
      setIsLoadingPlans(false);
      return;
    }

    const normalized =
      data?.map((plan) => ({
        id: String(plan.id),
        name: plan.name ?? "",
        minAmount: Number(plan.min_amount ?? 0),
        maxAmount: Number(plan.max_amount ?? 0),
        roi: plan.roi ?? "",
        duration: plan.duration ?? "",
        support: plan.support ?? "",
      })) ?? [];
    setPlans(normalized);
    if (!selectedPlan && normalized[0]) {
      setSelectedPlan(normalized[0].name);
      setAmountInput(String(normalized[0].minAmount));
    }
    setIsLoadingPlans(false);
  };

  useEffect(() => {
    const isMountedRef = { current: true };
    void loadPlans(isMountedRef);
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const openAddPlanModal = () => {
    setPlanActionError("");
    setEditingPlanId(null);
    setPlanForm({
      name: "",
      minAmount: "",
      maxAmount: "",
      roi: "",
      duration: "",
      support: "",
    });
    setAdminModalType("plan-add");
  };

  const openEditPlanModal = (plan: Plan) => {
    setPlanActionError("");
    setEditingPlanId(plan.id);
    setPlanForm({
      name: plan.name,
      minAmount: String(plan.minAmount),
      maxAmount: String(plan.maxAmount),
      roi: plan.roi,
      duration: plan.duration,
      support: plan.support,
    });
    setAdminModalType("plan-edit");
  };

  const handleSavePlan = async () => {
    const minValue = Number(planForm.minAmount);
    const maxValue = Number(planForm.maxAmount);
    if (!planForm.name.trim()) {
      setPlanActionError("Plan name is required.");
      return;
    }
    if (Number.isNaN(minValue) || Number.isNaN(maxValue)) {
      setPlanActionError("Enter valid min and max amounts.");
      return;
    }
    if (minValue > maxValue) {
      setPlanActionError("Minimum amount cannot exceed maximum amount.");
      return;
    }

    setPlanActionError("");
    setIsSavingPlan(true);
    const supabase = createClient();
    const payload = {
      name: planForm.name.trim(),
      min_amount: minValue,
      max_amount: maxValue,
      roi: planForm.roi.trim(),
      duration: planForm.duration.trim(),
      support: planForm.support.trim(),
    };

    const { error } =
      adminModalType === "plan-edit" && editingPlanId
        ? await supabase.from("user_plans").update(payload).eq("id", editingPlanId)
        : await supabase.from("user_plans").insert(payload);

    if (error) {
      setPlanActionError("Unable to save plan. Please try again.");
      setIsSavingPlan(false);
      return;
    }

    await loadPlans();
    setIsSavingPlan(false);
    setAdminModalType(null);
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

    await loadMethods();
    setIsSavingMethod(false);
    setAdminModalType(null);
  };

  const handleDeleteMethod = async (methodId: string) => {
    const confirmed = window.confirm("Delete this payment method?");
    if (!confirmed) return;
    setMethodActionError("");
    const supabase = createClient();
    const { error } = await supabase.from("methods").delete().eq("id", methodId);
    if (error) {
      setMethodActionError("Unable to delete payment method.");
      return;
    }
    setMethods((prev) => prev.filter((method) => method.id !== methodId));
  };

  const handleCopy = async () => {
    if (!paymentAddress) return;
    await navigator.clipboard.writeText(paymentAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-8 text-[#0c0c0c]">
      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Make a deposit
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Add funds securely</h1>
          </div>
          <button className="inline-flex items-center gap-2 text-sm font-semibold text-[#0c0c0c] hover:-translate-y-0.5">
            <RefreshCcw className="h-4 w-4" />
            Transaction history
          </button>
        </div>

        <div className="mt-8 space-y-5">
          <label className="flex flex-col gap-3 rounded-[24px] border border-[#0c0c0c]/10 bg-[#f7f8fa] p-5">
            <span className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Amount to deposit
            </span>
            <div className="flex flex-col gap-3 rounded-2xl border border-[#0c0c0c]/10 bg-white px-4 py-3 text-sm font-semibold shadow-inner shadow-black/5 focus-within:ring-2 focus-within:ring-[#0c0c0c]">
              <input
                type="number"
                placeholder="Enter amount"
                value={amountInput}
                min={minAmount}
                max={maxAmount}
                onChange={(event) => setAmountInput(event.target.value)}
                className="w-full border-none bg-transparent text-lg placeholder:text-[#b1b6c4] focus:outline-none"
              />
              <div className="flex items-center justify-between text-xs text-[#7d838d]">
                <span>
                  {formattedAmount
                    ? `Selected: ${formattedAmount}`
                    : `Min: ${formatCurrency(minAmount)} · Max: ${formatCurrency(maxAmount)}`}
                </span>
                <span>No fees applied</span>
              </div>
              {amountError ? (
                <p className="text-xs font-semibold text-rose-500">
                  {amountError}
                </p>
              ) : null}
            </div>
          </label>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Select payment method
            </p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {isLoadingMethods && (
                <div className="rounded-[24px] border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
                  Loading methods...
                </div>
              )}
              {!isLoadingMethods && methodsError && (
                <div className="rounded-[24px] border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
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
                          ? "border-[#0c0c0c] bg-[#fdfef5]"
                          : "border-black/5 bg-white/90 hover:border-[#0c0c0c]/80",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-base font-semibold">
                            {method.name}
                          </p>
                          <p className="text-xs text-[#7d838d]">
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
                              className="rounded-full border border-black/10 bg-white p-1 text-[#0c0c0c] transition hover:-translate-y-0.5"
                              aria-label={`Edit ${method.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                void handleDeleteMethod(method.id);
                              }}
                              className="rounded-full border border-black/10 bg-white p-1 text-[#0c0c0c] transition hover:-translate-y-0.5"
                              aria-label={`Delete ${method.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                        <span
                          className={cn(
                            "h-5 w-5 rounded-full border-2",
                            isActive ? "border-[#0c0c0c]" : "border-black/10",
                          )}
                        >
                          <span
                            className={cn(
                              "block h-full w-full rounded-full transition",
                              isActive ? "bg-[#0c0c0c]" : "bg-transparent",
                            )}
                          />
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#7d838d]">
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
                  className="flex flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-black/10 bg-white/80 px-4 py-6 text-sm font-semibold text-[#7d838d] transition hover:border-[#0c0c0c]/50"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-[#0c0c0c]">
                    <Plus className="h-5 w-5" />
                  </span>
                  Add method
                </button>
              )}
              {!isLoadingMethods && !methodsError && methods.length === 0 && (
                <div className="rounded-[24px] border border-black/5 bg-white/90 px-4 py-6 text-sm text-[#7d838d]">
                  No payment methods available.
                </div>
              )}
            </div>
          </div>
        </div>

        <Button
          className="mt-8 w-full rounded-2xl bg-[#0c0c0c] py-5 text-base font-semibold text-white hover:bg-[#111]"
          onClick={() => setIsModalOpen(true)}
        >
          Continue to payment <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-[32px] border border-black/5 bg-white/90 p-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.8)]">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Recent activity
            </p>
            <h3 className="mt-2 text-2xl font-semibold">Latest deposits</h3>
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
                No recent deposits yet.
              </div>
            )}
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Payment details
            </p>
            <DialogTitle className="text-2xl font-semibold">
              Send {formattedAmount || "payment"}
            </DialogTitle>
          </DialogHeader>

          <div className="mt-2 flex flex-col items-center gap-4 rounded-[24px] border border-black/5 bg-[#f7f8fa] p-5">
            <div className="rounded-[18px] border border-black/10 bg-white p-3 shadow-inner shadow-black/5">
              {qrCodeUrl ? (
                <img
                  src={qrCodeUrl}
                  alt={`${selectedMethod} QR code`}
                  className="h-48 w-48 rounded-xl"
                />
              ) : (
                <div className="flex h-48 w-48 items-center justify-center rounded-xl bg-[#f0f2f5] text-sm text-[#7d838d]">
                  QR code unavailable
                </div>
              )}
            </div>
            <div className="w-full">
              <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                {selectedMethod} address
              </p>
              <div className="mt-3 flex items-center gap-3 rounded-2xl border border-black/10 bg-white px-3 py-3 text-sm font-semibold text-[#0c0c0c] shadow-inner shadow-black/5">
                <span className="truncate">{paymentAddress || "—"}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="ml-auto inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#f7f8fa] px-3 py-2 text-xs font-semibold text-[#0c0c0c] transition hover:-translate-y-0.5"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>

          <Button
            className="mt-6 w-full rounded-2xl bg-[#0c0c0c] py-5 text-base font-semibold text-white hover:bg-[#111]"
            onClick={handlePaymentDone}
            disabled={isSubmittingPayment}
          >
            {isSubmittingPayment ? "Saving..." : "Payment done"}
          </Button>
          {paymentError && (
            <p className="mt-3 text-sm font-semibold text-rose-500">
              {paymentError}
            </p>
          )}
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Admin tools
            </p>
            <DialogTitle className="text-2xl font-semibold">
              {adminModalType === "plan-add"
                ? "Add plan"
                : adminModalType === "plan-edit"
                  ? "Edit plan"
                  : adminModalType === "method-add"
                    ? "Add payment method"
                    : "Edit payment method"}
            </DialogTitle>
          </DialogHeader>

          {adminModalType === "plan-add" || adminModalType === "plan-edit" ? (
            <div className="mt-2 space-y-4">
              <label className="flex flex-col gap-2 text-sm font-semibold">
                Plan name
                <input
                  type="text"
                  value={planForm.name}
                  onChange={(event) =>
                    setPlanForm((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                  className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold">
                  Min amount
                  <input
                    type="number"
                    value={planForm.minAmount}
                    onChange={(event) =>
                      setPlanForm((prev) => ({
                        ...prev,
                        minAmount: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold">
                  Max amount
                  <input
                    type="number"
                    value={planForm.maxAmount}
                    onChange={(event) =>
                      setPlanForm((prev) => ({
                        ...prev,
                        maxAmount: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                  />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold">
                  ROI
                  <input
                    type="text"
                    value={planForm.roi}
                    onChange={(event) =>
                      setPlanForm((prev) => ({
                        ...prev,
                        roi: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold">
                  Duration
                  <input
                    type="text"
                    value={planForm.duration}
                    onChange={(event) =>
                      setPlanForm((prev) => ({
                        ...prev,
                        duration: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-2 text-sm font-semibold">
                Support
                <input
                  type="text"
                  value={planForm.support}
                  onChange={(event) =>
                    setPlanForm((prev) => ({
                      ...prev,
                      support: event.target.value,
                    }))
                  }
                  className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                />
              </label>
              {planActionError ? (
                <p className="text-sm font-semibold text-rose-500">
                  {planActionError}
                </p>
              ) : null}
              <Button
                className="w-full rounded-2xl bg-[#0c0c0c] py-5 text-base font-semibold text-white hover:bg-[#111]"
                onClick={handleSavePlan}
                disabled={isSavingPlan}
              >
                {isSavingPlan ? "Saving..." : "Save plan"}
              </Button>
            </div>
          ) : (
            <div className="mt-2 space-y-4">
              <label className="flex flex-col gap-2 text-sm font-semibold">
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
                  className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold">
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
                  className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold">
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
                    className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold">
                  Instant processing
                  <select
                    value={methodForm.instant ? "yes" : "no"}
                    onChange={(event) =>
                      setMethodForm((prev) => ({
                        ...prev,
                        instant: event.target.value === "yes",
                      }))
                    }
                    className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-2 text-sm font-semibold">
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
                  className="rounded-2xl border border-black/10 px-4 py-3 text-sm"
                />
              </label>
              {methodActionError ? (
                <p className="text-sm font-semibold text-rose-500">
                  {methodActionError}
                </p>
              ) : null}
              <Button
                className="w-full rounded-2xl bg-[#0c0c0c] py-5 text-base font-semibold text-white hover:bg-[#111]"
                onClick={handleSaveMethod}
                disabled={isSavingMethod}
              >
                {isSavingMethod ? "Saving..." : "Save method"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DepositPage;
