import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateProductAction } from "@/app/admin/actions";

type Props = {
  params: {
    id: string;
  };
};

export default async function AdminProductEditPage({ params }: Props) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { images: { orderBy: { sortOrder: "asc" } } }
  });

  if (!product) return notFound();

  const imageUrls = product.images.map((image) => image.imageUrl).join("\n");

  return (
    <section className="min-h-screen bg-slate-50 py-8 sm:py-10">
      <div className="container-app max-w-5xl">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">تعديل المنتج</h1>
            <p className="mt-2 text-sm text-slate-500">من هنا تقدر تعدل كل بيانات المنتج وصوره.</p>
          </div>
          <Link href="/admin" className="btn-secondary w-fit">العودة إلى الإدارة</Link>
        </div>

        <form action={updateProductAction} method="post" className="grid gap-6">
          <div className="card p-6">
            <input type="hidden" name="id" value={product.id} />
            <h2 className="mb-5 text-lg font-bold">المعلومات الأساسية</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">اسم المنتج</label>
                <input name="name" defaultValue={product.name} required className="field" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Slug</label>
                <input name="slug" defaultValue={product.slug} required className="field" />
              </div>
            </div>

            <div className="mt-4 grid gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">وصف مختصر</label>
                <input name="shortDescription" defaultValue={product.shortDescription ?? ""} className="field" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">الوصف الكامل</label>
                <textarea name="description" rows={5} defaultValue={product.description ?? ""} className="field min-h-[160px]" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-5 text-lg font-bold">الأسعار والمخزون</h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">السعر الأساسي</label>
                <input name="price" type="number" step="0.01" defaultValue={product.price.toString()} required className="field" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">سعر الخصم</label>
                <input name="salePrice" type="number" step="0.01" defaultValue={product.salePrice?.toString() ?? ""} className="field" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">المخزون</label>
                <input name="stock" type="number" defaultValue={product.stock} className="field" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">SKU</label>
                <input name="sku" defaultValue={product.sku ?? ""} className="field" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-5 text-lg font-bold">الصور</h2>
            <label className="mb-2 block text-sm font-medium text-slate-700">روابط الصور</label>
            <textarea
              name="imageUrls"
              rows={6}
              defaultValue={imageUrls}
              placeholder="ضع رابط صورة في كل سطر"
              className="field min-h-[180px]"
            />

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {product.images.length === 0 ? (
                <p className="text-sm text-slate-500">لا توجد صور لهذا المنتج حتى الآن.</p>
              ) : (
                product.images.map((image) => (
                  <div key={image.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <div className="aspect-square">
                      <img src={image.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="truncate border-t border-slate-200 px-3 py-2 text-xs text-slate-500">
                      {image.imageUrl}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card p-6">
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <input name="isActive" type="checkbox" defaultChecked={product.isActive} className="h-4 w-4" />
              المنتج نشط ويظهر في المتجر
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary">حفظ التعديلات</button>
            <Link href="/admin" className="btn-secondary">إلغاء</Link>
          </div>
        </form>
      </div>
    </section>
  );
}
