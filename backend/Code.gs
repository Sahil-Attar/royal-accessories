function toBool(val) {
  if (val === true || val === 1) return true;
  const s = String(val).trim().toUpperCase();
  return s === "1" || s === "TRUE";
}

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Products") || ss.getSheets()[0];
    const rows = sheet.getDataRange().getValues();
    if (rows.length < 2) {
      return jsonResponse({ status: "success", data: [] });
    }

    const headers = rows[0].map(h => String(h).trim().toLowerCase());
    const idx = name => headers.indexOf(name.toLowerCase());

    const data = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const name = String(r[idx("name")] || "").trim();
      if (!name) continue;

      const regVal = r[idx("regular_price")];
      const sellVal = r[idx("sell_price")];

      data.push({
        id: String(r[idx("id")] || ("p" + i)).trim(),
        brand: String(r[idx("brand")] || "").trim(),
        name: name,
        category: String(r[idx("category")] || "other").trim().toLowerCase(),
        regularPrice: regVal !== "" && regVal != null ? Number(regVal) : 0,
        sellPrice: sellVal !== "" && sellVal != null ? Number(sellVal) : "",
        imageUrl: String(r[idx("image_url")] || "").trim(),
        deal: toBool(r[idx("deal")]),
        bestseller: toBool(r[idx("bestseller")]),
        inStock: toBool(r[idx("in_stock")])
      });
    }

    return jsonResponse({ status: "success", data: data });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Orders");
    if (!sheet) {
      return jsonResponse({ status: "error", message: "Orders tab not found" });
    }

    const order = JSON.parse(e.postData.contents);
    const itemsText = Array.isArray(order.items)
      ? order.items.map(it => `${it.name} x${it.quantity} (₹${it.price})`).join(" | ")
      : String(order.items || "");

    sheet.appendRow([
      order.orderId || "",
      new Date().toLocaleString("en-IN"),
      order.customerName || order.name || "",
      order.phone || "",
      order.email || "",
      order.address || "",
      order.city || "",
      order.state || "",
      order.pincode || "",
      itemsText,
      Number(order.subtotal) || 0,
      order.coupon || "",
      Number(order.discount) || 0,
      Number(order.shipping) || 0,
      Number(order.total) || 0,
      "New"
    ]);

    return jsonResponse({ status: "success" });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
