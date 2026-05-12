"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeaderActions } from "@/components/header-actions";

const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "M&K Store";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/95 backdrop-blur">
        <div className="container-app flex h-20 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-soft">
              <img src="/mk-logo-fixed.png" alt={storeName} className="h-12 w-12 object-contain" />
            </div>
            <div className="hidden sm:block">
              <div className="text-xl font-extrabold tracking-tight text-brand-600">{storeName}</div>
            </div>
          </Link>
          <HeaderActions />
        </div>
      </header>

      {children}

      <footer className="mt-16 border-t border-brand-100 bg-white">
        <div className="container-app grid gap-8 py-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-soft">
                <img src="/mk-logo-fixed.png" alt={storeName} className="h-10 w-10 object-contain" />
              </div>
              <div className="text-lg font-bold text-brand-600">{storeName}</div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-7 text-slate-500">
              اكتشف تشكيلتنا المختارة واطلب منتجاتك بسهولة داخل تجربة تسوق أنيقة.
            </p>
          </div>

          <div>
            <div className="text-sm font-semibold text-ink-900">روابط سريعة</div>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">
              <Link href="/" className="hover:text-ink-900">الرئيسية</Link>
              <Link href="/cart" className="hover:text-ink-900">السلة</Link>
              <Link href="/checkout" className="hover:text-ink-900">إتمام الطلب</Link>
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-ink-900">تواصل معنا</div>
            <div className="mt-4 space-y-3 text-sm text-slate-500">
              <p>mk.6tore@gmail.com</p>
              <p dir="ltr">+201270676562</p>
              <p>خدمة عملاء للرد على الاستفسارات ومتابعة الطلبات.</p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
