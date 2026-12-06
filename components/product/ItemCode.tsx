import { cn } from "@/lib/utils";

/** Small "Item code: TB-0001" line so customers and staff can name the exact item. */
export function ItemCode({ sku, className }: { sku?: string; className?: string }) {
  if (!sku) return null;
  return (
    <p className={cn("text-[11px] font-semibold tracking-wide text-ink-400", className)}>
      Item code: <span className="font-mono text-ink-600">{sku}</span>
    </p>
  );
}
