"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";

type Props = {
  productId: string;
  slug: string;
  name: string;
  price: number;
};

export function AddToCartButton({ productId, slug, name, price }: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <button
      onClick={() => {
        addItem({ productId, slug, name, price }, 1);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className="btn-primary w-full sm:w-auto"
    >
      {added ? "تمت الإضافة بنجاح" : "أضف إلى السلة"}
    </button>
  );
}
