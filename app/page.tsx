"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExoticBerry,
  GreekYoghurt,
  TropicalDeluxe,
  Logo
} from "@/assets/images";
import { useCart } from "@/components/providers/CartProvider";

const navItems = [
  { label: "Home", href: "#home" },
  // { label: "Flavours", href: "#flavours" },
  // { label: "Testimonials", href: "#testimonials" },
  // { label: "Contact Us", href: "#contact" },
];

const products = [
  {
    name: "Unsweetened Greek Yoghurt",
    description:
      "Indulge in the creamy richness of our Greek Yoghurt, a perfect blend of tangy and smooth flavors that will delight your taste buds with every spoonful.",
    image: GreekYoghurt,
    price: 5400
   },
  {
    name: "Delicious Drinking Yoghurt",
    description:
      "Experience the irresistible allure of our Delicious Drinking Yoghurt, a velvety blend of creamy goodness and luscious flavors that will captivate your senses with every sip.",
    image: GreekYoghurt,  
    price: 5400
  },
  {
    name: "Tropical Deluxe Parfait",
    description:
      "A vibrant blend of tropical fruits and creamy indulgence, transporting you to a paradise of flavor in every bite.",
    image: TropicalDeluxe,
    price: 5400,
  },
  {
    name: "Exotic Berry Parfait",
    description:
      "Experience a burst of vibrant flavors with our Exotic Berry Parfait, where luscious berries meet creamy indulgence in every spoonful.",
    image: ExoticBerry,
    price: 5400,
  },
];

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  const { addItem } = useCart();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % products.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [isMounted]);

  const displayIndex = isMounted ? activeIndex : 0;
  const heroProduct = products[displayIndex];
  const sideProducts = useMemo(() => {
    const nextIndex = (displayIndex + 1) % products.length;
    const nextNextIndex = (displayIndex + 2) % products.length;
    return [products[nextIndex], products[nextNextIndex]];
  }, [displayIndex]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f6b7c8] font-['Nunito'] text-[#6f2b3f]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-white/40 blur-3xl" />
        <div className="absolute right-10 top-12 h-72 w-72 rounded-full bg-[#ffd2df] blur-3xl" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[#f49bb3] blur-[120px]" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6">
        <Link className="flex items-center gap-3" href="/">
            <Image src={Logo} alt="Melony Logo" className="h-12 w-auto" />
        </Link>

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
        id="hero"
        className="relative mx-auto grid items-center w-full max-w-6xl gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1fr_1.15fr]"
      >
        <div key={heroProduct.name} className="relative z-10 space-y-6 animate-fade-slide">
          <p className="text-lg font-semibold text-white/80">Delightful Creamy</p>
          <h1 className="font-['Fredoka'] text-[clamp(2.9rem,6.8vw,5rem)] font-extrabold uppercase leading-[0.92] text-white drop-shadow-[0_10px_0_rgba(0,0,0,0.08)]">
            <span className="block">{heroProduct.name.split(" ")[0]}</span>
            <span className="block">
              {heroProduct.name.split(" ").slice(1).join(" ")}
            </span>
          </h1>
          <p className="max-w-sm text-sm leading-6 text-white/85">
            {heroProduct.description}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              className="rounded-full bg-[#c94b6a] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(201,75,106,0.35)] transition hover:-translate-y-0.5 hover:bg-[#b3435f]"
              onClick={() => {
                addItem({
                  id: heroProduct.name,
                  name: heroProduct.name,
                  price: heroProduct.price,
                  image: heroProduct.image,
                });
                router.push("/checkout");
              }}
            >
              Order Now
            </button>
            <span className="rounded-full bg-[#d04f70] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(208,79,112,0.25)]">
              90RS/-
            </span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            {products.map((product, index) => (
              <button
                key={product.name}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`h-3 w-3 rounded-full transition ${
                  index === activeIndex
                    ? "scale-125 bg-white"
                    : "bg-white/45 hover:bg-white/70"
                }`}
                aria-label={`Show ${product.name}`}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-start justify-center lg:pt-2">
          <div className="relative w-full max-w-[760px]">
            <div key={heroProduct.name} className="relative z-10 w-full max-w-[540px] lg:-ml-6 animate-fade-scale">
              <Image
                src={heroProduct.image}
                alt={heroProduct.name}
                width={560}
                height={560}
                className="w-full drop-shadow-[0_28px_40px_rgba(0,0,0,0.25)]"
                priority
              />
            </div>
            <div className="absolute right-10 top-6 w-[170px]">
              <Image
                src={sideProducts[0].image}
                alt={sideProducts[0].name}
                width={170}
                height={170}
                className="w-full drop-shadow-[0_18px_26px_rgba(0,0,0,0.25)]"
              />
            </div>
            <div className="absolute right-0 top-32 w-[95px]">
              <Image
                src={sideProducts[1].image}
                alt={sideProducts[1].name}
                width={95}
                height={95}
                className="w-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.25)]"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
