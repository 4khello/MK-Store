/**
 * Google Apps Script Web App
 * 1) افتح Google Sheet
 * 2) Extensions > Apps Script
 * 3) الصق الكود ده
 * 4) عدّل اسم الشيت لو لزم
 * 5) Deploy > New deployment > Web app
 * 6) خذ الـ Web App URL وضعه في GOOGLE_SHEETS_WEBHOOK_URL
 */

function doPost(e) {
  try {
    var sheetName = "Orders";
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = spreadsheet.getSheetByName(sheetName);

    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
    }

    var headers = [
      "Order ID",
      "Created At",
      "Customer Name",
      "Phone",
      "Address",
      "Status",
      "Payment Method",
      "Sender Number",
      "Transfer Reference",
      "Total Amount",
      "Notes",
      "Items Summary"
    ];

    var firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    var isHeaderRowEmpty = firstRow.every(function(cell) { return cell === ""; });

    if (sheet.getLastRow() === 0 || isHeaderRowEmpty) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
      sheet.autoResizeColumns(1, headers.length);
    }

    var data = JSON.parse(e.postData.contents || "{}");

    var paymentMethodLabel = data.paymentMethod === "instapay_wallet"
      ? "إنستاباي / محفظة"
      : "الدفع عند الاستلام";

    var itemsSummary = (data.items || []).map(function(item, index) {
      return (
        (index + 1) + ") " + (item.productName || "") + "\n" +
        "الكمية: " + (item.quantity || 0) + "\n" +
        "سعر الوحدة: " + (item.unitPrice || 0) + "\n" +
        "المجموع الفرعي: " + (item.lineTotal || 0)
      );
    }).join("\n\n");

    sheet.appendRow([
      data.orderId || "",
      data.createdAt || "",
      data.customerName || "",
      data.phone || "",
      data.address || "",
      data.status || "",
      paymentMethodLabel,
      data.paymentSenderNumber || "",
      data.paymentReference || "",
      data.totalAmount || "",
      data.notes || "",
      itemsSummary
    ]);

    var lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 12).setWrap(true);
    sheet.autoResizeRow(lastRow);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
