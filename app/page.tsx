"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import Image from "next/image";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import AppleLogo from "@/assets/images/brands/apple.svg";
import TeslaLogo from "@/assets/images/brands/tesla.svg";
import AmazonLogo from "@/assets/images/brands/amazon.svg";
import BitcoinIcon from "@/assets/images/bitcoin_icon.png";
import EthIcon from "@/assets/images/eth_icon.png";
import XrpIcon from "@/assets/images/xpr_icon.png";
import { DollarSign, LineChart, ArrowLeftRight, Lock, Settings, Headphones } from "lucide-react";

const features = [
  { title: "Staking Opportunities", copy: "Earn consistent rewards while supporting blockchain security and efficiency.", icon: "💼" },
  { title: "Investment Solutions", copy: "Tailored strategies to maximize your financial growth and secure your future.", icon: "📈" },
  { title: "Copy Trading", copy: "Replicate strategies of top-performing investors and enhance your portfolio with minimal effort.", icon: "🛡️" },
];

const translations = {
  en: {
    navHome: "Home",
    navTrading: "Trading",
    navLearn: "Learn",
    navHelp: "Help Center",
    login: "Log in",
    signup: "Sign up",
    heroTitle1: "BETTER FUNDING",
    heroTitle2: "FOR TRADERS",
    heroCopy:
      "Join 308,000+ traders who trust Cryptogram. Improve with a Cryptogram analyst account up to $200,000 and earn up to 80% of your simulated profits.",
    toggleMenu: "Toggle menu",
    closeMenu: "Close menu",
    language: "Language",
  },
  es: {
    navHome: "Inicio",
    navTrading: "Trading",
    navLearn: "Aprender",
    navHelp: "Centro de ayuda",
    login: "Iniciar sesion",
    signup: "Crear cuenta",
    heroTitle1: "MEJOR FINANCIAMIENTO",
    heroTitle2: "PARA TRADERS",
    heroCopy:
      "Unete a 308,000+ traders que confian en Cryptogram. Mejora con una cuenta de analista de Cryptogram de hasta $200,000 y gana hasta 80% de tus ganancias simuladas.",
    toggleMenu: "Abrir menu",
    closeMenu: "Cerrar menu",
    language: "Idioma",
  },
};

const languages = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "nl", name: "Dutch", flag: "🇳🇱" },
  { code: "el", name: "Greek", flag: "🇬🇷" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pl", name: "Polish", flag: "🇵🇱" },
  { code: "ro", name: "Romanian", flag: "🇷🇴" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "uk", name: "Ukrainian", flag: "🇺🇦" },
  { code: "tr", name: "Turkish", flag: "🇹🇷" },
  { code: "hu", name: "Hungarian", flag: "🇭🇺" },
  { code: "no", name: "Norwegian", flag: "🇳🇴" },
  { code: "sv", name: "Swedish", flag: "🇸🇪" },
  { code: "fi", name: "Finnish", flag: "🇫🇮" },
  { code: "cs", name: "Czech", flag: "🇨🇿" },
  { code: "sk", name: "Slovak", flag: "🇸🇰" },
  { code: "sl", name: "Slovenian", flag: "🇸🇮" },
  { code: "hr", name: "Croatian", flag: "🇭🇷" },
  { code: "sr", name: "Serbian", flag: "🇷🇸" },
  { code: "mk", name: "Macedonian", flag: "🇲🇰" },
  { code: "bs", name: "Bosnian", flag: "🇧🇦" },
  { code: "lv", name: "Latvian", flag: "🇱🇻" },
  { code: "lt", name: "Lithuanian", flag: "🇱🇹" },
  { code: "hy", name: "Armenian", flag: "🇦🇲" },
  { code: "ka", name: "Georgian", flag: "🇬🇪" },
  { code: "kk", name: "Kazakh", flag: "🇰🇿" },
  { code: "az", name: "Azerbaijani", flag: "🇦🇿" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "ms", name: "Malay", flag: "🇲🇾" },
  { code: "fil", name: "Filipino", flag: "🇵🇭" },
  { code: "th", name: "Thai", flag: "🇹🇭" },
  { code: "mn", name: "Mongolian", flag: "🇲🇳" },
  { code: "uz", name: "Uzbek", flag: "🇺🇿" },
  { code: "tk", name: "Turkmen", flag: "🇹🇲" },
  { code: "ky", name: "Kyrgyz", flag: "🇰🇬" },
  { code: "km", name: "Khmer", flag: "🇰🇭" },
  { code: "dz", name: "Dzongkha", flag: "🇧🇹" },
  { code: "he", name: "Hebrew", flag: "🇮🇱" },
  { code: "lo", name: "Lao", flag: "🇱🇦" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "id", name: "Indonesian", flag: "🇮🇩" },
  { code: "ga", name: "Irish", flag: "🇮🇪" },
  { code: "bg", name: "Bulgarian", flag: "🇧🇬" },
] as const;

type Locale = (typeof languages)[number]["code"];
type TranslationKey = keyof typeof translations.en;

const getImageSrc = (source: string | StaticImageData) =>
  typeof source === "string" ? source : source.src;

const makeTileIcon = (label: string, bgColor: string, textColor: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="24" fill="${bgColor}"/><text x="50%" y="54%" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="${textColor}">${label}</text></svg>`
  )}`;

const advantages = [
  { title: "Smooth Start", copy: "Open an account in minutes with guided onboarding." },
  { title: "24/7 Support", copy: "Experts ready whenever you need answers." },
  { title: "Low Commissions", copy: "Transparent pricing with no surprise fees." },
  { title: "Invest to Your Budget", copy: "Invest according to the plans that fit your budget and scale at your pace." },
];

const howToSteps = [
  {
    title: "Register",
    copy: "Create your account in minutes to get started.",
    cardClass: "bg-gradient-to-br from-[#d6f3ff] via-[#e6f9ff] to-[#f4fdff] border-white/70",
    badgeClass: "bg-[#9fe2ff] text-[#0c0c0c]",
  },
  {
    title: "Fund account",
    copy: "Deposit securely and choose the amount you want to invest.",
    cardClass: "bg-gradient-to-br from-[#ddd4ff] via-[#ebe5ff] to-[#f6f4ff] border-white/70",
    badgeClass: "bg-[#c3b5ff] text-[#0c0c0c]",
  },
  {
    title: "Trade and earn",
    copy: "Access markets and grow your portfolio with every trade.",
    cardClass: "bg-gradient-to-br from-[#ffe7d6] via-[#fff1e7] to-[#fff7f1] border-white/70",
    badgeClass: "bg-[#ffd0a8] text-[#0c0c0c]",
  },
];

const partners = [
  { name: "Citi", logo: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Citi.svg" },
  { name: "Visa", logo: "https://upload.wikimedia.org/wikipedia/commons/4/41/Visa_Logo.png" },
  { name: "PayPal", logo: "https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" },
  { name: "Mastercard", logo: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" },
  { name: "Citi", logo: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Citi.svg" },
  { name: "Visa", logo: "https://upload.wikimedia.org/wikipedia/commons/4/41/Visa_Logo.png" },
  { name: "PayPal", logo: "https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" },
];

const marketRows = [
  {
    rank: 1,
    name: "Bitcoin",
    symbol: "BTC",
    price: "$89,721.07",
    percent: "+1.21%",
    positive: true,
    icon: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png?v=032',
  },
  {
    rank: 2,
    name: "Ethereum",
    symbol: "ETH",
    price: "$3,125.44",
    percent: "-0.82%",
    positive: false,
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=032',
  },
  {
    rank: 3,
    name: "Tether",
    symbol: "USDT",
    price: "$0.9977",
    percent: "+0.05%",
    positive: true,
    icon: 'https://cryptologos.cc/logos/tether-usdt-logo.png?v=032',
  },
  {
    rank: 4,
    name: "BNB",
    symbol: "BNB",
    price: "$884.80",
    percent: "-0.68%",
    icon: 'https://cryptologos.cc/logos/binance-coin-bnb-logo.png?v=032',
  },
  {
    rank: 5,
    name: "XRP",
    symbol: "XRP",
    price: "$2.00",
    percent: "+1.08%",
    positive: true,
    icon: XrpIcon,
  },
];

const stockRows = [
  {
    name: "Apple Inc",
    symbol: "AAPL",
    price: "$270.22",
    percent: "+0.12%",
    positive: true,
    icon: AppleLogo,
  },
  {
    name: "Tesla Motors",
    symbol: "TSLA",
    price: "$437.96",
    percent: "-0.08%",
    positive: false,
    icon: TeslaLogo,
  },
];

const etfRows = [
  {
    name: "Vanguard S&P 500",
    symbol: "VOO",
    price: "$501.31",
    percent: "+0.31%",
    positive: true,
    icon: makeTileIcon("VOO", "#b5122a", "#ffffff"),
  },
  {
    name: "iShares Core S&P 500",
    symbol: "IVV",
    price: "$502.22",
    percent: "-0.05%",
    positive: false,
    icon: makeTileIcon("IVV", "#0c0c0c", "#ffffff"),
  },
];

const cfdRows = [
  {
    name: "Gold",
    symbol: "XAU",
    price: "$2,531.36",
    percent: "+0.08%",
    positive: true,
    icon: makeTileIcon("AU", "#f5d31d", "#8a6d00"),
  },
  {
    name: "Oil",
    symbol: "WTI",
    price: "$60.73",
    percent: "-0.02%",
    positive: false,
    icon: makeTileIcon("OIL", "#dbe3ff", "#2a3a55"),
  },
];

const marketTabs = [
  { id: "all", label: "All" },
  { id: "crypto", label: "Cryptocurrency" },
  { id: "stocks", label: "Stocks" },
  { id: "etfs", label: "ETFs" },
  { id: "cfd", label: "CFD" },
];

const navItems = [
  { key: "navHome", href: "#about" },
  { key: "navTrading", href: "#invest-way" },
  { key: "navLearn", href: "#market-overview" },
  { key: "navHelp", href: "#contact" },
] as const;



const sectionProps = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.18 },
  // transition: {duration: 0.5, ease: "easeOut" },
};

export default function Home() {

  const [mobileOpen, setMobileOpen] = useState(false)
  const [marketTab, setMarketTab] = useState("all")
  const [isScrolled, setIsScrolled] = useState(false)
  const [locale, setLocale] = useState<Locale>("en")
  const [languageOpen, setLanguageOpen] = useState(false)
  const languageMenuRef = useRef<HTMLDivElement | null>(null)

  const { scrollY } = useScroll();
  const textLeft = useTransform(scrollY, [0, 300], ["0%", "50%"]);
  const textX = useTransform(scrollY, [0, 300], ["0%", "-50%"]);
  const textY = useTransform(scrollY, [0, 300], ["0%", "-50%"]);

  const dashboardY = useTransform(scrollY, [200, 500], [200, 0]);
  const dashboardOpacity = useTransform(scrollY, [200, 400], [0, 1]);
  const dashboardScale = useTransform(scrollY, [200, 500, 1100], [1.2, 1, 0.85]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const storedLocale = window.localStorage.getItem("locale")
    if (storedLocale && languages.some((language) => language.code === storedLocale)) {
      setLocale(storedLocale as Locale)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem("locale", locale)
  }, [locale])

  useEffect(() => {
    if (!languageOpen) return
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (!languageMenuRef.current) return
      if (event.target instanceof Node && !languageMenuRef.current.contains(event.target)) {
        setLanguageOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLanguageOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("touchstart", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("touchstart", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [languageOpen])

  useEffect(() => {
    if (mobileOpen) {
      setLanguageOpen(false)
    }
  }, [mobileOpen])

  useEffect(() => {
    const originalOverflow = document.body.style.overflow
    if (mobileOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = originalOverflow
    }
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [mobileOpen])

  const t = (key: TranslationKey) =>
    (translations as Record<string, typeof translations.en>)[locale]?.[key] ?? translations.en[key]

  const currentLanguage =
    languages.find((language) => language.code === locale) ?? languages[0]

  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-black">
      <header
        className={`fixed top-0 z-50 w-full transition-all duration-300 ${isScrolled ? "bg-black/90 backdrop-blur py-4" : "bg-transparent py-6"
          }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <LogoMark className="h-8 w-8" width={32} height={32} mode="dark" />
            <span className="text-xl font-bold tracking-wide text-white">CRYPTOGRAM</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-white/80 md:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-white transition-colors">
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative" ref={languageMenuRef}>
              <button
                type="button"
                onClick={() => setLanguageOpen((open) => !open)}
                aria-label={t("language")}
                aria-expanded={languageOpen}
                aria-haspopup="listbox"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white hover:text-black"
              >
                <span className="text-sm">{currentLanguage.flag}</span>
                <span className="hidden sm:inline">{currentLanguage.name}</span>
                <svg
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform ${languageOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {languageOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-3 w-64 max-h-[70vh] overflow-auto rounded-2xl border border-white/10 bg-white p-2 shadow-xl"
                >
                  {languages.map((language) => (
                    <button
                      key={language.code}
                      type="button"
                      role="option"
                      aria-selected={language.code === locale}
                      onClick={() => {
                        setLocale(language.code)
                        setLanguageOpen(false)
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                        language.code === locale
                          ? "bg-black/5 text-black"
                          : "text-black/80 hover:bg-black/5 hover:text-black"
                      }`}
                    >
                      <span className="text-base">{language.flag}</span>
                      <span>{language.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <Link
                href="/login"
                className="rounded-lg border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white hover:text-black"
              >
                {t("login")}
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90"
              >
                {t("signup")}
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-controls="mobile-nav"
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center p-2 text-white md:hidden"
            >
              <span className="sr-only">{t("toggleMenu")}</span>
              {mobileOpen ? (
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur md:hidden"
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
              <LogoMark className="h-8 w-8" width={32} height={32} mode="dark" />
              <span className="text-xl font-bold tracking-wide text-white">CRYPTOGRAM</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center p-2 text-white"
            >
              <span className="sr-only">{t("closeMenu")}</span>
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex flex-col gap-6 px-6 py-8">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base font-semibold text-white transition hover:bg-white/10"
                >
                  {t(item.key)}
                </Link>
              ))}
            </nav>
            <div className="h-px bg-white/10" />
            <div className="flex flex-col gap-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-base font-semibold text-white transition hover:bg-white/20"
              >
                {t("login")}
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-3 text-base font-semibold text-black transition hover:bg-white/90"
              >
                {t("signup")}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative flex min-h-screen w-full flex-col justify-end overflow-hidden pb-20 pt-32">
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6">
          <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end"    >
            <motion.div
              className="relative z-20"
              style={{ left: textLeft, x: textX, y: textY }}
            >
              <h1 className="font-sans text-[12vw] font-black leading-[0.85] tracking-tighter text-white sm:text-[130px]">
                {t("heroTitle1")}
              </h1>
              <h1 className="font-sans text-[12vw] font-black leading-[0.85] tracking-tighter text-white/50 sm:text-[130px]">
                {t("heroTitle2")}
              </h1>
            </motion.div>

            <motion.div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end w-full" style={{ left: textLeft, x: textX }}>
              <motion.div className="max-w-md pb-4 text-sm font-medium leading-relaxed text-white/80 md:text-base md:pb-6 relative z-20">
                {t("heroCopy")}
              </motion.div>
            </motion.div>
          </div>

          {/* Dashboard Mockup */}
          <motion.div
            style={{ y: dashboardY, opacity: dashboardOpacity, scale: dashboardScale }}
            className="relative z-30 mt-[-10%] mx-auto flex w-full max-w-[1200px] items-center justify-center overflow-hidden rounded-t-[2rem] border-t border-l border-r border-primary/30 bg-card/80 backdrop-blur-xl shadow-[0_-20px_80px_-20px_rgba(74,222,128,0.15)]"
          >
            <Image
              src="/dashboard-mockup.png"
              alt="Cryptogram Dashboard"
              width={1600}
              height={900}
              className="h-auto w-full object-contain object-center"
            />
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="overflow-hidden bg-black py-20 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            {/* Left Column - Text */}
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-6"
            >
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
                Leading the Way
              </span>
              <h2 className="text-3xl font-semibold leading-tight text-white md:text-4xl">
                Cryptogram is an established investment and asset management firm focused on real estate and alternative real assets.
              </h2>
              <p className="max-w-xl text-justify text-white/60 leading-relaxed ml-auto">
                We acquire buildings and land that we can improve, using our specialist asset management skills. Whether the investment requires renovation, redevelopment, re-positioning, restructuring or development to maximise its performance, we identify the best approach, by formulating a business plan which balances strategies with fluctuating local market conditions.
              </p>
            </motion.div>

            {/* Right Column - Metrics */}
            <motion.div
              initial={{ x: 100, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex flex-col justify-center space-y-10"
            >
              <div className="space-y-1 border-l-2 border-primary pl-6">
                <p className="text-5xl font-bold text-white">
                  25<span className="text-2xl font-medium text-white">yrs</span>
                </p>
                <p className="text-xs uppercase tracking-wider text-white/50">
                  Cryptocurrency Investment
                </p>
              </div>

              <div className="space-y-1 border-l-2 border-primary pl-6">
                <p className="text-5xl font-bold text-white">
                  €1.1<span className="text-2xl font-medium text-white">bn</span>
                </p>
                <p className="text-xs uppercase tracking-wider text-white/50">
                  Assets Under Management
                </p>
              </div>

              <div className="space-y-1 border-l-2 border-primary pl-6">
                <p className="text-5xl font-bold text-white">4</p>
                <p className="text-xs uppercase tracking-wider text-white/50">
                  Countries
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Partners Ticker Section */}
      <section id="partners" className="bg-[#f9fafb] py-20 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left Column - Ticker */}
            <div className="relative overflow-hidden rounded-[32px] bg-white p-8 shadow-sm">
              <div className="flex flex-col gap-8">
                {/* Row 1 - Scroll Left */}
                <div className="relative flex w-full overflow-hidden">
                  <motion.div
                    className="flex items-center gap-10"
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                  >
                    {[...partners, ...partners, ...partners].map((p, i) => (
                      <div key={`r1-${i}`} className="flex h-16 w-32 flex-shrink-0 items-center justify-center grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
                        <img src={p.logo} alt={p.name} className="max-h-12 w-auto object-contain" />
                      </div>
                    ))}
                  </motion.div>
                </div>

                {/* Row 2 - Scroll Right */}
                <div className="relative flex w-full overflow-hidden">
                  <motion.div
                    className="flex items-center gap-10"
                    animate={{ x: ["-50%", "0%"] }}
                    transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                  >
                    {[...partners, ...partners, ...partners].map((p, i) => (
                      <div key={`r2-${i}`} className="flex h-16 w-32 flex-shrink-0 items-center justify-center grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
                        <img src={p.logo} alt={p.name} className="max-h-12 w-auto object-contain" />
                      </div>
                    ))}
                  </motion.div>
                </div>
              </div>
              {/* Fade edges */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white to-transparent" />
            </div>

            {/* Right Column - Text */}
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold leading-relaxed text-[#0c0c0c] md:text-3xl">
                Leading world-famous companies trust the high quality of our services, which is confirmed by letters of gratitude and recommendations. Trusting FChain, you get confirmed guaranteed quality, accuracy and timeliness.
              </h3>
              <div className="pt-4">
                <Link href="/signup" className="group inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#0c0c0c]/20 bg-white text-[#0c0c0c] transition-all hover:bg-[#0c0c0c] hover:text-white">
                  <span className="text-xl">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="bg-black py-24 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <span className="inline-block py-1 px-3 rounded-full border border-white/10 bg-white/5 text-xs font-semibold uppercase tracking-wider text-white/50 mb-4">
              Comparison
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Copying Cryptogram vs <br /> <span className="text-white/50">Trading Yourself</span>
            </h2>
            <p className="text-white/60">Let&apos;s answer any questions you may have</p>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-[#0a0a0a] overflow-hidden">
            <div className="grid grid-cols-3 bg-white/5 p-6 border-b border-white/10">
              <div className="text-lg font-semibold text-white/40">Comparison Table</div>
              <div className="text-xl font-bold text-white text-center">Trading With Us</div>
              <div className="text-xl font-bold text-white/50 text-center">Trading Alone</div>
            </div>

            <div className="divide-y divide-white/5">
              {[
                { label: "Experience", us: "No experience needed", them: "You need years of experience" },
                { label: "Time & Effort", us: "20 Minutes a day", them: "Minimum of 40+ hours a week" },
                { label: "Guidance", us: "Hedge fund guidance", them: "$$$ on expensive courses" },
                { label: "Equipment", us: "Only a phone needed", them: "Expensive set-ups, and investments" },
                { label: "Earning", us: "Earn immediately", them: "Years of losing to get one dollar profit" },
                { label: "Support", us: "Endless support", them: "It's a lonely journey" },
              ].map((row, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 items-center hover:bg-white/[0.02] transition-colors">
                  <div className="font-medium text-white/70">{row.label}</div>
                  <div className="flex items-center gap-3 text-white md:justify-center">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary flex items-center justify-center text-black text-xs font-bold">
                      ✓
                    </div>
                    <span className="text-sm md:text-base">{row.us}</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/50 md:justify-center">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center text-xs font-bold border border-red-500/20">
                      ✕
                    </div>
                    <span className="text-sm md:text-base">{row.them}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* <motion.section {...sectionProps} id="invest-way" className="w-full px-4 pb-16 pt-20">
        <div className="rounded-[32px] bg-[#0a0a0a] p-8 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#7a8090]">Invest</p>
            <h2 className="text-3xl font-semibold text-white sm:text-4xl">Invest your way</h2>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            <div className="space-y-5 rounded-[24px] border border-white/5 bg-white/5 p-6 shadow-md transition hover:bg-white/10">
              <div className="flex items-center gap-3">
                <img
                  src={getImageSrc(BitcoinIcon)}
                  alt="Bitcoin"
                  className="h-16 w-16 rounded-3xl bg-[#f7931a] object-contain p-3"
                />
                <img
                  src={getImageSrc(EthIcon)}
                  alt="Ethereum"
                  className="h-16 w-16 rounded-3xl bg-[#e7eaf4] object-contain p-3"
                />
                <img
                  src={getImageSrc(XrpIcon)}
                  alt="XRP"
                  className="h-16 w-16 rounded-3xl bg-[#e5f0f5] object-contain p-3"
                />
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-white">Cryptocurrency</h3>
                <p className="mt-2 text-sm text-white/60">Bitcoin, Ethereum, XRP and more with 24/7 market access.</p>
              </div>
              <Link href="/signup" className="inline-flex items-center gap-2 text-sm font-semibold text-[#dfff3f]">
                Find out more
                <span aria-hidden>→</span>
              </Link>
            </div>
            <div className="space-y-5 rounded-[24px] border border-white/5 bg-white/5 p-6 shadow-md transition hover:bg-white/10">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={getImageSrc(TeslaLogo)}
                    alt="Tesla"
                    className="h-16 w-16 rounded-3xl bg-white object-contain p-3"
                  />
                  <img
                    src={getImageSrc(AppleLogo)}
                    alt="Apple"
                    className="h-14 w-14 rounded-3xl bg-white object-contain p-3"
                  />
                  <img
                    src={getImageSrc(AmazonLogo)}
                    alt="Amazon"
                    className="h-14 w-14 rounded-3xl bg-white object-contain p-3"
                  />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-white">Stocks</h3>
                <p className="mt-2 text-sm text-white/60">
                  More than 6600 assets from Europe and the United States.
                </p>
              </div>
              <Link href="/signup" className="inline-flex items-center gap-2 text-sm font-semibold text-[#dfff3f]">
                Find out more
                <span aria-hidden>→</span>
              </Link>
            </div>

            <div className="space-y-5 rounded-[24px] border border-[#e7ebf2] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-3">
                <img
                  src={makeTileIcon("IVV", "#0c0c0c", "#ffffff")}
                  alt="iShares"
                  className="h-16 w-16 rounded-3xl bg-[#0c0c0c] object-contain p-3"
                />
                <img
                  src={makeTileIcon("VOO", "#b5122a", "#ffffff")}
                  alt="Vanguard"
                  className="h-16 w-16 rounded-3xl bg-[#b5122a] object-contain p-3"
                />
                <img
                  src={makeTileIcon("VEC", "#0c377e", "#ffffff")}
                  alt="VanEck"
                  className="h-16 w-16 rounded-3xl bg-[#0c377e] object-contain p-3"
                />
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-[#0c0c0c]">ETFs</h3>
                <p className="mt-2 text-sm text-[#4b4f5c]">More than 1800 American and European.</p>
              </div>
              <Link href="/signup" className="inline-flex items-center gap-2 text-sm font-semibold text-[#138a2e]">
                Find out more
                <span aria-hidden>→</span>
              </Link>
            </div>


          </div>
        </div>
      </motion.section> */}
      {/* <motion.section {...sectionProps} id="how-to" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[32px] bg-card p-8 shadow-[0_35px_90px_-60px_rgba(74,222,128,0.15)] border border-white/5">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary">How to</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Deposit, Trade, Earn</h2>
            <p className="mt-3 text-sm text-white/60">
              A simple flow to get you funded, trading, and withdrawing with confidence.
            </p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {howToSteps.map((step, index) => (
              <div
                key={step.title}
                className={`rounded-[26px] border border-white/5 bg-[#0a0b10] px-6 py-6 shadow-lg ${step.cardClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-black bg-primary ${step.badgeClass}`}>
                    {index + 1}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Step</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-white/50">{step.copy}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-black shadow-[0_18px_50px_-30px_rgba(74,222,128,0.3)] transition-transform hover:-translate-y-0.5"
            >
              Start trading
            </Link>
          </div>
        </div>
      </motion.section> */}

      {/* <motion.section {...sectionProps} id="features" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid gap-6 rounded-[32px] bg-white/90 p-6 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.5)] lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-[26px] border border-[#e7ebf2] bg-white px-6 py-5 shadow-[0_20px_60px_-50px_rgba(0,0,0,0.45)]"
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f5f7fb] text-lg">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-[#4b4f5c]">{feature.copy}</p>
            </div>
          ))}
        </div>
      </motion.section> */}

      <motion.section {...sectionProps} id="advantages" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[32px] bg-card p-8 shadow-[0_35px_90px_-60px_rgba(74,222,128,0.15)] border border-white/5">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">Advantages</p>
              <h2 className="mt-1 text-3xl font-semibold text-white sm:text-4xl">Built for faster investing</h2>
              <p className="mt-2 max-w-2xl text-white/60">
                A modern stack that keeps you connected to markets, insights, and every account you manage.
              </p>
            </div>

          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((item, index) => (
              <div
                key={item.title}
                className="rounded-[22px] border border-white/5 bg-[#0a0b10] px-4 py-5 shadow-lg lg:hover:-translate-y-1 transition-transform"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-black shadow-sm">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-white/50">{item.copy}</p>
              </div>
            ))}
          </div>
          <Link
            href="/signup"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-center text-sm font-semibold text-black shadow-[0_18px_50px_-30px_rgba(74,222,128,0.3)] transition-transform hover:-translate-y-0.5"
          >
            Open account
          </Link>
        </div>
      </motion.section>
      {/* <motion.section {...sectionProps} id="market-overview" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="overflow-hidden rounded-[32px] bg-white/90 p-8 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.5)]">
          <div className="mx-auto max-w-2xl">
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-semibold text-[#6c7280]">
              {marketTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMarketTab(tab.id)}
                  className={`relative ${marketTab === tab.id ? "text-[#0c0c0c]" : "text-[#6c7280] hover:text-[#0c0c0c]"}`}
                >
                  {tab.label}
                  {marketTab === tab.id && (
                    <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-[#0c0c0c]" />
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-8 overflow-hidden rounded-[26px] border border-[#e7ebf2] bg-white">
            <div className="grid grid-cols-[2.2fr_1fr] gap-4 border-b border-[#e7ebf2] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#7a8090]">
              <span>Instrument</span>
              <span className="text-right">Price</span>
            </div>
            <div className="divide-y divide-[#eef1f6]">
              {[
                ...(marketTab === "all" || marketTab === "crypto" ? marketRows.map((row) => ({ ...row, tag: "Crypto" })) : []),
                ...(marketTab === "all" || marketTab === "stocks" ? stockRows.map((row) => ({ ...row, tag: "Stock" })) : []),
                ...(marketTab === "all" || marketTab === "etfs" ? etfRows.map((row) => ({ ...row, tag: "ETF" })) : []),
                ...(marketTab === "all" || marketTab === "cfd" ? cfdRows.map((row) => ({ ...row, tag: "CFD" })) : [])
              ].map((row) => (
                <div
                  key={`${row.tag}-${row.name}`}
                  className="grid grid-cols-[2.2fr_1fr] items-center gap-4 px-6 py-4 text-sm"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={getImageSrc(row.icon)}
                      alt={row.name}
                      className="h-12 w-12 rounded-2xl bg-[#f2f4f8] object-contain p-2"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-base font-semibold text-[#0c0c0c]">
                        <span className="truncate">{row.name}</span>
                        <span className="rounded-full bg-[#eef1f6] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a8090]">
                          {row.tag}
                        </span>
                      </div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[#a1a7b3]">{row.symbol}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#0c0c0c]">{row.price}</p>
                    <div className="mt-2 flex items-center justify-end gap-3">
                      <svg viewBox="0 0 120 40" className="h-8 w-20" aria-hidden>
                        <path
                          d={
                            row.positive
                              ? "M5 26 C25 18 40 16 60 20 C80 24 95 18 115 12"
                              : "M5 14 C25 20 40 24 60 22 C80 20 95 26 115 30"
                          }
                          fill="none"
                          stroke={row.positive ? "#a4d700" : "#f87171"}
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className={`text-xs font-semibold ${row.positive ? "text-[#7db500]" : "text-rose-500"}`}>
                        {row.percent}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section> */}
      <motion.section {...sectionProps} id="pulse" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="text-center mb-16">
          <span className="inline-block py-1 px-3 rounded-full border border-[#2d58f3]/30 bg-[#2d58f3]/10 text-xs font-semibold uppercase tracking-wider text-[#5b7fff] mb-4">
            BENEFITS
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Why Choose Us?
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Innovative tools and powerful insights designed to elevate your business
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: <DollarSign className="w-6 h-6 text-[#5b7fff]" />,
              title: "Instant Savings",
              desc: "Get immediate savings on every purchase, powered by AI to optimize your transactions."
            },
            {
              icon: <LineChart className="w-6 h-6 text-[#5b7fff]" />,
              title: "Real-Time Insights",
              desc: "Make smarter decisions with live data and actionable insights, delivered in real-time to stay ahead of the curve"
            },
            {
              icon: <ArrowLeftRight className="w-6 h-6 text-[#5b7fff]" />,
              title: "Flexible Plans",
              desc: "Choose plans that adapt to your business needs, offering unparalleled scalability and cost-effectiveness"
            },
            {
              icon: <Lock className="w-6 h-6 text-[#5b7fff]" />,
              title: "Secure Transactions",
              desc: "Prioritize safety with cutting-edge encryption and robust security features for every interaction"
            },
            {
              icon: <Settings className="w-6 h-6 text-[#5b7fff]" />,
              title: "Adaptive Features",
              desc: "Leverage AI-driven features that evolve with your business, ensuring efficiency and innovation at every step"
            },
            {
              icon: <Headphones className="w-6 h-6 text-[#5b7fff]" />,
              title: "Dedicated Support",
              desc: "Access expert assistance 24/7 to ensure you're never alone on your growth journey"
            }
          ].map((item, i) => (
            <div key={i} className="group relative rounded-[24px] border border-white/5 bg-[#0a0b10] p-8 transition-all hover:bg-[#0f111a] hover:border-white/10">
              {/* Radial gradient glow effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: "radial-gradient(400px circle at top center, rgba(45, 88, 243, 0.08), transparent 40%)"
                }}
              />

              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-[#131625] border border-white/5 flex items-center justify-center mb-6 shadow-[0_0_20px_-5px_rgba(91,127,255,0.15)] group-hover:shadow-[0_0_25px_-5px_rgba(91,127,255,0.3)] transition-shadow">
                  {item.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{item.title}</h3>
                <p className="text-sm leading-relaxed text-white/50 group-hover:text-white/70 transition-colors">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
      <motion.section {...sectionProps} className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid gap-8 rounded-[32px] bg-card p-8 shadow-[0_35px_90px_-60px_rgba(74,222,128,0.15)] border border-white/5 lg:grid-cols-[1fr_1.2fr_1fr] lg:items-center">
          <div className="space-y-4 text-center lg:col-start-2 lg:col-end-3">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary">Testimonials</p>
            <h3 className="text-3xl font-semibold sm:text-4xl text-white">
              Traders <span className="text-white underline decoration-primary decoration-4 underline-offset-4">Words</span> About Us
            </h3>
            <div className="flex flex-col w-full justify-center gap-4 overflow-x-auto pb-2 md:flex-row">
              {[
                {
                  title: "It’s been fantastic!",
                  copy: "Quick execution, solid returns. This broker knows how to keep traders happy.",
                  author: "Nora Penelope",
                  location: "San Francisco",
                  rating: "4.5 out of 5",
                },
                // {
                //   title: "Super smooth experience",
                //   copy: "Funding was fast, trades were clean, and the dashboard keeps everything easy to track.",
                //   author: "Daniel Kim",
                //   location: "Austin",
                //   rating: "5 out of 5",
                // },
                {
                  title: "Awesome!",
                  copy: "This broker delivers results! I've seen my investments grow consistently, and their platform is a breeze to use.",
                  author: "John Miller",
                  location: "New York",
                  rating: "5 out of 5",
                },
                {
                  title: "Clear and reliable",
                  copy: "Transparent fees, quick withdrawals, and support that actually responds.",
                  author: "Maya Alvarez",
                  location: "Miami",
                  rating: "4.7 out of 5",
                },
                // {
                //   title: "Exactly what I needed",
                //   copy: "The copy trading tools are intuitive and the execution speed is excellent.",
                //   author: "Samuel Okoye",
                //   location: "Toronto",
                //   rating: "4.8 out of 5",
                // },
              ].map((t) => (
                <div
                  key={t.title}
                  className="min-w-[260px] flex-1 rounded-[22px] border border-white/5 bg-card/60 px-5 py-5 shadow-lg backdrop-blur-sm"
                >
                  <div className="text-lg font-semibold text-white">{t.title}</div>
                  <p className="mt-3 text-sm text-white/60">{t.copy}</p>
                  <div className="mt-4 text-sm text-white/80">
                    <p className="font-semibold">{t.author}</p>
                    <p className="text-primary">{t.location}</p>
                    <p className="mt-1 text-xs text-white/40">{t.rating}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>
      <footer id="contact" className="bg-background text-white border-t border-white/5">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {/* <LogoMark className="h-10 w-10" width={40} height={40} /> */}
              <span className="text-lg font-semibold">Cryptogram</span>
            </div>
            <p className="text-sm text-white/70">
              Boost the flow of your capital with smarter tools, live insights, and a bold investing experience.
            </p>
          </div>
          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">Links</p>
            <Link href="/" className="block text-white/80 hover:text-white">Home</Link>
            <Link href="/#market" className="block text-white/80 hover:text-white">Market</Link>
            <Link href="/#pulse" className="block text-white/80 hover:text-white">Why us</Link>
            <Link href="/#advantages" className="block text-white/80 hover:text-white">Investment</Link>
          </div>
          {/* <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">Company</p>
            <Link className="block text-white/80 hover:text-white" href="/">About</Link>
            <Link className="block text-white/80 hover:text-white" href="/">Careers</Link>
            <Link className="block text-white/80 hover:text-white" href="/">Privacy</Link>
            <Link className="block text-white/80 hover:text-white" href="/">Terms</Link>
          </div> */}
          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">Subscribe</p>
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2">
              <input
                type="email"
                placeholder="Your email"
                className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
              />
              <button className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-black font-semibold">
                →
              </button>
            </div>
            <div className="flex flex-col gap-3 text-white/70">
              <a href="mailto:support@cryptogram.org">support@cryptogram.org</a>
              <a href="tel:+17069619671">+1 (706) 961-9671</a>
              <a href="https://maps.app.goo.gl/xw3QKb24VjVw7U7f9">8 The Green, Dover, Delaware 19901</a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
