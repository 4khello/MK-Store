"use server";

import { redirect } from "next/navigation";
import { loginAdmin, logoutAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

export async function adminLoginAction(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const nextUrl = String(formData.get("next") || "/admin");

  const success = await loginAdmin(email, password);

  if (!success) {
    redirect(`/admin/login?error=1&next=${encodeURIComponent(nextUrl)}`);
  }

  redirect(nextUrl || "/admin");
}

export async function adminLogoutAction() {
  logoutAdmin();
  redirect("/admin/login");
}

function normalizeImageLines(imagesText: string) {
  return imagesText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function createProductAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  const shortDescription = String(formData.get("shortDescription") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const price = Number(formData.get("price") || 0);
  const salePriceValue = String(formData.get("salePrice") || "").trim();
  const stock = Number(formData.get("stock") || 0);
  const sku = String(formData.get("sku") || "").trim();
  const imageUrlsText = String(formData.get("imageUrls") || "").trim();

  if (!name || !slug || !price) {
    throw new Error("Name, slug and price are required");
  }

  const imageUrls = normalizeImageLines(imageUrlsText);

  await prisma.product.create({
    data: {
      name,
      slug,
      shortDescription: shortDescription || null,
      description: description || null,
      price,
      salePrice: salePriceValue ? Number(salePriceValue) : null,
      stock,
      sku: sku || null,
      images: imageUrls.length
        ? {
            create: imageUrls.map((imageUrl, index) => ({
              imageUrl,
              sortOrder: index
            }))
          }
        : undefined
    }
  });

  redirect("/admin");
}

export async function updateProductAction(formData: FormData) {
  const id = String(formData.get("id") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  const shortDescription = String(formData.get("shortDescription") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const price = Number(formData.get("price") || 0);
  const salePriceValue = String(formData.get("salePrice") || "").trim();
  const stock = Number(formData.get("stock") || 0);
  const sku = String(formData.get("sku") || "").trim();
  const isActive = String(formData.get("isActive") || "") === "on";
  const imageUrlsText = String(formData.get("imageUrls") || "").trim();

  if (!id || !name || !slug || !price) {
    throw new Error("Id, name, slug and price are required");
  }

  const imageUrls = normalizeImageLines(imageUrlsText);

  await prisma.product.update({
    where: { id },
    data: {
      name,
      slug,
      shortDescription: shortDescription || null,
      description: description || null,
      price,
      salePrice: salePriceValue ? Number(salePriceValue) : null,
      stock,
      sku: sku || null,
      isActive,
      images: {
        deleteMany: {},
        create: imageUrls.map((imageUrl, index) => ({
          imageUrl,
          sortOrder: index
        }))
      }
    }
  });

  redirect("/admin");
}

export async function toggleProductActiveAction(formData: FormData) {
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    throw new Error("Product id is required");
  }

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true, isActive: true }
  });

  if (!product) {
    throw new Error("Product not found");
  }

  await prisma.product.update({
    where: { id },
    data: {
      isActive: !product.isActive
    }
  });

  redirect("/admin");
}

export async function updateOrderStatusAction(formData: FormData) {
  const orderId = String(formData.get("orderId") || "");
  const status = String(formData.get("status") || "") as OrderStatus;
  const note = String(formData.get("note") || "").trim();

  const validStatuses: OrderStatus[] = [
    "pending",
    "pending_payment_review",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled"
  ];

  if (!orderId || !validStatuses.includes(status)) {
    throw new Error("Invalid order status update");
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        items: true
      }
    });

    if (!order) {
      throw new Error("Order not found");
    }

    const statusChangedToCancelled = order.status !== "cancelled" && status === "cancelled";
    const shouldRestock = statusChangedToCancelled && !order.restockedAt;

    if (shouldRestock) {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity
            }
          }
        });
      }
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        status,
        restockedAt: shouldRestock ? new Date() : order.restockedAt,
        statusHistory: {
          create: {
            status,
            note: note || (shouldRestock ? "Order cancelled and stock returned" : `Status updated to ${status}`)
          }
        }
      }
    });
  });

  redirect("/admin");
}

export async function updateOrderInternalNotesAction(formData: FormData) {
  const orderId = String(formData.get("orderId") || "").trim();
  const internalNotes = String(formData.get("internalNotes") || "").trim();

  if (!orderId) {
    throw new Error("Order id is required");
  }

  await prisma.order.update({
    where: { id: orderId },
    data: {
      internalNotes: internalNotes || null
    }
  });

  redirect("/admin");
}
