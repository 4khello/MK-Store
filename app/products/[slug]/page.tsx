import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { STORE_NAME } from "@/lib/store";

type Props = {
  params: { slug: string };
};

export default async function ProductDetailsPage({ params }: Props) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } }
    }
  });

  if (!product || !product.isActive) return notFound();

  const finalPrice = Number(product.salePrice ?? product.price);
  const originalPrice = Number(product.price);
  const hasSale = product.salePrice && Number(product.salePrice) < originalPrice;
  const mainImage = product.images[0]?.imageUrl;

  return (
    <section className="py-10 sm:py-14">
      <div className="container-app">
        <div className="mb-8 text-sm text-slate-500">
          الرئيسية / {STORE_NAME} / <span className="text-slate-900">{product.name}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-[2rem] border border-brand-100 bg-white shadow-soft">
              <div className="aspect-square bg-[#f6f1e4]">
                {mainImage ? (
                  <img src={mainImage} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">لا توجد صورة</div>
                )}
              </div>
            </div>

            {product.images.length > 1 ? (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((image) => (
                  <div key={image.id} className="aspect-square overflow-hidden rounded-2xl border border-brand-100 bg-white">
                    <img src={image.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-col rounded-[2rem] border border-brand-100 bg-white p-6 shadow-soft sm:p-8">
            <div className="mb-3 inline-flex w-fit rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              منتج من {STORE_NAME}
            </div>
            <h1 className="text-3xl font-extrabold text-ink-900 sm:text-4xl">{product.name}</h1>
            {product.sku ? <p className="mt-3 text-sm text-slate-400">SKU: {product.sku}</p> : null}

            <div className="mt-6 flex items-end gap-3">
              <span className="text-3xl font-extrabold text-ink-900">{finalPrice} EGP</span>
              {hasSale ? <span className="text-base text-slate-400 line-through">{originalPrice} EGP</span> : null}
            </div>

            <div className="mt-4">
              {product.stock > 0 ? (
                <span className="status-badge status-delivered">متوفر في المخزون ({product.stock})</span>
              ) : (
                <span className="status-badge status-cancelled">غير متوفر حاليًا</span>
              )}
            </div>

            <div className="mt-8 border-t border-brand-100 pt-8">
              <h2 className="text-sm font-semibold text-ink-900">الوصف</h2>
              <p className="mt-3 text-sm leading-8 text-slate-600">
                {product.description ?? "لا يوجد وصف متاح لهذا المنتج حاليًا."}
              </p>
            </div>

            <div className="mt-8 border-t border-brand-100 pt-8">
              <h3 className="text-sm font-semibold text-ink-900">لماذا تختار هذا المنتج؟</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li>تصميم مرتب وتجربة شراء واضحة.</li>
                <li>طلب سريع ومباشر بدون تعقيد.</li>
                <li>مهيأ للعرض والبيع داخل {STORE_NAME}.</li>
              </ul>
            </div>

            <div className="mt-10">
              <AddToCartButton
                productId={product.id}
                slug={product.slug}
                name={product.name}
                price={finalPrice}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
