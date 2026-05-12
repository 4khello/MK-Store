"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";

const INSTAPAY_NUMBER = "01229999709";
const INSTAPAY_NAME = "OMAR M M K";

function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <path d="M16 12h5" />
      <circle cx="16" cy="12" r="1" />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M7 9h.01M17 15h.01" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="9" y="9" width="10" height="10" rx="2" />
      <rect x="5" y="5" width="10" height="10" rx="2" />
    </svg>
  );
}

export function CheckoutForm() {
  const router = useRouter();
  const { items, totalAmount, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash_on_delivery" | "instapay_wallet">("cash_on_delivery");
  const [copied, setCopied] = useState(false);

  const orderItems = useMemo(
    () => items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    [items]
  );

  async function onSubmit(formData: FormData) {
    if (items.length === 0) {
      setError("السلة فارغة.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      formData.set("paymentMethod", paymentMethod);
      formData.set("items", JSON.stringify(orderItems));

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "حدث خطأ أثناء إنشاء الطلب");
      }

      clearCart();
      router.push(`/success?orderNumber=${encodeURIComponent(data.order.orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  }

  async function copyInstapayNumber() {
    try {
      await navigator.clipboard.writeText(INSTAPAY_NUMBER);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-app py-16">
        <div className="card p-8 text-center">
          <p className="text-sm text-slate-500">السلة فارغة. أضف منتجات أولًا قبل إتمام الطلب في M&amp;K Store.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="container-app">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">إتمام الطلب</h1>
          <p className="mt-2 text-sm text-slate-500">اختر طريقة الدفع المناسبة وأدخل بياناتك بشكل صحيح ليتم تأكيد الطلب بسرعة.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <form action={onSubmit} className="space-y-6 lg:col-span-2">
            <div className="card p-6 sm:p-7">
              <h2 className="mb-5 text-lg font-bold">بيانات العميل</h2>
              <div className="grid gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">الاسم</label>
                  <input name="customerName" required className="field" placeholder="اكتب الاسم الكامل" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">الموبايل</label>
                  <input name="phone" required className="field" placeholder="مثال: 01xxxxxxxxx" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">العنوان</label>
                  <textarea name="address" required rows={4} className="textarea-field" placeholder="اكتب العنوان بالتفصيل" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">ملاحظات</label>
                  <textarea name="notes" rows={3} className="field min-h-[100px] resize-y" placeholder="أي ملاحظات إضافية على الطلب" />
                </div>
              </div>
            </div>

            <div className="card p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">طريقة الدفع</h2>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">اختر وسيلة الدفع</span>
              </div>

              <div className="grid gap-4">
                <label className={`group cursor-pointer rounded-3xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-soft ${paymentMethod === "cash_on_delivery" ? "border-brand-500 bg-brand-50" : "border-brand-100 bg-white"}`}>
                  <input type="radio" name="paymentMethodChoice" className="hidden" checked={paymentMethod === "cash_on_delivery"} onChange={() => setPaymentMethod("cash_on_delivery")} />
                  <div className="flex items-start gap-3">
                    <div className={`rounded-2xl p-3 ${paymentMethod === "cash_on_delivery" ? "bg-white text-brand-600" : "bg-brand-50 text-slate-600"}`}>
                      <CashIcon />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-slate-900">الدفع نقدًا عند الاستلام</div>
                      <div className="mt-1 text-sm leading-7 text-slate-500">اطلب الآن وادفع عند استلام الطلب مباشرة.</div>
                    </div>
                  </div>
                </label>

                <label className={`group cursor-pointer rounded-3xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-soft ${paymentMethod === "instapay_wallet" ? "border-brand-500 bg-brand-50" : "border-brand-100 bg-white"}`}>
                  <input type="radio" name="paymentMethodChoice" className="hidden" checked={paymentMethod === "instapay_wallet"} onChange={() => setPaymentMethod("instapay_wallet")} />
                  <div className="flex items-start gap-3">
                    <div className={`rounded-2xl p-3 ${paymentMethod === "instapay_wallet" ? "bg-white text-brand-600" : "bg-brand-50 text-slate-600"}`}>
                      <WalletIcon />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-slate-900">الدفع عبر InstaPay / محفظة إلكترونية</div>
                      <div className="mt-1 text-sm leading-7 text-slate-500">حوّل المبلغ، ثم أدخل بيانات التحويل ليتم مراجعة الدفع قبل التأكيد.</div>
                    </div>
                  </div>
                </label>
              </div>

              {paymentMethod === "instapay_wallet" ? (
                <div className="mt-5 space-y-4 rounded-[2rem] border border-brand-200 bg-gradient-to-b from-brand-50/80 to-white p-5">
                  <div className="rounded-3xl border border-brand-100 bg-white p-4 shadow-soft">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="text-sm text-slate-500">التحويل على الرقم</div>
                        <div className="mt-2 text-2xl font-extrabold text-ink-900" dir="ltr">{INSTAPAY_NUMBER}</div>
                        <div className="mt-2 text-sm font-medium text-brand-700">الرقم باسم {INSTAPAY_NAME}</div>
                      </div>

                      <button type="button" onClick={copyInstapayNumber} className="btn-secondary min-w-[150px]">
                        <CopyIcon />
                        {copied ? "تم النسخ" : "نسخ الرقم"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">الرقم الذي تم التحويل منه</label>
                    <input name="paymentSenderNumber" className="field" placeholder="اكتب رقم InstaPay أو رقم المحفظة" />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">الرقم المرجعي للتحويل</label>
                    <input name="paymentReference" className="field" placeholder="اكتب الرقم المرجعي للتحويل" />
                    <p className="mt-2 text-xs text-slate-500">الرقم المرجعي يساعدنا على مراجعة التحويل بسرعة وتأكيد الطلب.</p>
                  </div>
                </div>
              ) : null}
            </div>

            {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

            <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto">
              {loading ? "جاري إرسال الطلب..." : "تأكيد الطلب"}
            </button>
          </form>

          <aside className="lg:col-span-1">
            <div className="card sticky top-24 p-6">
              <h3 className="text-xl font-bold">ملخص الطلب</h3>
              <div className="mt-5 space-y-4">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="min-w-0">
                      <div className="font-semibold">{item.name}</div>
                      <div className="mt-1 text-sm text-slate-500">{item.price} × {item.quantity}</div>
                    </div>
                    <div className="font-bold">{item.price * item.quantity} EGP</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-3xl bg-brand-50 p-4 text-sm text-slate-600">
                {paymentMethod === "cash_on_delivery" ? "سيتم الدفع عند الاستلام بعد تأكيد الطلب." : "بعد إرسال الرقم المرجعي والتحويل، ستتم مراجعة الدفع ثم تأكيد الطلب."}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="font-bold">الإجمالي الكلي</span>
                <span className="text-3xl font-extrabold">{totalAmount} EGP</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
