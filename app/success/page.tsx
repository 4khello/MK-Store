type Props = {
  searchParams?: {
    orderNumber?: string;
  };
};

export default function SuccessPage({ searchParams }: Props) {
  const orderNumber = searchParams?.orderNumber;

  return (
    <section className="flex min-h-[70vh] items-center justify-center py-20">
      <div className="container-app">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
            ✓
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">تم استلام طلبك بنجاح</h1>
          <p className="mt-4 text-base leading-8 text-slate-500">
            شكرًا لك على الطلب من M&K Store. سيتم التواصل معك قريبًا لتأكيد الطلب ومراجعته.
          </p>

          {orderNumber ? (
            <div className="card mx-auto mt-8 max-w-sm p-6">
              <div className="text-sm text-slate-500">رقم الطلب</div>
              <div className="mt-2 text-2xl font-extrabold" dir="ltr">{orderNumber}</div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="/" className="btn-primary">متابعة التسوق</a>
            <a href="/" className="btn-secondary">العودة للرئيسية</a>
          </div>
        </div>
      </div>
    </section>
  );
}
