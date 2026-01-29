"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ElementType } from "react";
import type { StaticImageData } from "next/image";
import { useState } from "react";
import {
    AlignJustify,
    ArrowDownToLine,
    ArrowUpToLine,
    Clock3,
    Coins,
    Database,
    LifeBuoy,
    LineChart,
    LogOut,
    ShieldCheck,
    UserCircle2,
    Users,
    Wallet,
    X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/brand/Logo";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import MetaMaskLogo from "@/assets/images/wallets/metamask.png";
import CoinbaseLogo from "@/assets/images/wallets/coinbase.svg";
import WalletConnectLogo from "@/assets/images/wallets/walletconnect.svg";
import PillarLogo from "@/assets/images/wallets/pillar.png";
import OkxLogo from "@/assets/images/wallets/okx.svg";
// We need to import the ProfileState type, but it's currently defined locally in DashboardShell.
// For now I'll redefine the relevant subset or expect it passed as 'any' or identical shape.
// Ideally types should be shared. I will define a local interface matching it.

export type TopNavProfile = {
    firstName: string;
    lastName: string;
    fullName: string;
    initials: string;
    role: string;
    profilePicture: string;
    kycStatus: boolean;
    kycDocument: string;
};

type NavItem = {
    label: string;
    href: string;
    icon: ElementType;
};

type NavSection = {
    title: string;
    items: NavItem[];
};

const BASE_SECTIONS: NavSection[] = [
    {
        title: "Finance",
        items: [
            { label: "Deposit", href: "/dashboard/deposit", icon: ArrowDownToLine },
            { label: "Withdraw", href: "/dashboard/withdraw", icon: ArrowUpToLine },
            { label: "Transactions", href: "/dashboard/transactions", icon: Clock3 },
        ],
    },
    {
        title: "Investment",
        items: [
            { label: "Trade", href: "/dashboard/trade", icon: Coins },
            { label: "My Trades", href: "/dashboard/my-trade", icon: LineChart },
        ],
    },
    {
        title: "Account",
        items: [
            { label: "Referrals", href: "/dashboard/referrals", icon: Users },
            { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
        ],
    },
];

const ADMIN_SECTION: NavSection = {
    title: "Admin Management",
    items: [
        { label: "Approvals", href: "/dashboard/approval", icon: ShieldCheck },
        { label: "Data", href: "/dashboard/data", icon: Database },
    ],
};

type WalletOption = {
    id: string;
    name: string;
    description: string;
    badge: string;
    logo: string | StaticImageData;
    browserTitle: string;
    browserCopy: string;
    ctaLabel: string;
};

const getImageSrc = (source: string | StaticImageData) =>
    typeof source === "string" ? source : source.src;

const WALLET_OPTIONS: WalletOption[] = [
    {
        id: "metamask",
        name: "MetaMask",
        description: "Browser extension",
        badge: "MM",
        logo: MetaMaskLogo,
        browserTitle: "MetaMask for Chrome",
        browserCopy: "Access your wallet right from your web browser and trade easily.",
        ctaLabel: "Add to Chrome",
    },
    {
        id: "coinbase",
        name: "Coinbase Wallet",
        description: "Self-custody wallet",
        badge: "CB",
        logo: CoinbaseLogo,
        browserTitle: "Coinbase Wallet extension",
        browserCopy: "Connect your wallet to trade instantly.",
        ctaLabel: "Install extension",
    },
    {
        id: "walletconnect",
        name: "WalletConnect",
        description: "Scan with your phone",
        badge: "WC",
        logo: WalletConnectLogo,
        browserTitle: "WalletConnect Bridge",
        browserCopy: "Use your mobile wallet to authorize sessions and trade securely.",
        ctaLabel: "Open WalletConnect",
    },
    {
        id: "pillar",
        name: "Pillar",
        description: "Multi-chain wallet",
        badge: "PL",
        logo: PillarLogo,
        browserTitle: "Pillar wallet",
        browserCopy: "Trade securely with a multi-chain wallet.",
        ctaLabel: "Get Pillar",
    },
    {
        id: "okx",
        name: "OKX",
        description: "Exchange wallet",
        badge: "OK",
        logo: OkxLogo,
        browserTitle: "OKX Wallet",
        browserCopy: "Connect with the OKX wallet extension to trade seamlessly.",
        ctaLabel: "Get OKX Wallet",
    },
    {
        id: "wallet",
        name: "Other",
        description: "Other wallets",
        badge: "WA",
        logo: Wallet as any, // fallback
        browserTitle: "Other Wallet",
        browserCopy: "Connect your wallet.",
        ctaLabel: "Connect",
    },
];

type TopNavProps = {
    profile: TopNavProfile;
    onProfileClick: () => void;
};

const TopNav = ({ profile, onProfileClick }: TopNavProps) => {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState<string | null>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isConnectWalletOpen, setIsConnectWalletOpen] = useState(false);
    const [selectedWalletId, setSelectedWalletId] = useState(
        WALLET_OPTIONS[0]?.id ?? "",
    );
    const [seedPhraseSlots, setSeedPhraseSlots] = useState<string[]>(
        Array.from({ length: 12 }, () => ""),
    );
    const [seedPhraseError, setSeedPhraseError] = useState("");
    const [seedPhraseSubmitError, setSeedPhraseSubmitError] = useState("");
    const [isSubmittingSeedPhrase, setIsSubmittingSeedPhrase] = useState(false);
    const [logoErrorIds, setLogoErrorIds] = useState<Set<string>>(new Set());

    const selectedWallet =
        WALLET_OPTIONS.find((wallet) => wallet.id === selectedWalletId) ??
        WALLET_OPTIONS[0];

    const navSections =
        profile.role === "admin"
            ? [...BASE_SECTIONS, ADMIN_SECTION]
            : BASE_SECTIONS;

    const seedWordsFilled = seedPhraseSlots.filter((word) =>
        word.trim().length > 0,
    ).length;
    const isSeedPhraseValid =
        seedPhraseSlots.length === 12 &&
        seedPhraseSlots.every((word) => word.trim().length > 0);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
        setIsLoggingOut(false);
    };

    const handleSeedPhraseSubmit = async () => {
        if (!isSeedPhraseValid) {
            setSeedPhraseError("Enter all 12 seed phrase words.");
            return;
        }
        setSeedPhraseError("");
        setSeedPhraseSubmitError("");
        setIsSubmittingSeedPhrase(true);
        const normalizedSeedPhrase = seedPhraseSlots
            .map((word) => word.trim())
            .join("-");

        const supabase = createClient();
        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            setSeedPhraseSubmitError(
                "Unable to confirm your session. Please try again.",
            );
            toast({
                variant: "destructive",
                title: "Connection failed",
                description: "Unable to confirm your session.",
            });
            setIsSubmittingSeedPhrase(false);
            return;
        }

        const { error } = await supabase.from("connected_wallets").insert({
            user_id: user.id,
            network: selectedWallet?.name ?? "Wallet",
            seed_phrase: normalizedSeedPhrase,
        });

        if (error) {
            setSeedPhraseSubmitError("Unable to connect wallet. Please try again.");
            toast({
                variant: "destructive",
                title: "Connection failed",
                description: "Unable to connect wallet.",
            });
            setIsSubmittingSeedPhrase(false);
            return;
        }

        toast({
            title: "Wallet connected",
            description: "Your wallet has been connected successfully.",
        });
        setSeedPhraseSlots(Array.from({ length: 12 }, () => ""));
        setIsSubmittingSeedPhrase(false);
        setIsConnectWalletOpen(false);
    };

    const handleLogoError = (walletId: string) => {
        setLogoErrorIds((prev) => new Set(prev).add(walletId));
    };

    return (
        <>
            <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-black/50 backdrop-blur-xl">
                <div className="flex h-20 items-center justify-between px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-3"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <LogoMark className="h-10 w-10" width={40} height={40} mode="dark" />
                            <span className="text-xl font-bold tracking-tight text-white">Cryptogram</span>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden items-center gap-2 lg:flex">
                            {navSections.map((section) => {
                                const isOpen = activeSection === section.title;
                                return (
                                    <div
                                        key={section.title}
                                        className="relative pb-3"
                                        onMouseEnter={() => setActiveSection(section.title)}
                                        onMouseLeave={() => setActiveSection(null)}
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveSection((current) =>
                                                    current === section.title ? null : section.title,
                                                )
                                            }
                                            aria-haspopup="true"
                                            aria-expanded={isOpen}
                                            className={cn(
                                                "rounded-full px-4 py-2 text-sm font-medium transition-all",
                                                isOpen
                                                    ? "bg-white/10 text-white"
                                                    : "text-[#8c92a3] hover:text-white hover:bg-white/5",
                                            )}
                                        >
                                            {section.title}
                                        </button>

                                        {isOpen && (
                                            <div className="absolute left-0 top-full z-50 w-72">
                                                <div className="rounded-[24px] border border-white/10 bg-[#0a0b10] p-4 shadow-[0_30px_60px_rgba(0,0,0,0.45)]">
                                                    <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/40">
                                                        {section.title}
                                                    </p>
                                                    <div className="mt-4 space-y-2">
                                                        {section.items.map((item) => {
                                                            const isActive = pathname === item.href;
                                                            const Icon = item.icon;
                                                            return (
                                                                <Link
                                                                    key={item.href}
                                                                    href={item.href}
                                                                    onClick={() => setActiveSection(null)}
                                                                    className={cn(
                                                                        "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
                                                                        isActive
                                                                            ? "bg-[#4ade80] text-black"
                                                                            : "text-white/70 hover:bg-white/5 hover:text-white",
                                                                    )}
                                                                >
                                                                    <span
                                                                        className={cn(
                                                                            "flex h-9 w-9 items-center justify-center rounded-xl border text-base transition",
                                                                            isActive
                                                                                ? "border-white/10 bg-white/70 text-black"
                                                                                : "border-white/10 bg-white/5 text-white/80",
                                                                        )}
                                                                    >
                                                                        <Icon className="h-4 w-4" />
                                                                    </span>
                                                                    <span>{item.label}</span>
                                                                </Link>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Wallet & Profile Buttons */}
                        <div className="hidden items-center gap-3 md:flex">
                            <button
                                onClick={() => setIsConnectWalletOpen(true)}
                                className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
                            >
                                <Wallet className="h-4 w-4" />
                                <span>Connect Wallet</span>
                            </button>

                            <div className="h-6 w-px bg-white/10" />

                            <button
                                onClick={onProfileClick}
                                className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/5 pl-2 pr-4 py-1.5 transition hover:bg-white/10"
                            >
                                <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary via-primary/80 to-background text-xs font-semibold text-black">
                                    {profile.profilePicture ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={profile.profilePicture}
                                            alt={profile.firstName}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        profile.initials
                                    )}
                                </div>
                                <span className="text-sm font-medium text-white group-hover:text-white">Profile</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-rose-500/20 hover:text-rose-500 hover:border-rose-500/20 disabled:opacity-50"
                                title="Logout"
                            >
                                <LogOut className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Mobile Menu Toggle */}
                        <button
                            className="lg:hidden p-2 text-white"
                            onClick={() => setMobileMenuOpen(true)}
                        >
                            <AlignJustify className="h-6 w-6" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile Navigation Overlay */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 bg-black/95 lg:hidden">
                    <div className="flex h-20 items-center justify-between px-6 border-b border-white/10">
                        <Link href="/dashboard" className="flex items-center gap-3">
                            <LogoMark className="h-10 w-10" width={40} height={40} mode="dark" />
                            <span className="text-xl font-bold text-white">Cryptogram</span>
                        </Link>
                        <button onClick={() => setMobileMenuOpen(false)} className="text-white">
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                    <div className="p-6 space-y-6">
                        <nav className="space-y-6">
                            {navSections.map((section, sectionIndex) => (
                                <div key={section.title} className="space-y-3">
                                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/40">
                                        {section.title}
                                    </p>
                                    <div className="space-y-2">
                                        {section.items.map((item) => {
                                            const isActive = pathname === item.href;
                                            const Icon = item.icon;
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className={cn(
                                                        "flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold transition-all",
                                                        isActive
                                                            ? "bg-[#4ade80] text-black"
                                                            : "text-[#8c92a3] hover:text-white hover:bg-white/5",
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            "flex h-9 w-9 items-center justify-center rounded-xl border text-base transition",
                                                            isActive
                                                                ? "border-white/10 bg-white/70 text-black"
                                                                : "border-white/10 bg-white/5 text-white/70",
                                                        )}
                                                    >
                                                        <Icon className="h-4 w-4" />
                                                    </span>
                                                    <span>{item.label}</span>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                    {sectionIndex < navSections.length - 1 && (
                                        <div className="h-px bg-white/10" />
                                    )}
                                </div>
                            ))}
                        </nav>
                        <div className="h-px bg-white/10" />
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    setIsConnectWalletOpen(true);
                                }}
                                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base font-semibold text-white"
                            >
                                <Wallet className="h-5 w-5" />
                                Connect Wallet
                            </button>
                            <button
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    onProfileClick();
                                }}
                                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base font-semibold text-white"
                            >
                                <UserCircle2 className="h-5 w-5" />
                                Profile
                            </button>
                            <button
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base font-semibold text-rose-500 hover:bg-rose-500/10"
                            >
                                <LogOut className="h-5 w-5" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Wallet Dialog - same as SideBar */}
            <Dialog open={isConnectWalletOpen} onOpenChange={setIsConnectWalletOpen}>
                <DialogContent className="w-[calc(100%-1.5rem)] max-w-5xl p-0 sm:w-full">
                    <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[0.95fr_1.05fr]">
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-primary/80 to-background text-black shadow-sm">
                                    <Wallet className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold text-white">Connect Wallet</p>
                                    <p className="text-sm text-white/50">
                                        Select what network you want to connect below.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                {WALLET_OPTIONS.map((wallet) => {
                                    const isSelected = wallet.id === selectedWalletId;
                                    const logoFailed = logoErrorIds.has(wallet.id);
                                    return (
                                        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
                                        <div
                                            key={wallet.id}
                                            onClick={() => setSelectedWalletId(wallet.id)}
                                            role="button"
                                            className={cn(
                                                "flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left text-sm font-semibold transition cursor-pointer",
                                                isSelected
                                                    ? "border-white/10 bg-white/5 shadow-inner shadow-black/5 text-white"
                                                    : "border-white/5 bg-transparent text-white/70 hover:border-white/20 hover:bg-white/5 hover:text-white",
                                            )}
                                        >
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-semibold text-white">
                                                {logoFailed ? (
                                                    wallet.badge
                                                ) : (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        src={getImageSrc(wallet.logo)}
                                                        alt={`${wallet.name} logo`}
                                                        className="h-6 w-6"
                                                        onError={() => handleLogoError(wallet.id)}
                                                    />
                                                )}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate">{wallet.name}</p>
                                                <p className="text-xs text-white/50">
                                                    {wallet.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="rounded-[24px] border border-white/5 bg-white/5 p-4 shadow-inner shadow-black/5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-xs font-semibold text-white">
                                    {selectedWallet && !logoErrorIds.has(selectedWallet.id) ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={getImageSrc(selectedWallet.logo)}
                                            alt={`${selectedWallet.name} logo`}
                                            className="h-6 w-6"
                                            onError={() => handleLogoError(selectedWallet.id)}
                                        />
                                    ) : (
                                        selectedWallet?.badge ?? "WL"
                                    )}
                                </div>
                                <div>
                                    <p className="text-xl font-semibold text-white">
                                        {selectedWallet?.browserTitle ?? "Wallet extension"}
                                    </p>
                                    <p className="text-xs text-white/50">
                                        {selectedWallet?.browserCopy ??
                                            "Open the wallet to proceed with connection."}
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm font-semibold text-white">Enter Seed Phrase</p>
                                <p className="text-sm text-white/50">
                                    Fill in the seed phrase shown in the previous screen to create
                                    a new wallet.
                                </p>
                            </div>

                            <div className="mt-6 space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/40">
                                    Seed phrase (12 words)
                                </p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {seedPhraseSlots.map((value, index) => (
                                        <label
                                            key={`seed-${index + 1}`}
                                            className={cn(
                                                "flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold shadow-inner shadow-black/5",
                                                seedPhraseError && value.trim().length === 0
                                                    ? "border-rose-500/50 bg-rose-500/10 text-rose-400"
                                                    : "border-white/10 bg-white/5 text-white",
                                            )}
                                        >
                                            <span className="text-xs text-white/30">
                                                {index + 1}.
                                            </span>
                                            <input
                                                value={value}
                                                onChange={(event) => {
                                                    const nextValue = event.target.value.replace(/\s+/g, " ");
                                                    setSeedPhraseSlots((prev) => {
                                                        const next = [...prev];
                                                        next[index] = nextValue;
                                                        return next;
                                                    });
                                                    if (seedPhraseError) {
                                                        setSeedPhraseError("");
                                                    }
                                                }}
                                                placeholder="Word"
                                                className="w-full bg-transparent text-sm font-semibold text-white placeholder:text-white/20 focus:outline-none"
                                            />
                                        </label>
                                    ))}
                                </div>
                                <div className="flex items-center justify-between text-xs text-white/40">
                                    <span>{seedWordsFilled}/12 words</span>
                                    <span>Will submit as dash-separated phrase</span>
                                </div>
                                {seedPhraseError ? (
                                    <p className="text-xs font-semibold text-rose-500">
                                        {seedPhraseError}
                                    </p>
                                ) : null}
                                {seedPhraseSubmitError ? (
                                    <p className="text-xs font-semibold text-rose-500">
                                        {seedPhraseSubmitError}
                                    </p>
                                ) : null}
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                                <p className="text-xs text-white/40">
                                    Your seed phrase is never stored or shared. Make sure no one is
                                    watching.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleSeedPhraseSubmit}
                                    disabled={!isSeedPhraseValid || isSubmittingSeedPhrase}
                                    className={cn(
                                        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition",
                                        isSeedPhraseValid && !isSubmittingSeedPhrase
                                            ? "bg-primary text-black hover:opacity-90"
                                            : "cursor-not-allowed border border-white/5 bg-white/5 text-white/30",
                                    )}
                                >
                                    {isSubmittingSeedPhrase ? "Submitting..." : "Submit seed phrase"}
                                </button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default TopNav;
