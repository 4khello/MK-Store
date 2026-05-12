"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartPageClient() {
  const { items, totalAmount, removeItem, updateQuantity, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <section className="py-12 sm:py-16">
        <div className="container-app">
          <h1 className="mb-8 text-2xl font-bold text-slate-900">سلة M&K Store</h1>
          <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="text-lg font-semibold">السلة فارغة</div>
            <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
              لم تضف أي منتجات حتى الآن. ارجع إلى M&K Store وابدأ التسوق.
            </p>
            <Link href="/" className="btn-primary mt-6">تصفح المنتجات</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="container-app">
        <h1 className="mb-8 text-2xl font-bold text-slate-900">سلة التسوق</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div key={item.productId} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-slate-100 text-xs text-slate-400">
                  صورة المنتج
                </div>
                <div className="flex-1">
                  <div className="text-base font-bold text-slate-900">{item.name}</div>
                  <div className="mt-1 text-sm text-slate-500">{item.price} EGP</div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
                      <button
                        onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                        className="h-10 w-10 text-lg text-slate-600"
                      >
                        -
                      </button>
                      <div className="w-12 text-center text-sm font-semibold">{item.quantity}</div>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="h-10 w-10 text-lg text-slate-600"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="btn-secondary px-4 py-2"
                    >
                      حذف
                    </button>
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-sm text-slate-500">الإجمالي</div>
                  <div className="text-lg font-extrabold text-slate-900">{item.price * item.quantity} EGP</div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-1">
            <div className="card sticky top-24 p-6">
              <h2 className="text-lg font-bold">ملخص السلة</h2>
              <div className="mt-5 space-y-3 border-b border-slate-200 pb-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">عدد المنتجات</span>
                  <span className="font-semibold">{totalItems}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">الشحن</span>
                  <span className="font-semibold">سيحدد لاحقًا</span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-base font-bold">الإجمالي</span>
                <span className="text-2xl font-extrabold">{totalAmount} EGP</span>
              </div>
              <Link href="/checkout" className="btn-primary mt-6 w-full">إتمام الطلب</Link>
              <Link href="/" className="mt-3 block text-center text-sm text-slate-500 hover:text-slate-900">
                متابعة التسوق
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
