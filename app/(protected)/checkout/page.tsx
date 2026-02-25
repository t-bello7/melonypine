"use client";

import Image from "next/image";
import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/providers/CartProvider";

const steps = [
  { label: "Shipping", status: "complete" },
  { label: "Payment", status: "current" },
  { label: "Confirmation", status: "upcoming" },
] as const;

const shipping = 0;

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

export default function CheckoutPage() {
  const { items, subtotal } = useCart();
  const total = subtotal + shipping;
  const [mobileStep, setMobileStep] = useState<"order" | "payment">("order");
  const isOrderStep = mobileStep === "order";

  return (
    <div className="-m-5 min-h-screen bg-[#f6f6f3] font-['Nunito'] text-[#1f1f1f]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-semibold text-[#9aa08f]">
          {steps.map((step, index) => (
            <div key={step.label} className="flex items-center gap-3">
              <span
                className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold shadow-sm ${
                  step.status === "complete"
                    ? "bg-[#7aa85c] text-white"
                    : step.status === "current"
                      ? "bg-[#7aa85c] text-white"
                      : "bg-[#e6e6e0] text-[#7f7f7a]"
                }`}
              >
                {step.status === "complete" ? <Check size={16} /> : index + 1}
              </span>
              <span
                className={`text-sm ${
                  step.status === "upcoming" ? "text-[#8f8f88]" : "text-[#6b8a5b]"
                }`}
              >
                {step.label}
              </span>
              {index < steps.length - 1 && (
                <span className="hidden h-px w-12 bg-[#d8d8d1] sm:block" />
              )}
            </div>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.85fr]">
          <section
            className={`order-2 space-y-6 lg:order-1 ${
              isOrderStep ? "hidden lg:block" : ""
            }`}
          >
            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-label="Go back"
                className="grid h-9 w-9 place-items-center rounded-md border border-[#d6d6cf] bg-white text-[#6b6b65] shadow-sm"
                onClick={() => setMobileStep("order")}
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-[#2a2a26]">Payment Information</h1>
                <p className="mt-1 text-sm text-[#8b8b83]">
                  Select one of the following payment option.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#a6c48a] bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.06)]">
              <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#7aa85c]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#7aa85c]" />
                </span>
                <span>Pay with credit or debit card</span>
                <div className="ml-auto flex items-center gap-2 text-xs font-semibold text-[#8e9a84]">
                  <span className="rounded bg-[#f2f2ee] px-2 py-1 text-[#2454b8]">VISA</span>
                  <span className="rounded bg-[#f2f2ee] px-2 py-1 text-[#c44d2e]">MC</span>
                  <span className="rounded bg-[#f2f2ee] px-2 py-1 text-[#1a6b97]">AMEX</span>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#8b8b83]">
                    Card number
                  </label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    className="mt-2 w-full rounded-lg border border-[#d7d7d1] bg-white px-4 py-3 text-sm text-[#2c2c28] shadow-inner focus:border-[#7aa85c] focus:outline-none focus:ring-2 focus:ring-[#cfe1bf]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#8b8b83]">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder=""
                    className="mt-2 w-full rounded-lg border border-[#d7d7d1] bg-white px-4 py-3 text-sm text-[#2c2c28] shadow-inner focus:border-[#7aa85c] focus:outline-none focus:ring-2 focus:ring-[#cfe1bf]"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wide text-[#8b8b83]">
                      Expiration
                    </label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      className="mt-2 w-full rounded-lg border border-[#d7d7d1] bg-white px-4 py-3 text-sm text-[#2c2c28] shadow-inner focus:border-[#7aa85c] focus:outline-none focus:ring-2 focus:ring-[#cfe1bf]"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-xs font-semibold uppercase tracking-wide text-[#8b8b83]">
                      CVC
                      <span className="ml-2 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#c4c4bd] text-[10px] text-[#8b8b83]">
                        ?
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="CVC"
                      className="mt-2 w-full rounded-lg border border-[#d7d7d1] bg-white px-4 py-3 text-sm text-[#2c2c28] shadow-inner focus:border-[#7aa85c] focus:outline-none focus:ring-2 focus:ring-[#cfe1bf]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#d6d6cf] bg-white px-6 py-4 text-sm font-semibold text-[#4c4c46] shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#c9c9c1]" />
                <span>Pay with Paypal</span>
              </div>
              <span className="text-[#1b79b3]">PayPal</span>
            </div>

            <button
              type="button"
              disabled={items.length === 0}
              className="w-full rounded-2xl bg-[#7aa85c] px-6 py-4 text-lg font-semibold text-white shadow-[0_14px_30px_rgba(122,168,92,0.4)] transition hover:-translate-y-0.5 hover:bg-[#6e9a54] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Pay {formatPrice(total)}
            </button>
          </section>

          <aside
            className={`order-1 h-fit rounded-2xl border border-[#d6d6cf] bg-white p-6 shadow-[0_12px_30px_rgba(0,0,0,0.06)] lg:order-2 ${
              isOrderStep ? "" : "hidden lg:block"
            }`}
          >
            <h2 className="text-lg font-bold text-[#2b2b26]">Your Order</h2>

            <div className="mt-6 space-y-5">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#d6d6cf] bg-[#fafaf7] px-4 py-6 text-center text-sm text-[#8b8b83]">
                  Your cart is empty. Add an item to proceed.
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex items-start gap-4">
                    <div className="h-16 w-16 overflow-hidden rounded-xl bg-[#f1f1ec]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#2b2b26]">{item.name}</p>
                          <p className="mt-1 text-xs text-[#8b8b83]">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-[#2b2b26]">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                          <p className="text-xs text-[#8b8b83]">
                            {formatPrice(item.price)} each
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center justify-between text-[#5a5a54]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-start justify-between text-[#5a5a54]">
                <div>
                  <p>Shipping</p>
                  <p className="text-xs text-[#8b8b83]">3-5 business days</p>
                </div>
                <span className="text-[#6b8a5b]">FREE</span>
              </div>
              <div className="h-px w-full bg-[#e3e3dc]" />
              <div className="flex items-center justify-between text-base font-semibold text-[#2b2b26]">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="button"
              className="mt-6 w-full rounded-2xl border border-[#7aa85c] bg-[#f4faef] px-6 py-4 text-sm font-semibold text-[#5f8450] transition hover:bg-[#eaf6e0] lg:hidden"
              onClick={() => setMobileStep("payment")}
              disabled={items.length === 0}
            >
              Continue to payment
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
