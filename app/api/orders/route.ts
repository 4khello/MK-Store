import { prisma } from "@/lib/prisma";
import { sendOrderToGoogleSheets } from "@/lib/google-sheets";
import { generateOrderNumber } from "@/lib/order-utils";
import { PaymentMethod } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    let customerName = "";
    let phone = "";
    let address = "";
    let notes = "";
    let paymentMethod = "cash_on_delivery" as PaymentMethod;
    let paymentSenderNumber = "";
    let paymentReference = "";
    let items: Array<{ productId: string; quantity: number }> = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      customerName = String(formData.get("customerName") || "");
      phone = String(formData.get("phone") || "");
      address = String(formData.get("address") || "");
      notes = String(formData.get("notes") || "");
      paymentMethod = String(formData.get("paymentMethod") || "cash_on_delivery") as PaymentMethod;
      paymentSenderNumber = String(formData.get("paymentSenderNumber") || "");
      paymentReference = String(formData.get("paymentReference") || "");
      const rawItems = String(formData.get("items") || "[]");
      items = JSON.parse(rawItems);
    } else {
      const body = await request.json();
      customerName = String(body.customerName || "");
      phone = String(body.phone || "");
      address = String(body.address || "");
      notes = String(body.notes || "");
      paymentMethod = String(body.paymentMethod || "cash_on_delivery") as PaymentMethod;
      paymentSenderNumber = String(body.paymentSenderNumber || "");
      paymentReference = String(body.paymentReference || "");
      items = Array.isArray(body.items) ? body.items : [];
    }

    if (!customerName || !phone || !address || !Array.isArray(items) || items.length === 0) {
      return Response.json({ error: "Invalid payload" }, { status: 400 });
    }

    if (!["cash_on_delivery", "instapay_wallet"].includes(paymentMethod)) {
      return Response.json({ error: "Invalid payment method" }, { status: 400 });
    }

    if (paymentMethod === "instapay_wallet") {
      if (!paymentSenderNumber.trim()) {
        return Response.json({ error: "يرجى كتابة الرقم الذي تم التحويل منه" }, { status: 400 });
      }
      if (!paymentReference.trim()) {
        return Response.json({ error: "يرجى كتابة الرقم المرجعي للتحويل" }, { status: 400 });
      }
    }

    const productIds = items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    const mappedItems = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      const quantity = Number(item.quantity || 1);
      if (quantity <= 0) {
        throw new Error(`Invalid quantity for product: ${product.name}`);
      }

      if (product.stock < quantity) {
        throw new Error(`Insufficient stock for product: ${product.name}`);
      }

      const unitPrice = Number(product.salePrice ?? product.price);
      const lineTotal = quantity * unitPrice;

      return {
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice,
        lineTotal,
      };
    });

    const totalAmount = mappedItems.reduce((sum, item) => sum + item.lineTotal, 0);

    const initialStatus = paymentMethod === "instapay_wallet" ? "pending_payment_review" : "pending";
    const initialStatusNote = paymentMethod === "instapay_wallet"
      ? "Awaiting payment proof review"
      : "Order created";

    const order = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.create({
        data: {
          fullName: customerName,
          phone,
          address,
        },
      });

      for (const item of mappedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      return await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerId: customer.id,
          notes,
          totalAmount,
          status: initialStatus,
          paymentMethod,
          paymentSenderNumber: paymentSenderNumber || null,
          paymentReference: paymentReference || null,
          items: {
            create: mappedItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            })),
          },
          statusHistory: {
            create: {
              status: initialStatus,
              note: initialStatusNote,
            },
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          customer: true,
        },
      });
    });

    const sheetSync = await sendOrderToGoogleSheets({
      orderId: order.id,
      customerName: order.customer.fullName,
      phone: order.customer.phone,
      address: order.customer.address,
      notes: order.notes,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentSenderNumber: order.paymentSenderNumber,
      paymentReference: order.paymentReference,
      totalAmount: Number(order.totalAmount),
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.lineTotal),
      })),
    });

    return Response.json({
      success: true,
      order,
      sheetSync,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
