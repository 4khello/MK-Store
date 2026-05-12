import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDashboardStats } from "@/lib/reports";
import { adminLogoutAction, createProductAction, toggleProductActiveAction } from "./actions";
import { AdminStatusForm } from "@/components/admin-status-form";
import { AdminInternalNotesForm } from "@/components/admin-internal-notes-form";
import { AdminImageUpload } from "@/components/admin-image-upload";

function statusLabel(status: string) {
  switch (status) {
    case "pending":
      return "جديد";
    case "pending_payment_review":
      return "بانتظار مراجعة الدفع";
    case "confirmed":
      return "تم التأكيد";
    case "shipped":
      return "تم الشحن";
    case "delivered":
      return "تم التسليم";
    case "cancelled":
      return "ملغي";
    default:
      return status;
  }
}

function paymentMethodLabel(method: string) {
  switch (method) {
    case "cash_on_delivery":
      return "دفع نقدي عند الاستلام";
    case "instapay_wallet":
      return "InstaPay / محفظة إلكترونية";
    default:
      return method;
  }
}

function statusClass(status: string) {
  switch (status) {
    case "pending":
      return "status-badge status-pending";
    case "pending_payment_review":
      return "status-badge bg-violet-100 text-violet-800";
    case "confirmed":
      return "status-badge status-confirmed";
    case "shipped":
      return "status-badge status-shipped";
    case "delivered":
      return "status-badge status-delivered";
    case "cancelled":
      return "status-badge status-cancelled";
    default:
      return "status-badge bg-slate-100 text-slate-700";
  }
}

type Props = {
  searchParams?: {
    status?: string;
    q?: string;
    dateFrom?: string;
    dateTo?: string;
  };
};

export default async function AdminDashboardPage({ searchParams }: Props) {
  const statusFilter = searchParams?.status?.trim() || "";
  const q = searchParams?.q?.trim() || "";
  const dateFrom = searchParams?.dateFrom?.trim() || "";
  const dateTo = searchParams?.dateTo?.trim() || "";

  const orderWhere = {
    ...(statusFilter ? { status: statusFilter as any } : {}),
    ...(dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: new Date(`${dateFrom}T00:00:00.000Z`) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
    ...(q
      ? {
          OR: [
            { customer: { fullName: { contains: q, mode: "insensitive" } } },
            { customer: { phone: { contains: q, mode: "insensitive" } } },
            { orderNumber: { contains: q, mode: "insensitive" } },
            { id: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [products, orders, stats] = await Promise.all([
    prisma.product.findMany({
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: orderWhere,
      include: {
        customer: true,
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: "desc" }, take: 5 },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    getDashboardStats(dateFrom, dateTo),
  ]);

  return (
    <section className="min-h-screen bg-[#faf7f0] py-8">
      <div className="container-app space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-brand-100 bg-white p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">لوحة إدارة الطلبات</h1>
            <p className="mt-2 text-sm text-slate-500">متابعة المنتجات والطلبات وطرق الدفع من مكان واحد.</p>
          </div>
          <form action={adminLogoutAction}>
            <button type="submit" className="btn-secondary">تسجيل خروج</button>
          </form>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="card p-5"><div className="text-sm text-slate-500">كل الطلبات</div><div className="mt-3 text-3xl font-extrabold">{stats.allOrders}</div></div>
          <div className="card p-5"><div className="text-sm text-slate-500">قيد مراجعة الدفع</div><div className="mt-3 text-3xl font-extrabold">{orders.filter((o) => o.status === "pending_payment_review").length}</div></div>
          <div className="card p-5"><div className="text-sm text-slate-500">الإيراد</div><div className="mt-3 text-3xl font-extrabold">{stats.deliveredRevenue} EGP</div></div>
          <div className="card p-5"><div className="text-sm text-slate-500">متوسط الطلب</div><div className="mt-3 text-3xl font-extrabold">{stats.averageOrderValue.toFixed(2)} EGP</div></div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
          <div className="card p-6">
            <h2 className="text-lg font-bold">إضافة منتج جديد</h2>
            <form action={createProductAction} className="mt-5 grid gap-4">
              <input name="name" placeholder="اسم المنتج" required className="field" />
              <input name="slug" placeholder="slug مثال: bluetooth-headset" required className="field" />
              <input name="shortDescription" placeholder="وصف مختصر" className="field" />
              <textarea name="description" placeholder="الوصف الكامل" rows={4} className="field min-h-[120px]" />
              <div className="grid gap-4 md:grid-cols-2">
                <input name="price" type="number" step="0.01" placeholder="السعر الأساسي" required className="field" />
                <input name="salePrice" type="number" step="0.01" placeholder="سعر الخصم اختياري" className="field" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <input name="stock" type="number" placeholder="المخزون" defaultValue="0" className="field" />
                <input name="sku" placeholder="SKU اختياري" className="field" />
              </div>
              <textarea
                name="imageUrls"
                placeholder={`رابط صورة في كل سطر
https://example.com/1.jpg
https://example.com/2.jpg`}
                rows={4}
                className="field min-h-[120px]"
              />
              <button type="submit" className="btn-primary w-fit">حفظ المنتج</button>
            </form>
          </div>

          <div className="grid gap-6">
            <AdminImageUpload />
            <div className="card p-6">
              <h3 className="text-lg font-bold">ملخص إضافي</h3>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between"><span className="text-slate-500">عدد المنتجات</span><strong>{products.length}</strong></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">طلبات جديدة</span><strong>{stats.pendingOrders}</strong></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">تم التأكيد</span><strong>{stats.confirmedOrders}</strong></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">تم الشحن</span><strong>{stats.shippedOrders}</strong></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">تم التسليم</span><strong>{stats.deliveredOrders}</strong></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">ملغي</span><strong>{stats.cancelledOrders}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">المنتجات</h2>
            <div className="text-sm text-slate-500">{products.length} منتج</div>
          </div>
          <div className="grid gap-4">
            {products.length === 0 ? (
              <p className="text-sm text-slate-500">لا يوجد منتجات بعد.</p>
            ) : products.map((product) => (
              <div key={product.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-[11px] text-slate-400">
                    {product.images[0]?.imageUrl ? <img src={product.images[0].imageUrl} alt={product.name} className="h-full w-full object-cover" /> : "بدون صورة"}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="font-bold">{product.name}</div>
                      <span className={product.isActive ? "status-badge status-delivered" : "status-badge status-cancelled"}>{product.isActive ? "نشط" : "متوقف"}</span>
                    </div>
                    <div className="mt-1 text-sm text-slate-500">Slug: {product.slug}</div>
                    <div className="mt-2 flex flex-wrap gap-4 text-sm"><span>السعر: {product.price.toString()} EGP</span><span>الخصم: {product.salePrice?.toString() ?? "-"}</span><span>المخزون: {product.stock}</span></div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/admin/products/${product.id}`} className="btn-secondary px-4 py-2">تعديل</Link>
                    <form action={toggleProductActiveAction}><input type="hidden" name="id" value={product.id} /><button type="submit" className="btn-primary px-4 py-2">{product.isActive ? "إيقاف" : "تفعيل"}</button></form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-5">
            <h2 className="text-lg font-bold">الطلبات</h2>
            <form method="get" className="mt-4 grid gap-3 lg:grid-cols-[1fr,240px,180px,180px,auto,auto]">
              <input name="q" defaultValue={q} placeholder="ابحث بالاسم أو الموبايل أو رقم الطلب" className="field" />
              <select name="status" defaultValue={statusFilter} className="field">
                <option value="">كل الحالات</option>
                <option value="pending">جديد</option>
                <option value="pending_payment_review">بانتظار مراجعة الدفع</option>
                <option value="confirmed">تم التأكيد</option>
                <option value="shipped">تم الشحن</option>
                <option value="delivered">تم التسليم</option>
                <option value="cancelled">ملغي</option>
              </select>
              <input name="dateFrom" type="date" defaultValue={dateFrom} className="field" />
              <input name="dateTo" type="date" defaultValue={dateTo} className="field" />
              <button type="submit" className="btn-primary">فلترة</button>
              <Link href="/admin" className="btn-secondary">إزالة الفلاتر</Link>
            </form>
          </div>

          <div className="grid gap-5">
            {orders.length === 0 ? (
              <p className="text-sm text-slate-500">لا يوجد طلبات مطابقة.</p>
            ) : orders.map((order) => (
              <article key={order.id} className="rounded-3xl border border-slate-200 bg-slate-50/60 p-5">
                <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="text-lg font-extrabold">{order.orderNumber}</div>
                      <span className={statusClass(order.status)}>{statusLabel(order.status)}</span>
                    </div>
                    <div className="mt-2 text-sm text-slate-500">{new Date(order.createdAt).toLocaleString("ar-EG")}</div>
                  </div>
                  <div className="text-left">
                    <div className="text-sm text-slate-500">الإجمالي</div>
                    <div className="text-2xl font-extrabold">{order.totalAmount.toString()} EGP</div>
                  </div>
                </div>

                <div className="mt-5 grid gap-5 xl:grid-cols-2">
                  <div className="space-y-5">
                    <div className="rounded-2xl bg-white p-4">
                      <div className="mb-3 text-sm font-semibold text-slate-900">بيانات العميل</div>
                      <div className="space-y-2 text-sm text-slate-600">
                        <div>العميل: {order.customer.fullName}</div>
                        <div>الموبايل: {order.customer.phone}</div>
                        <div>العنوان: {order.customer.address}</div>
                        <div>المعرف الداخلي: {order.id.slice(-6)}</div>
                        {order.restockedAt ? <div className="text-red-600">تم إرجاع المخزون عند الإلغاء</div> : null}
                        {order.notes ? <div>ملاحظات العميل: {order.notes}</div> : null}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white p-4 shadow-soft">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-slate-900">بيانات الدفع</div>
                        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">{paymentMethodLabel(order.paymentMethod)}</span>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                          <div className="text-xs font-semibold text-slate-500">طريقة الدفع</div>
                          <div className="mt-2 font-bold text-slate-900">{paymentMethodLabel(order.paymentMethod)}</div>
                        </div>

                        <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                          <div className="text-xs font-semibold text-slate-500">الرقم المحول منه</div>
                          <div className="mt-2 font-bold text-slate-900" dir="ltr">{order.paymentSenderNumber || "-"}</div>
                        </div>

                        <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                          <div className="text-xs font-semibold text-slate-500">الرقم المرجعي</div>
                          <div className="mt-2 font-bold text-slate-900" dir="ltr">{order.paymentReference || "-"}</div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white p-4">
                      <div className="mb-3 text-sm font-semibold text-slate-900">تفاصيل المنتجات</div>
                      <div className="space-y-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="rounded-2xl border border-slate-100 p-3 text-sm">
                            <div className="font-semibold">{item.product.name}</div>
                            <div className="mt-1 text-slate-500">الكمية: {item.quantity}</div>
                            <div className="text-slate-500">سعر الوحدة: {item.unitPrice.toString()} EGP</div>
                            <div className="font-semibold">الإجمالي: {item.lineTotal.toString()} EGP</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="rounded-2xl bg-white p-4">
                      <div className="mb-3 text-sm font-semibold text-slate-900">آخر تحديثات الحالة</div>
                      <div className="space-y-2 text-sm text-slate-600">
                        {order.statusHistory.length === 0 ? <div>لا يوجد سجل حالات بعد.</div> : order.statusHistory.map((entry) => (
                          <div key={entry.id}>{statusLabel(entry.status)} - {entry.note || "بدون ملاحظة"}</div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white p-4">
                      <div className="mb-3 text-sm font-semibold text-slate-900">ملاحظات داخلية</div>
                      <AdminInternalNotesForm orderId={order.id} defaultValue={order.internalNotes ?? ""} />
                    </div>

                    <div className="rounded-2xl bg-white p-4">
                      <div className="mb-3 text-sm font-semibold text-slate-900">تحديث حالة الطلب</div>
                      <AdminStatusForm orderId={order.id} currentStatus={order.status} />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
