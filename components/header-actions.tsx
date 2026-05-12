"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="19" r="1.5" />
      <circle cx="18" cy="19" r="1.5" />
      <path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H7" />
    </svg>
  );
}

export function HeaderActions() {
  const { totalItems } = useCart();

  return (
    <nav className="flex items-center gap-2 sm:gap-3">
      <Link href="/" className="nav-link nav-link-home">
        <HomeIcon />
        <span>الرئيسية</span>
      </Link>

      <Link href="/cart" className="relative nav-link nav-link-cart">
        <CartIcon />
        <span>السلة</span>
        {totalItems > 0 ? (
          <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
            {totalItems}
          </span>
        ) : null}
      </Link>
    </nav>
  );
}
