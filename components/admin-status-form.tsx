import { updateOrderStatusAction } from "@/app/admin/actions";

const statuses = [
  { value: "pending", label: "جديد" },
  { value: "pending_payment_review", label: "بانتظار مراجعة الدفع" },
  { value: "confirmed", label: "تم التأكيد" },
  { value: "shipped", label: "تم الشحن" },
  { value: "delivered", label: "تم التسليم" },
  { value: "cancelled", label: "ملغي" },
] as const;

export function AdminStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  return (
    <form action={updateOrderStatusAction} className="grid gap-3">
      <input type="hidden" name="orderId" value={orderId} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select name="status" defaultValue={currentStatus} className="field sm:max-w-[240px]">
          {statuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <input name="note" placeholder="ملاحظة اختيارية" className="field" />
        <button type="submit" className="btn-primary sm:w-auto">
          تحديث الحالة
        </button>
      </div>
    </form>
  );
}
