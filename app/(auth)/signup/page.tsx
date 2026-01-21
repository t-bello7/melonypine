import Link from "next/link";
import { SignUpForm } from "@/components/sign-up-form";
import { LogoMark } from "@/components/brand/Logo";

const copySteps = [
  {
    title: "Create your profile",
    copy: "Set your risk limits and the markets you want to follow.",
  },
  {
    title: "Fund your copy wallet",
    copy: "Allocate capital and pick how much to mirror on each trade.",
  },
  {
    title: "Mirror top traders",
    copy: "Auto-copy positions and track performance in real time.",
  },
];

export default function Page() {
  return (
    <div className="min-h-svh bg-[#050607] text-white">
      <div className="relative flex min-h-svh items-center justify-center px-4 py-10">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#1b2f23]/60 blur-[140px]" />
          <div className="absolute right-0 top-16 h-96 w-96 rounded-full bg-[#12311f]/70 blur-[160px]" />
          <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-[#0b1f15]/70 blur-[160px]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_55%)]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              aria-hidden
              className="select-none text-[18vw] font-semibold uppercase tracking-tight text-white/5"
            >
              CopyTrade
            </span>
          </div>
        </div>
        <div className="relative w-full max-w-6xl">
          <div className="grid overflow-hidden rounded-[36px] border border-white/10 bg-[#0b0d12]/95 shadow-[0_60px_140px_-80px_rgba(0,0,0,0.8)] lg:grid-cols-[1.08fr_0.92fr]">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#32e57b] via-[#22c55e] to-[#0f7a3d] px-8 py-10 text-[#04130a] sm:px-10">
              <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.6),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.4),transparent_50%),radial-gradient(circle_at_50%_80%,rgba(255,255,255,0.35),transparent_55%)]" />
              <div className="relative space-y-7">
                <Link href="/" className="flex items-center gap-3">
                  <LogoMark width={40} height={40} mode="dark" />
                  <div>
                    <p className="text-xl font-semibold">Cryptogram</p>
                    <p className="text-[11px] uppercase tracking-[0.32em] text-black/60">
                      Copy trading
                    </p>
                  </div>
                </Link>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-black/60">
                    Get started
                  </p>
                  <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
                    Copy trading investment, simplified.
                  </h1>
                  <p className="mt-3 max-w-sm text-sm text-black/70">
                    Build a portfolio that mirrors proven traders while keeping your risk controls in place.
                  </p>
                </div>
                <div className="relative space-y-4 pl-10">
                  <span
                    aria-hidden
                    className="absolute left-4 top-2 h-[calc(100%-16px)] w-px bg-black/20"
                  />
                  {copySteps.map((step, index) => (
                    <div
                      key={step.title}
                      className="relative rounded-2xl border border-black/10 bg-black/10 p-4 shadow-[0_20px_40px_-30px_rgba(0,0,0,0.45)]"
                    >
                      <span className="absolute -left-10 top-4 flex h-7 w-7 items-center justify-center rounded-full border border-black/15 bg-white/80 text-xs font-semibold text-black">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-base font-semibold">{step.title}</h3>
                      <p className="mt-1 text-sm text-black/70">{step.copy}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-black/10 px-4 py-3 text-sm font-semibold text-black/70">
                  <span className="inline-flex h-2 w-2 rounded-full bg-black" />
                  Copy real traders, control your exposure.
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center border-t border-white/10 bg-[#0a0b10]/95 px-8 py-10 sm:px-10 lg:border-l lg:border-t-0">
              <SignUpForm className="mx-auto w-full max-w-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
