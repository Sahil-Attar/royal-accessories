function toBool(val) {
  if (val === true || val === 1) return true;
  const s = String(val).trim().toUpperCase();
  return s === "1" || s === "TRUE";
}

function getSheetByNameIgnoreCase(ss, names) {
  const sheets = ss.getSheets();
  for (let n = 0; n < names.length; n++) {
    const target = names[n].toLowerCase();
    for (let i = 0; i < sheets.length; i++) {
      if (sheets[i].getName().trim().toLowerCase() === target) {
        return sheets[i];
      }
    }
  }
  return null;
}

function readSliderData(ss) {
  const sliderSheet = getSheetByNameIgnoreCase(ss, ["slider", "slides"]);
  if (!sliderSheet) return [];

  const rows = sliderSheet.getDataRange().getValues();
  if (rows.length < 2) return [];

  const headers = rows[0].map(h => String(h).trim().toLowerCase());
  const idx = name => headers.indexOf(name.toLowerCase());
  const cell = (r, name) => {
    const i = idx(name);
    return i >= 0 ? r[i] : "";
  };

  const slides = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const eyebrow = String(cell(r, "eyebrow") || "").trim();
    const titleTop = String(cell(r, "title_top") || "").trim();
    const highlightText = String(cell(r, "highlight_text") || "").trim();
    const titleBottom = String(cell(r, "title_bottom") || "").trim();
    const imageUrl = String(cell(r, "image_url") || "").trim();

    if (!eyebrow && !titleTop && !highlightText && !titleBottom && !imageUrl) {
      continue;
    }

    const activeRaw = cell(r, "active");
    const active = activeRaw === "" || activeRaw == null ? true : toBool(activeRaw);
    const sortRaw = cell(r, "sort_order");
    const sortOrder = sortRaw !== "" && sortRaw != null && !isNaN(Number(sortRaw)) ? Number(sortRaw) : i;

    slides.push({
      id: String(cell(r, "id") || ("s" + i)).trim(),
      eyebrow: eyebrow,
      titleTop: titleTop,
      highlightText: highlightText,
      titleBottom: titleBottom,
      buttonText: String(cell(r, "button_text") || "Buy Now").trim(),
      buyLink: String(cell(r, "buy_link") || "#").trim(),
      imageUrl: imageUrl,
      altText: String(cell(r, "alt_text") || eyebrow || titleTop || "Hero Banner").trim(),
      sortOrder: sortOrder,
      active: active
    });
  }

  slides.sort((a, b) => a.sortOrder - b.sortOrder);
  return slides;
}

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Products") || ss.getSheets()[0];
    const rows = sheet.getDataRange().getValues();
    const data = [];

    if (rows.length >= 2) {
      const headers = rows[0].map(h => String(h).trim().toLowerCase());
      const idx = name => headers.indexOf(name.toLowerCase());

      for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        const name = String(r[idx("name")] || "").trim();
        if (!name) continue;

        const regVal = r[idx("regular_price")];
        const sellVal = r[idx("sell_price")];
        const descIdx = idx("description");

        data.push({
          id: String(r[idx("id")] || ("p" + i)).trim(),
          brand: String(r[idx("brand")] || "").trim(),
          name: name,
          category: String(r[idx("category")] || "other").trim().toLowerCase(),
          regularPrice: regVal !== "" && regVal != null ? Number(regVal) : 0,
          sellPrice: sellVal !== "" && sellVal != null ? Number(sellVal) : "",
          imageUrl: String(r[idx("image_url")] || "").trim(),
          description: descIdx >= 0 ? String(r[descIdx] || "").trim() : "",
          deal: toBool(r[idx("deal")]),
          bestseller: toBool(r[idx("bestseller")]),
          inStock: toBool(r[idx("in_stock")])
        });
      }
    }

    const slides = readSliderData(ss);
    return jsonResponse({ status: "success", data: data, slides: slides });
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
