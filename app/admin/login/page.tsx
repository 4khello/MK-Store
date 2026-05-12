import { adminLoginAction } from "@/app/admin/actions";

type Props = {
  searchParams?: {
    error?: string;
    next?: string;
  };
};

export default function AdminLoginPage({ searchParams }: Props) {
  const hasError = searchParams?.error === "1";
  const next = searchParams?.next || "/admin";

  return (
    <section className="min-h-screen bg-slate-50 py-16">
      <div className="container-app">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-soft">
          <h1 className="text-2xl font-extrabold text-slate-900">تسجيل دخول الإدارة</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            هذه الصفحة خاصة بإدارة M&K Store فقط.
          </p>

          {hasError ? (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              بيانات الدخول غير صحيحة.
            </div>
          ) : null}

          <form action={adminLoginAction} className="mt-6 grid gap-4">
            <input type="hidden" name="next" value={next} />
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">البريد الإلكتروني</label>
              <input name="email" type="email" required className="field" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">كلمة المرور</label>
              <input name="password" type="password" required className="field" />
            </div>
            <button type="submit" className="btn-primary w-full">دخول</button>
          </form>
        </div>
      </div>
    </section>
  );
}
