import Link from "next/link";
import { Heart, Search, ShoppingBag } from "lucide-react";

const navItems = [
  { label: "Home", href: "#home" },
  { label: "Flavours", href: "#flavours" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact Us", href: "#contact" },
];

const IceCreamArt = () => (
  <svg
    viewBox="0 0 520 640"
    aria-hidden="true"
    className="w-full max-w-[460px] drop-shadow-[0_28px_45px_rgba(167,64,91,0.35)]"
  >
    <defs>
      <linearGradient id="scoopPink" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffb3c7" />
        <stop offset="55%" stopColor="#f67aa0" />
        <stop offset="100%" stopColor="#e35e86" />
      </linearGradient>
      <linearGradient id="scoopCream" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff8ee" />
        <stop offset="100%" stopColor="#f3dccf" />
      </linearGradient>
      <linearGradient id="scoopCream2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff9f0" />
        <stop offset="100%" stopColor="#f1d4c2" />
      </linearGradient>
      <linearGradient id="cone" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f7c27c" />
        <stop offset="100%" stopColor="#d9904b" />
      </linearGradient>
      <radialGradient id="glow" cx="0.5" cy="0.2" r="0.8">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="260" cy="600" rx="170" ry="26" fill="#f3a6ba" opacity="0.35" />

    <g>
      <circle cx="260" cy="170" r="110" fill="url(#scoopPink)" />
      <circle cx="225" cy="300" r="128" fill="url(#scoopCream)" />
      <circle cx="285" cy="360" r="120" fill="url(#scoopCream2)" />
      <path
        d="M150 300 C160 360 210 340 220 380 C230 430 290 410 310 445 C330 480 385 470 405 430 C420 400 430 360 440 320"
        fill="none"
        stroke="#f38faf"
        strokeWidth="28"
        strokeLinecap="round"
      />
      <path
        d="M170 320 C180 360 215 345 230 385 C250 435 305 420 330 450 C355 480 395 470 415 430"
        fill="none"
        stroke="#ffb9cd"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="215" cy="230" r="60" fill="url(#glow)" />
    </g>

    <path
      d="M195 390 L325 390 L260 615 Z"
      fill="url(#cone)"
      stroke="#d58c48"
      strokeWidth="8"
      strokeLinejoin="round"
    />
    <g stroke="#c87735" strokeWidth="6" opacity="0.8">
      <path d="M225 430 L295 430" />
      <path d="M215 470 L305 470" />
      <path d="M205 510 L315 510" />
      <path d="M210 550 L310 550" />
    </g>
    <g stroke="#c87735" strokeWidth="5" opacity="0.55">
      <path d="M235 410 L255 615" />
      <path d="M265 405 L245 615" />
      <path d="M295 410 L275 615" />
    </g>

    <g>
      <circle cx="260" cy="75" r="32" fill="#f26e8e" />
      <circle cx="250" cy="70" r="12" fill="#ffd6e1" />
      <path
        d="M242 46 C255 40 272 40 285 54"
        stroke="#6db36d"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M248 40 C258 28 278 26 292 36"
        stroke="#7cc57a"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </g>

    <g>
      <circle cx="150" cy="560" r="26" fill="#df2f59" />
      <circle cx="185" cy="580" r="18" fill="#6b3b86" />
      <circle cx="335" cy="570" r="20" fill="#df2f59" />
      <circle cx="370" cy="585" r="16" fill="#6b3b86" />
      <path d="M135 555 C150 540 165 540 180 555" stroke="#6db36d" strokeWidth="6" />
      <path d="M325 565 C340 550 355 550 370 565" stroke="#6db36d" strokeWidth="6" />
    </g>
  </svg>
);

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f6b7c8] font-['Nunito'] text-[#6f2b3f]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-white/40 blur-3xl" />
        <div className="absolute right-10 top-12 h-72 w-72 rounded-full bg-[#ffd2df] blur-3xl" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[#f49bb3] blur-[120px]" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-white/70 shadow-lg">
            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#ffb3c7] via-[#f16a90] to-[#e25781]" />
          </div>
          <div className="leading-none">
            <p className="font-['Fredoka'] text-lg font-semibold tracking-wide text-[#8b3a52]">
              FROSTY
            </p>
            <p className="font-['Fredoka'] text-lg font-semibold tracking-wide text-[#8b3a52]">
              SCOOPS
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-2 rounded-full bg-white/45 px-3 py-2 text-sm font-semibold text-[#8a3f55] shadow-lg backdrop-blur lg:flex">
          {navItems.map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              className={`rounded-full px-4 py-2 transition ${
                index === 0
                  ? "bg-white text-[#c05372] shadow"
                  : "hover:bg-white/70"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {[
            { Icon: Search, label: "Search" },
            { Icon: Heart, label: "Favorites" },
            { Icon: ShoppingBag, label: "Cart" },
          ].map(({ Icon, label }) => (
            <button
              key={label}
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full bg-white/50 text-[#8a3f55] shadow-md transition hover:bg-white"
              aria-label={label}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
      </header>

      <section
        id="home"
        className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-6 pb-20 pt-16 lg:grid-cols-[1.1fr_1.3fr_0.8fr]"
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="relative mx-auto h-full max-w-6xl px-6">
            <span className="absolute left-0 top-16 font-['Fredoka'] text-[clamp(4rem,14vw,11rem)] font-bold text-white/60">
              ICE
            </span>
            <span className="absolute right-0 top-16 font-['Fredoka'] text-[clamp(4rem,14vw,11rem)] font-bold text-white/60">
              CREAM
            </span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <p className="text-lg font-semibold text-white/80">Delightful Creamy</p>
          <h1 className="sr-only">Frosty Scoops Ice Cream</h1>
          <p className="max-w-sm text-sm leading-6 text-[#7a3a4f]/90">
            Indulge in our handcrafted ice cream made with rich ingredients, bold flavours,
            and pure creamy bliss.
          </p>
          <button className="rounded-full bg-[#b24766] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(178,71,102,0.35)] transition hover:-translate-y-0.5 hover:bg-[#a53f5c]">
            Buy Now
          </button>
        </div>

        <div className="relative z-10 flex items-center justify-center">
          <div className="relative">
            <IceCreamArt />
            <span className="absolute -left-10 top-24 h-3 w-3 rounded-full bg-white/70" />
            <span className="absolute -right-6 top-36 h-2 w-2 rounded-full bg-white/60" />
            <span className="absolute left-6 bottom-40 h-4 w-4 rounded-full bg-white/50" />
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-start gap-8 lg:items-end">
          <p className="font-['Fredoka'] text-2xl font-semibold text-white/85 lg:text-3xl">
            Made With Love!
          </p>
          <div className="flex items-center gap-3 rounded-full bg-white/65 px-4 py-2 shadow-lg">
            <div className="flex -space-x-2">
              {[
                { name: "AR", color: "from-[#f7a8c0] to-[#f06d92]" },
                { name: "JS", color: "from-[#ffd4aa] to-[#f7b269]" },
                { name: "KM", color: "from-[#bca1ff] to-[#8c6be6]" },
              ].map((item) => (
                <div
                  key={item.name}
                  className={`grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-gradient-to-br ${item.color} text-xs font-semibold text-white`}
                >
                  {item.name}
                </div>
              ))}
            </div>
            <div className="rounded-full bg-[#d46a88] px-3 py-2 text-xs font-semibold text-white">
              100+
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
