type OrderForSheet = {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  notes?: string | null;
  status: string;
  paymentMethod: string;
  paymentSenderNumber?: string | null;
  paymentReference?: string | null;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
};

function getGoogleSheetsConfig() {
  const scriptUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  return {
    enabled: Boolean(scriptUrl),
    scriptUrl,
  };
}

export async function sendOrderToGoogleSheets(order: OrderForSheet) {
  const { enabled, scriptUrl } = getGoogleSheetsConfig();

  if (!enabled || !scriptUrl) {
    return {
      ok: false,
      skipped: true,
      reason: "GOOGLE_SHEETS_WEBHOOK_URL is not configured",
    };
  }

  try {
    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(order),
      cache: "no-store",
    });

    if (!response.ok) {
      const text = await response.text();
      return {
        ok: false,
        skipped: false,
        reason: text || `Webhook failed with status ${response.status}`,
      };
    }

    return {
      ok: true,
      skipped: false,
    };
  } catch (error) {
    return {
      ok: false,
      skipped: false,
      reason: error instanceof Error ? error.message : "Unknown webhook error",
    };
  }
}
