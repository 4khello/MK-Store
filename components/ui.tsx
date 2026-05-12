export function StatusBadge({ status, children }: { status: string; children: React.ReactNode }) {
  const className =
    status === "pending"
      ? "status-pending"
      : status === "confirmed"
      ? "status-confirmed"
      : status === "shipped"
      ? "status-shipped"
      : status === "delivered"
      ? "status-delivered"
      : "status-cancelled";

  return <span className={`status-badge ${className}`}>{children}</span>;
}
