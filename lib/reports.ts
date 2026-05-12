import { prisma } from "@/lib/prisma";

export async function getDashboardStats(dateFrom?: string, dateTo?: string) {
  const dateFilter =
    dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: new Date(`${dateFrom}T00:00:00.000Z`) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {})
          }
        }
      : {};

  const [
    allOrders,
    pendingOrders,
    confirmedOrders,
    shippedOrders,
    deliveredOrders,
    cancelledOrders,
    deliveredRevenueAggregate,
    averageOrderAggregate
  ] = await Promise.all([
    prisma.order.count({ where: dateFilter }),
    prisma.order.count({ where: { ...dateFilter, status: "pending" } }),
    prisma.order.count({ where: { ...dateFilter, status: "confirmed" } }),
    prisma.order.count({ where: { ...dateFilter, status: "shipped" } }),
    prisma.order.count({ where: { ...dateFilter, status: "delivered" } }),
    prisma.order.count({ where: { ...dateFilter, status: "cancelled" } }),
    prisma.order.aggregate({
      where: { ...dateFilter, status: "delivered" },
      _sum: { totalAmount: true }
    }),
    prisma.order.aggregate({
      where: dateFilter,
      _avg: { totalAmount: true }
    })
  ]);

  return {
    allOrders,
    pendingOrders,
    confirmedOrders,
    shippedOrders,
    deliveredOrders,
    cancelledOrders,
    deliveredRevenue: Number(deliveredRevenueAggregate._sum.totalAmount ?? 0),
    averageOrderValue: Number(averageOrderAggregate._avg.totalAmount ?? 0),
  };
}
