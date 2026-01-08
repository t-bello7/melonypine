"use client";
import { motion } from "framer-motion";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import AppleLogo from "@/assets/images/brands/apple.svg";
import TeslaLogo from "@/assets/images/brands/tesla.svg";
import AmazonLogo from "@/assets/images/brands/amazon.svg";
import BitcoinIcon from "@/assets/images/bitcoin_icon.png";
import EthIcon from "@/assets/images/eth_icon.png";
import TetherIcon from "@/assets/images/tether_icon.png";
import XrpIcon from "@/assets/images/xpr_icon.png";
import CryptoIcon from "@/assets/images/cryptocurrency.png";
import HeroBackground from "@/assets/images/gradient-5.png";

const features = [
  { title: "Staking Opportunities", copy: "Earn consistent rewards while supporting blockchain security and efficiency.", icon: "💼" },
  { title: "Investment Solutions", copy: "Tailored strategies to maximize your financial growth and secure your future.", icon: "📈" },
  { title: "Copy Trading", copy: "Replicate strategies of top-performing investors and enhance your portfolio with minimal effort.", icon: "🛡️" },
];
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
    title: "Select a plan",
    copy: "Choose the plan that matches your goals and risk level.",
    cardClass: "bg-gradient-to-br from-[#d6f3ff] via-[#e6f9ff] to-[#f4fdff] border-white/70",
    badgeClass: "bg-[#9fe2ff] text-[#0c0c0c]",
  },
  {
    title: "Copy a trader",
    copy: "Follow top traders automatically with live allocation.",
    cardClass: "bg-gradient-to-br from-[#ddd4ff] via-[#ebe5ff] to-[#f6f4ff] border-white/70",
    badgeClass: "bg-[#c3b5ff] text-[#0c0c0c]",
  },
  {
    title: "Withdraw earings",
    copy: "Cash out profits whenever you are ready.",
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
    positive: false,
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
const tickers = [
  { name: "XRP", rank: "#5", price: "$2.00", change: "-0.71%", mcap: "$120.99B", vol: "$1.90B", positive: false, icon: "https://cryptologos.cc/logos/xrp-xrp-logo.png?v=032" },
  { name: "USDC", rank: "#6", price: "$0.9998", change: "-0.02%", mcap: "$78.39B", vol: "$7.62B", positive: false, icon: "https://cryptologos.cc/logos/usd-coin-usdc-logo.png?v=032" },
  { name: "SOL", rank: "#7", price: "$131.72", change: "-0.62%", mcap: "$74.15B", vol: "$3.28B", positive: false, icon: "https://cryptologos.cc/logos/solana-sol-logo.png?v=032" },
  { name: "ETH", rank: "#2", price: "$3,125.44", change: "+0.45%", mcap: "$376.04B", vol: "$20.83B", positive: true, icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png?v=032" },
];
const sectionProps = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.18 },
  // transition: { duration: 0.5, ease: "easeOut" },
};

export default function Home() {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [marketTab, setMarketTab] = useState("all")

  return (
    <main className="bg-gradient-to-b from-[#f9fafb] via-[#f4f7fb] to-[#eef2f6] text-[#0c0c0c]">
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <LogoMark className="h-14 w-14" width={56} height={56} />
            <div>
              <p className="text-lg font-semibold">Capital Catalyst</p>
              <p className="text-xs text-[#4b4f5c]">Invest for the future</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-[#3c414f] md:flex">
            <Link href="#market" className="hover:text-[#0c0c0c]">Market</Link>
            <Link href="#pulse" className="hover:text-[#0c0c0c]">Why us</Link>
            <Link href="#advantages" className="hover:text-[#0c0c0c]">Investment</Link>
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex items-center justify-center rounded-full border border-[#0c0c0c]/10 p-2 text-[#0c0c0c] md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
            >
              <span className="sr-only">Toggle menu</span>
              {mobileOpen ? (
                <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5">
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5">
                  <path
                    d="M4 7h16M4 12h16M4 17h16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
            <button onClick={() =>router.push("/login")} className="hidden rounded-full border border-[#0c0c0c]/20 px-4 py-2 text-sm font-semibold text-[#0c0c0c] transition hover:-translate-y-0.5 hover:border-[#0c0c0c]/40 hover:text-black md:inline-flex">
              Log in
            </button>
            <button onClick={() =>router.push("/signup")} className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#0c0c0c] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_20px_60px_-30px_rgba(0,0,0,0.65)] transition-transform hover:-translate-y-0.5">
              Register
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div id="mobile-nav" className="border-t border-white/60 bg-white/90 px-4 pb-5 pt-3 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-[#0c0c0c]">
              <Link href="#market" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-black/5">
                Market
              </Link>
              <Link href="#pulse" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-black/5">
                Why us
              </Link>
              <Link href="#advantages" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 hover:bg-black/5">
                Investment
              </Link>
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border text-center border-[#0c0c0c]/20 px-3 py-2 text-[#0c0c0c] hover:border-[#0c0c0c]/40 hover:bg-black/5"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#0c0c0c] px-3 py-2 text-center text-white"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </header>
      <motion.section id="market" {...sectionProps} className="relative flex min-h-[40vh] items-center justify-center overflow-hidden pb-14 pt-10">
    
         <div className="relative w-full max-w-7xl overflow-hidden rounded-[36px] bg-gradient-to-br from-[#ecff60] via-[#dfff3f] to-[#c5f63b] p-8 text-[#0c0c0c] shadow-[0_60px_120px_-70px_rgba(132,146,12,0.6)]">
            <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.42),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.38),transparent_45%),radial-gradient(circle_at_50%_90%,rgba(255,255,255,0.35),transparent_40%)]" />
            <div className="relative space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#0c0c0c] shadow-sm">
                New wealth stack
              </div>
              <h1 className="text-4xl font-semibold leading-[1.05] sm:text-5xl">
                Invest for the{" "}
                <span className="underline decoration-[#0c0c0c] decoration-[8px] underline-offset-[14px]">
                  Future
                </span>
              </h1>
              <p className="max-w-xl text-lg text-[#1f2a25]">
                Modern insights, instant execution, and all your accounts in one clear command center.
              </p>
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0c0c0c] px-4 py-2 text-sm font-semibold text-white shadow-lg">
                  <span className="h-2 w-2 rounded-full bg-[#dfff3f]" />
                  Live market feed
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-[#0c0c0c]">
                  Copy Trading
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#0c0c0c]/10 bg-white/70 px-4 py-2 text-sm font-semibold text-[#0c0c0c]">
                  Staking
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {/* <button className="inline-flex items-center gap-2 rounded-full bg-[#0c0c0c] px-5 py-3 text-sm font-semibold text-white shadow-[0_25px_70px_-35px_rgba(0,0,0,0.7)] transition-transform hover:-translate-y-0.5">
                  Download app
                </button> */}
                <div className="flex w-full justify-center">
                  <Link
                    href="#how-to"
                    className="group flex items-center gap-2 text-2xl font-semibold text-[#0c0c0c] transition-transform duration-200 ease-out hover:-translate-y-0.5"
                  >
                    See how it works
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-xs transition-transform duration-200 ease-out group-hover:translate-y-0.5">
                      ↓
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
      </motion.section>
      <motion.section {...sectionProps} id="invest-way" className="w-full px-4 pb-16">
        <div className="rounded-[32px] bg-white/90 p-8 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#7a8090]">Invest</p>
            <h2 className="text-3xl font-semibold text-[#0c0c0c] sm:text-4xl">Invest your way</h2>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
              <div className="space-y-5 rounded-[24px] border border-[#e7ebf2] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(0,0,0,0.3)]">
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
                <h3 className="text-2xl font-semibold text-[#0c0c0c]">Cryptocurrency</h3>
                <p className="mt-2 text-sm text-[#4b4f5c]">Bitcoin, Ethereum, XRP and more with 24/7 market access.</p>
              </div>
              <Link href="/signup" className="inline-flex items-center gap-2 text-sm font-semibold text-[#138a2e]">
                Find out more
                <span aria-hidden>→</span>
              </Link>
            </div>
            <div className="space-y-5 rounded-[24px] border border-[#e7ebf2] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={getImageSrc(TeslaLogo)}
                    alt="Tesla"
                    className="h-16 w-16 rounded-3xl bg-[#f7f8fb] object-contain p-3"
                  />
                  <img
                    src={getImageSrc(AppleLogo)}
                    alt="Apple"
                    className="h-14 w-14 rounded-3xl bg-[#f7f8fb] object-contain p-3"
                  />
                  <img
                    src={getImageSrc(AmazonLogo)}
                    alt="Amazon"
                    className="h-14 w-14 rounded-3xl bg-[#f7f8fb] object-contain p-3"
                  />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-[#0c0c0c]">Stocks</h3>
                <p className="mt-2 text-sm text-[#4b4f5c]">
                  More than 6600 assets from Europe and the United States.
                </p>
              </div>
              <Link href="/signup" className="inline-flex items-center gap-2 text-sm font-semibold text-[#138a2e]">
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
      </motion.section>
      <motion.section {...sectionProps} id="how-to" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[32px] bg-white/90 p-8 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.5)]">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#7a8090]">How to</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#0c0c0c] sm:text-4xl">Deposit, Trade, Earn</h2>
            <p className="mt-3 text-sm text-[#4b4f5c]">
              A simple flow to get you funded, trading, and withdrawing with confidence.
            </p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {howToSteps.map((step, index) => (
              <div
                key={step.title}
                className={`rounded-[26px] border px-6 py-6 shadow-[0_20px_60px_-50px_rgba(0,0,0,0.45)] ${step.cardClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold ${step.badgeClass}`}>
                    {index + 1}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1a7b3]">Step</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-[#0c0c0c]">{step.title}</h3>
                <p className="mt-2 text-sm text-[#4b4f5c]">{step.copy}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-full bg-[#0c0c0c] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_50px_-30px_rgba(0,0,0,0.7)] transition-transform hover:-translate-y-0.5"
            >
              Start trading
            </Link>
          </div>
        </div>
      </motion.section>

      <motion.section {...sectionProps} id="features" className="mx-auto max-w-6xl px-4 pb-16">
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
      </motion.section>

      <motion.section {...sectionProps} id="advantages" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[32px] bg-white/90 p-8 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#4b4f5c]">Advantages</p>
              <h2 className="mt-1 text-3xl font-semibold text-[#0c0c0c] sm:text-4xl">Built for faster investing</h2>
              <p className="mt-2 max-w-2xl text-[#4b4f5c]">
                A modern stack that keeps you connected to markets, insights, and every account you manage.
              </p>
            </div>
         
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((item, index) => (
              <div
                key={item.title}
                className="rounded-[22px] border border-[#e7ebf2] bg-[#f8f9fb] px-4 py-5 shadow-[0_20px_50px_-45px_rgba(0,0,0,0.5)]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0c0c0c] text-xs font-semibold text-white shadow-sm">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-[#4b4f5c]">{item.copy}</p>
              </div>
            ))}
          </div>
          <Link
            href="/signup"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0c0c0c] px-4 py-2 text-center text-sm font-semibold text-white shadow-[0_18px_50px_-30px_rgba(0,0,0,0.7)] transition-transform hover:-translate-y-0.5"
          >
            Open account
          </Link>
        </div>
      </motion.section>
      <motion.section {...sectionProps} id="market-overview" className="mx-auto max-w-6xl px-4 pb-16">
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
      </motion.section>
      <motion.section {...sectionProps} className="w-full px-4 pb-16">
        <div className="overflow-hidden rounded-[32px] bg-white/90 px-6 py-8 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.5)]">
          <h3 className="text-center text-xl font-semibold text-[#0c0c0c]">Our partners around the world</h3>
          <div className="relative mt-6 h-20 overflow-hidden">
            <motion.div
              className="absolute left-0 top-0 flex w-[200%] items-center gap-6"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
            >
              {[...partners, ...partners].map((partner, idx) => (
                <div
                  key={`${partner.name}-${idx}`}
                  className="flex h-16 w-32 flex-shrink-0 items-center justify-center rounded-2xl border border-[#e7ebf2] bg-[#f8f9fb] px-3 py-2 shadow-sm"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="max-h-10 max-w-full object-contain"
                    loading="lazy"
                  />
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>
      <motion.section {...sectionProps} id="pulse" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="overflow-hidden rounded-[32px] bg-gradient-to-b from-[#0b0c12] via-[#0d0f18] to-[#11131c] text-white shadow-[0_40px_90px_-50px_rgba(0,0,0,0.75)]">
          <div className="flex flex-col gap-8 px-6 py-10">
            <div className="text-center space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">Why Capital Catalyst</p>
              <h3 className="text-3xl font-semibold sm:text-4xl">
                Reasons to <span className="text-[#dfff3f]">Choose Capital Catalyst</span>
              </h3>
            </div>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr_1fr] lg:items-center">
              <div className="space-y-4">
                {[
                  { title: "Friendly Interface", copy: "Improving accessibility and satisfaction through a clean, friendly UI." },
                  { title: "24/7 Support", copy: "A dedicated customer care team ready around the clock to assist you." },
                ].map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-[22px] border border-white/10 bg-white/5 px-5 py-4 shadow-[0_25px_70px_-55px_rgba(0,0,0,0.8)]"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#dfff3f]">0{idx + 1}</p>
                    <h4 className="mt-1 text-xl font-semibold text-white">{item.title}</h4>
                    <p className="mt-2 text-sm text-white/70">{item.copy}</p>
                  </div>
                ))}
              </div>
              <div className="relative mx-auto w-full max-w-[520px]">
                <div className="absolute -left-8 top-6 h-32 w-32 rounded-full bg-[#dfff3f]/20 blur-3xl" />
                <div className="absolute right-0 bottom-0 h-28 w-28 rounded-full bg-white/10 blur-3xl" />
                <div className="relative overflow-hidden rounded-[28px] border border-white/10 shadow-[0_30px_100px_-70px_rgba(0,0,0,0.85)]">
                  <img
                    src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"
                    alt="Investor focus"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { title: "Highly Secured", copy: "Enterprise-grade encryption keeps every move and balance safe." },
                  { title: "Award Winning", copy: "Industry recognition for speed, execution quality, and service." },
                ].map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-[22px] border border-white/10 bg-white/5 px-5 py-4 shadow-[0_25px_70px_-55px_rgba(0,0,0,0.8)]"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#dfff3f]">0{idx + 3}</p>
                    <h4 className="mt-1 text-xl font-semibold text-white">{item.title}</h4>
                    <p className="mt-2 text-sm text-white/70">{item.copy}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>
      <motion.section {...sectionProps} className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid gap-8 rounded-[32px] bg-gradient-to-b from-white via-[#f7f8fb] to-[#eef2f6] p-8 shadow-[0_35px_90px_-60px_rgba(0,0,0,0.45)] lg:grid-cols-[1fr_1.2fr_1fr] lg:items-center">
     

          <div className="space-y-4">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.32em] text-[#4b4f5c]">Testimonials</p>
            <h3 className="text-center text-3xl font-semibold sm:text-4xl">
              Traders <span className="text-[#0c0c0c] underline decoration-[#dfff3f] decoration-4 underline-offset-4">Words</span> About Us
            </h3>
            <div className="space-y-4">
              {[
                {
                  title: "It’s been fantastic!",
                  copy: "Quick execution, solid returns. This broker knows how to keep traders happy.",
                  author: "Nora Penelope",
                  location: "San Francisco",
                  rating: "4.5 out of 5",
                },
                {
                  title: "Super smooth experience",
                  copy: "Funding was fast, trades were clean, and the dashboard keeps everything easy to track.",
                  author: "Daniel Kim",
                  location: "Austin",
                  rating: "5 out of 5",
                },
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
                {
                  title: "Exactly what I needed",
                  copy: "The copy trading tools are intuitive and the execution speed is excellent.",
                  author: "Samuel Okoye",
                  location: "Toronto",
                  rating: "4.8 out of 5",
                },
              ].map((t) => (
                <div
                  key={t.title}
                  className="rounded-[22px] border border-[#e7ebf2] bg-white px-5 py-5 shadow-[0_30px_70px_-50px_rgba(0,0,0,0.3)]"
                >
                  <div className="text-lg font-semibold text-[#0c0c0c]">{t.title}</div>
                  <p className="mt-3 text-sm text-[#4b4f5c]">{t.copy}</p>
                  <div className="mt-4 text-sm text-[#0c0c0c]">
                    <p className="font-semibold">{t.author}</p>
                    <p className="text-[#2956e3]">{t.location}</p>
                    <p className="mt-1 text-xs text-[#4b4f5c]">{t.rating}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>
      <footer className="bg-[#0c0c0c] text-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <LogoMark className="h-10 w-10" width={40} height={40} />
              <span className="text-lg font-semibold">Capital Catalyst</span>
            </div>
            <p className="text-sm text-white/70">
              Boost the flow of your capital with smarter tools, live insights, and a bold investing experience.
            </p>
          </div>
          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">Links</p>
            <Link href="/" className="block text-white/80 hover:text-white">Home</Link>
            <Link href="/#market" className="block text-white/80 hover:text-white">Market</Link>
            <Link href="/#pulse"  className="block text-white/80 hover:text-white">Why us</Link>
            <Link href="/#advantages"  className="block text-white/80 hover:text-white">Investment</Link>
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
              <button className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dfff3f] text-[#0c0c0c] font-semibold">
                →
              </button>
            </div>
            <div className="flex flex-col gap-3 text-white/70">
              <span>support@capitalcatalyst.org</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
