import { updateOrderInternalNotesAction } from "@/app/admin/actions";

export function AdminInternalNotesForm({
  orderId,
  defaultValue
}: {
  orderId: string;
  defaultValue: string;
}) {
  return (
    <form action={updateOrderInternalNotesAction} className="grid gap-3">
      <input type="hidden" name="orderId" value={orderId} />
      <textarea
        name="internalNotes"
        defaultValue={defaultValue}
        rows={4}
        placeholder="ملاحظات داخلية لا تظهر للعميل"
        className="field min-h-[110px] resize-y"
      />
      <button type="submit" className="btn-secondary w-fit">
        حفظ الملاحظات الداخلية
      </button>
    </form>
  );
}
