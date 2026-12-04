"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Button } from "@/components/ui/Button";

export function CheckoutClient() {
  const params = useSearchParams();
  const raw = params.get("method");
  const method = raw === "card" ? raw : "stripe";
  const status = params.get("status");

  if (status === "success") {
    return (
      <div className="rounded-[1.75rem] bg-white p-8 text-center shadow-lift ring-1 ring-mint-200 sm:p-10">
        <CheckCircle2 className="mx-auto h-12 w-12 text-teal-600" />
        <h2 className="mt-4 font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">
          Payment received
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-600">
          Thanks — your Stripe payment went through on their official page. We’ll confirm your Toy
          Bloom order by email shortly.
        </p>
        <Button href="/shop" className="mt-6" size="lg">
          Continue shopping
        </Button>
      </div>
    );
  }

  if (status === "cancel") {
    return (
      <div className="rounded-[1.75rem] bg-white p-8 text-center shadow-card ring-1 ring-coral-100 sm:p-10">
        <h2 className="font-display text-2xl font-extrabold text-ink-900">Checkout cancelled</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-600">
          No payment was taken. Your bag is still ready — you can try again below.
        </p>
        <Button href="/checkout" className="mt-6" size="lg">
          Try again
        </Button>
      </div>
    );
  }

  return <CheckoutForm method={method} />;
}
