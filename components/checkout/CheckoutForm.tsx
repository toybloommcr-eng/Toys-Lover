"use client";

import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { cartSubtotal, resolveCartLines } from "@/lib/cart-lines";
import { formatPrice, isPriceOnRequest, toTitleCase } from "@/lib/utils";
import { CONTACT } from "@/lib/constants";
import { startToyBloomPay, totalsMatch } from "@/lib/payments";
import {
  NI_SHIPPING_GBP,
  UK_SHIPPING_GBP,
  isNorthernIreland,
  outsideUkMessage,
  shippingGbp,
} from "@/lib/shipping";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

/**
 * Typed delivery details for this page load.
 * Postage updates must not write these back onto the inputs — a controlled
 * `value=""` (or a remount with defaultValue="") was clearing phone, street
 * and postcode after the customer had already typed them.
 */
const deliveryDraft: Record<string, string> = {};

function rememberDraft(target: EventTarget | null) {
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
  if (!target.name) return;
  deliveryDraft[target.name] = target.value;
}

const TextField = memo(function TextField({
  label,
  name,
  type,
  autoComplete,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  placeholder?: string;
}) {
  const [initial] = useState(() => deliveryDraft[name] || "");
  return (
    <Input
      label={label}
      name={name}
      type={type}
      autoComplete={autoComplete}
      required={required}
      placeholder={placeholder}
      defaultValue={initial || undefined}
    />
  );
});

const PostcodeField = memo(function PostcodeField({ required }: { required: boolean }) {
  const [initial] = useState(() => deliveryDraft.postcode || "");
  return (
    <Input
      label="Postcode"
      name="postcode"
      required={required}
      autoComplete="postal-code"
      placeholder={isNorthernIreland("United Kingdom", initial) ? "e.g. BT1 1AA" : "e.g. M1 1AE"}
      defaultValue={initial || undefined}
      onChange={(event) => {
        const next = event.target.value;
        event.currentTarget.placeholder = isNorthernIreland("United Kingdom", next) ? "e.g. BT1 1AA" : "e.g. M1 1AE";
      }}
    />
  );
});

const NoteField = memo(function NoteField() {
  const [initial] = useState(() => deliveryDraft.note || "");
  return (
    <Textarea
      label="Gift note (optional)"
      name="note"
      placeholder="Happy birthday…"
      maxLength={500}
      hint="Optional. Up to 500 characters. We add this to the order for packing."
      defaultValue={initial || undefined}
    />
  );
});

const methodLabel: Record<string, string> = {
  stripe: "Stripe",
  card: "Credit / debit card",
};

export function CheckoutForm({ method = "stripe" }: { method?: string }) {
  const { items, ready } = useCart();
  const lines = useMemo(() => resolveCartLines(items), [items]);
  const subtotal = useMemo(() => cartSubtotal(lines), [lines]);
  const [delivery, setDelivery] = useState("standard");
  const [country, setCountry] = useState("United Kingdom");
  const [postcode, setPostcode] = useState(() => deliveryDraft.postcode || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const shipping = shippingGbp({ delivery, country, postcode });
  const total = subtotal + shipping;

  const onDeliveryChange = useCallback((next: string) => {
    setDelivery(next === "pickup" ? "pickup" : "standard");
    setCountry("United Kingdom");
  }, []);

  function onFormInput(event: React.FormEvent<HTMLFormElement>) {
    rememberDraft(event.target);
    if (event.target instanceof HTMLInputElement && event.target.name === "postcode") {
      setPostcode(event.target.value);
    }
  }

  // If the field tree is mounted again, put the draft back only where the
  // customer has not already typed something.
  useLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[name], textarea[name]").forEach((node) => {
      const saved = deliveryDraft[node.name];
      if (saved && node.value === "") node.value = saved;
    });
    const savedPostcode = deliveryDraft.postcode;
    if (savedPostcode) setPostcode((current) => current || savedPostcode);
  }, [ready, lines.length]);

  const payName = methodLabel[method] ?? "Stripe";

  if (!ready) {
    return <div className="h-64 animate-pulse rounded-3xl bg-cream-100" />;
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-ink-200 bg-white p-10 text-center">
        <p className="heading-glow font-display text-xl font-extrabold">
          {toTitleCase("Add something to the bag first.")}
        </p>
        <Button href="/shop" className="mt-5">
          Shop Now
        </Button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      className="grid gap-8 lg:grid-cols-[1fr_20rem]"
      onInput={onFormInput}
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);
        const form = new FormData(event.currentTarget);
        try {
          const name = String(form.get("name") || "").trim();
          const email = String(form.get("email") || "").trim().toLowerCase();
          const phone = String(form.get("phone") || "").trim();
          const street = String(form.get("street") || "").trim();
          const city = String(form.get("city") || "").trim();
          const postcode = String(form.get("postcode") || "").trim().toUpperCase();
          const country = String(form.get("country") || "").trim();
          const delivery = String(form.get("delivery") || "standard").trim();
          const chargedShipping = shippingGbp({ delivery, country, postcode });
          const chargedTotal = subtotal + chargedShipping;
          if (name.length < 2) throw new Error("Please enter your full name.");
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Please enter a valid email address.");
          if (phone.replace(/\D/g, "").length < 7) throw new Error("Please enter a valid phone number.");
          if (street.length < 3) throw new Error("Please enter the shipping street address.");
          if (city.length < 2) throw new Error("Please enter the shipping city / town.");
          if (delivery !== "pickup") {
            const blocked = outsideUkMessage({ delivery, country, postcode });
            if (blocked) throw new Error(blocked);
            if (postcode.length < 5) throw new Error("Please enter a valid UK postcode.");
          }
          if (country.length < 2 || outsideUkMessage({ delivery: "standard", country, postcode })) {
            throw new Error(outsideUkMessage({ delivery: "standard", country, postcode }) || "Please enter a UK address. We only post within the UK.");
          }
          if (chargedTotal < 1) throw new Error("Add a priced item before paying.");
          const giftNote = String(form.get("note") || "").trim().slice(0, 500);

          const pay = await startToyBloomPay({
            kind: "checkout",
            email,
            items: lines.map(({ product, quantity }) => ({ slug: product.slug, quantity })),
            delivery,
            country,
            postcode,
            ...(giftNote ? { giftNote } : {}),
          });
          if (!totalsMatch(chargedTotal, pay.amountTotal)) {
            throw new Error(
              `The payable total is ${formatPrice(pay.amountTotal / 100)}, which is different from the amount on this page. Please refresh and try again.`,
            );
          }
          window.location.assign(pay.url);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Payment could not be started.");
          setBusy(false);
        }
      }}
    >
      <div className="space-y-6 rounded-3xl bg-white p-6 shadow-soft">
        <h2 className="heading-glow font-display text-xl font-extrabold">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" name="name" required autoComplete="name" />
          <TextField label="Email" name="email" type="email" required autoComplete="email" />
          <TextField label="Phone" name="phone" type="tel" required autoComplete="tel" placeholder={CONTACT.phone} />
        </div>

        <h2 className="heading-glow font-display text-xl font-extrabold">Shipping address</h2>
        <p className="text-sm text-ink-500">Where should we send this order? Required before payment.</p>
        <TextField label="Street address" name="street" required autoComplete="street-address" placeholder="House number and street" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="City / town" name="city" required autoComplete="address-level2" />
          <TextField label="County / region" name="region" autoComplete="address-level1" placeholder="Optional" />
          <PostcodeField required={delivery !== "pickup"} />
          <Select
            label="Country"
            name="country"
            required
            autoComplete="country-name"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          >
            <option value="United Kingdom">United Kingdom</option>
          </Select>
        </div>
        <p className="text-sm text-ink-500">We only post within the UK, including Northern Ireland. We do not ship to the Republic of Ireland or anywhere else.</p>
        <Select
          label="Delivery"
          name="delivery"
          value={delivery === "pickup" ? "pickup" : "standard"}
          onChange={(event) => onDeliveryChange(event.target.value)}
        >
          <option value="standard">{isNorthernIreland(country, postcode) ? `Northern Ireland · ${formatPrice(NI_SHIPPING_GBP)}` : `UK standard · ${formatPrice(UK_SHIPPING_GBP)}`}</option>
          <option value="pickup">Pickup in {CONTACT.city} · Free</option>
        </Select>

        <NoteField />

        <h2 className="heading-glow font-display text-xl font-extrabold">
          Payment · {toTitleCase(payName)}
        </h2>
        <div className="flex items-start gap-2 rounded-2xl bg-mint-50 p-4 text-sm text-mint-800">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            After your shipping address is filled in, you finish on {payName}’s official checkout so we never see full card data. The amount is fixed and cannot be changed on Stripe.
          </p>
        </div>
      </div>
      <aside className="h-fit rounded-3xl bg-white p-6 shadow-card">
        <h2 className="heading-glow font-display text-lg font-extrabold">
          Pay With {toTitleCase(payName)}
        </h2>
        <ul className="mt-4 space-y-2 text-sm">
          {lines.map(({ product, quantity }) => (
            <li key={product.slug} className="flex justify-between gap-3">
              <span>
                {toTitleCase(product.name)} × {quantity}
                {product.sku ? <span className="block text-[11px] font-semibold text-ink-400">Item code: {product.sku}</span> : null}
              </span>
              <span>{isPriceOnRequest(product) ? "Price on request" : formatPrice(product.price * quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between text-sm">
          <span>Shipping</span>
          <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
        </p>
        <p className="mt-3 flex justify-between font-display text-lg font-extrabold">
          <span>Total</span>
          <span>{formatPrice(subtotal + shipping)}</span>
        </p>
        {error ? (
          <p className="mt-4 rounded-xl bg-coral-500/90 px-3 py-2 text-sm font-semibold text-white">{error}</p>
        ) : null}
        <Button type="submit" size="lg" variant="buy" className="mt-6 w-full" disabled={busy}>
          {busy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Opening {payName}…
            </>
          ) : (
            `Pay ${formatPrice(total)} with ${payName}`
          )}
        </Button>
        <Button href="/cart" variant="outline" className="mt-3 w-full">
          Back to bag
        </Button>
      </aside>
    </form>
  );
}
