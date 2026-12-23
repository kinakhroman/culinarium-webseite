"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useCart } from "@/components/features/cart/cart-provider";

interface Props {
  menuItemId: string;
  name: string;
  price: number;
  imageUrl?: string;
}

/** Legt ein Gericht in den Warenkorb und zeigt danach den Weg dorthin. */
export function AddToCartButton({ menuItemId, name, price, imageUrl }: Props) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);
  const quantity = items.find((i) => i.menuItemId === menuItemId)?.quantity ?? 0;

  function handleAdd() {
    addItem({ menuItemId, name, price, imageUrl });
    setAdded(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <button type="button" onClick={handleAdd} className="c-btn">
        {added ? "Noch eine Portion" : "In den Warenkorb"}
      </button>
      {quantity > 0 && (
        <Link href="/warenkorb" className="inline-flex items-center gap-2 text-base text-neutral-900 py-2">
          <Check className="h-4 w-4 text-primary" aria-hidden />
          <span className="c-link" aria-live="polite">
            {quantity} im Warenkorb, zur Bestellung
          </span>
          <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
