import type { SupabaseClient, User } from "@supabase/supabase-js";
 
export type UserProfile = {
  firstName: string;
  lastName: string;
  fullName: string;
  initials: string;
  displayName: string;
  role: string;
  kycStatus: boolean;
  kycDocument: string;
  profilePicture: string;
  app?: string;
};

const buildProfile = (
  user: User | null,
  profileData?: {
    first_name?: string;
    last_name?: string;
    role?: string;
    kycStatus?: boolean;
    kycDocument?: string;
    profilePicture?: string;
    app?: string;
  },
): UserProfile => {
  const metadata = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const firstName = profileData?.first_name ||
    (metadata.first_name as string | undefined) ||
    (metadata.firstName as string | undefined) ||
    "";
  const lastName = profileData?.last_name ||
    (metadata.last_name as string | undefined) ||
    (metadata.lastName as string | undefined) ||
    "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const fallbackName = user?.email?.split("@")[0] ?? "Investor";
  const displayName = fullName || fallbackName;
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const app =
    profileData?.app ??
    (metadata.app as string | undefined) ??
    "";

  return {
    firstName,
    lastName,
    fullName,
    initials,
    displayName,
    role: profileData?.role ?? user?.role ?? "investor",
    kycStatus: profileData?.kycStatus ?? false,
    kycDocument: profileData?.kycDocument ?? "",
    profilePicture: profileData?.profilePicture ?? "",
    app,
  };
};

export const getUserProfile = async (
  supabase: SupabaseClient,
): Promise<UserProfile> => {
  const { data, error } = await supabase.auth.getUser();

  const user = data.user;
  let role = "";
  let kycStatus = false;
  let kycDocument = "";
  let profilePicture = "";
  let firstName = "";
  let lastName = "";
  let app = "";

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select(
        "role_name, kyc_status, kyc_document, profile_picture, first_name, last_name, app",
      )
      .eq("id", user.id)
      .single();
    
    role = profile?.role_name ?? "investor";
    kycStatus = profile?.kyc_status ?? false;
    kycDocument = profile?.kyc_document ?? "";
    profilePicture = profile?.profile_picture ?? "";
    firstName = profile?.first_name ?? "";    
    lastName = profile?.last_name ?? "";
    app = profile?.app ?? "";
  }
  if (error) {
    return buildProfile(null);
  }

  return buildProfile(data.user, {
    role,
    kycStatus,
    kycDocument,
    profilePicture,
    first_name: firstName,
    last_name: lastName,
    app,
  });
};

export const getUserAvailableBalance = async (
  supabase: SupabaseClient,
): Promise<number> => {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return 0;
  }

  const { data: wallet, error: walletError } = await supabase
    .from("wallets")
    .select("balance")
    .eq("user_id", data.user.id)
    .single();

  if (walletError || !wallet) {
    return 0;
  }

  return typeof wallet.balance === "number"
    ? wallet.balance
    : Number(wallet.balance ?? 0);
};

export const getUserBalances = async (
  supabase: SupabaseClient,
): Promise<{ available: number; locked: number }> => {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { available: 0, locked: 0 };
  }

  const { data: wallet, error: walletError } = await supabase
    .from("wallets")
    .select("balance, locked_balance")
    .eq("user_id", data.user.id)
    .single();

  if (walletError || !wallet) {
    return { available: 0, locked: 0 };
  }

  return {
    available:
      typeof wallet.balance === "number"
        ? wallet.balance
        : Number(wallet.balance ?? 0),
    locked:
      typeof wallet.locked_balance === "number"
        ? wallet.locked_balance
        : Number(wallet.locked_balance ?? 0),
  };
};
