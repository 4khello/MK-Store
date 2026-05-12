import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { STORE_NAME } from "@/lib/store";

export default async function HomePage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,#fff7e2,transparent_30%),linear-gradient(180deg,#fbf8f1_0%,#faf7f0_100%)]">
        <div className="container-app py-16 sm:py-20">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-5 inline-flex rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-600">
              {STORE_NAME}
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-ink-900 sm:text-5xl lg:text-6xl">
              <span className="block">تسوّق بسهولة من</span>
              <span className="mt-4 block text-brand-600 sm:mt-5">{STORE_NAME}</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              اكتشف منتجات مختارة بعناية، واستمتع بتجربة شراء سريعة وآمنة مع توصيل إلى جميع المحافظات.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="#products" className="btn-primary min-w-[160px]">تصفح المنتجات</Link>
              <Link href="/cart" className="btn-secondary min-w-[160px]">اذهب إلى السلة</Link>
            </div>

            <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="card p-5 text-center">
                <div className="text-2xl font-extrabold text-ink-900">{products.length}</div>
                <div className="mt-1 text-sm text-slate-500">منتجات متاحة</div>
              </div>
              <div className="card p-5 text-center">
                <div className="text-2xl font-extrabold text-ink-900">24/7</div>
                <div className="mt-1 text-sm text-slate-500">استقبال الطلبات</div>
              </div>
              <div className="card p-5 text-center">
                <div className="text-lg font-extrabold text-ink-900">جميع المحافظات</div>
                <div className="mt-1 text-sm text-slate-500">توصيل إلى جميع المحافظات</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="products" className="py-14 sm:py-16">
        <div className="container-app">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink-900 sm:text-3xl">المنتجات</h2>
              <p className="mt-2 text-sm text-slate-500">اختَر المنتج المناسب وابدأ الطلب مباشرة.</p>
            </div>
            <div className="text-sm text-slate-400">{products.length} منتج متاح</div>
          </div>

          {products.length === 0 ? (
            <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="text-lg font-semibold">لا توجد منتجات متاحة حاليًا</div>
              <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
                أضف منتجات من لوحة الإدارة وستظهر هنا تلقائيًا.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => {
                const image = product.images[0]?.imageUrl;
                const finalPrice = Number(product.salePrice ?? product.price);
                const originalPrice = Number(product.price);
                const hasSale = product.salePrice && Number(product.salePrice) < originalPrice;

                return (
                  <article
                    key={product.id}
                    className="group overflow-hidden rounded-[2rem] border border-brand-100 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-luxe"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#f6f1e4]">
                      {image ? (
                        <img src={image} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">لا توجد صورة</div>
                      )}
                    </div>

                    <div className="flex min-h-[215px] flex-col p-6">
                      <h3 className="line-clamp-2 text-xl font-bold text-ink-900">{product.name}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-7 text-slate-500">
                        {product.shortDescription ?? "منتج بجودة مناسبة وسعر واضح."}
                      </p>

                      <div className="mt-5 flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-ink-900">{finalPrice} EGP</span>
                        {hasSale ? <span className="text-sm text-slate-400 line-through">{originalPrice} EGP</span> : null}
                      </div>

                      <div className="mt-2 text-xs text-slate-500">
                        {product.stock > 0 ? `متوفر (${product.stock})` : "غير متوفر"}
                      </div>

                      <div className="mt-auto pt-6">
                        <Link href={`/products/${product.slug}`} className="btn-primary w-full">
                          عرض المنتج
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
