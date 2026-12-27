// Shared Royal Accessories catalog & cart helpers for index, shop, and category pages
const WA_NUMBER = "919096594568";

// PASTE YOUR DEPLOYED GOOGLE APPS SCRIPT WEB APP URL BELOW:
const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbwOA2Js6Y__GUhc8cCLOIsaCIrvI56ZbqWRBGTo0JLgPCy7jXCWOg7Xsu5-aysyDgKs/exec";

function formatSheetImageUrl(url) {
  if (!url || typeof url !== "string") return "assets/images/cat-covers.jpg";
  const t = url.trim();
  const m = t.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || t.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000`;
  if (t.includes("dropbox.com")) return t.replace("dl=0", "raw=1").replace("www.dropbox.com", "dl.dropboxusercontent.com");
  return t;
}

function parseSheetImageList(raw) {
  if (!raw || typeof raw !== "string") return ["assets/images/cat-covers.jpg"];
  const parts = raw.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean).map(formatSheetImageUrl);
  return parts.length > 0 ? parts : ["assets/images/cat-covers.jpg"];
}

function isSheetFlagTrue(val) {
  if (val === true || val === 1) return true;
  if (val === false || val === 0 || val === "" || val == null) return false;
  const s = String(val).trim().toUpperCase();
  return s === "1" || s === "TRUE";
}

let royalSheetLoaded = false;
let royalSheetSettled = false;
let royalSheetPromise = null;
const ROYAL_SLIDES = [];

function royalSkeletonCardHTML() {
  return `
    <div class="rm-skel-card" aria-hidden="true">
      <div class="rm-skel rm-skel-img"></div>
      <div class="rm-skel-body">
        <div class="rm-skel rm-skel-line rm-skel-brand"></div>
        <div class="rm-skel rm-skel-line rm-skel-title-1"></div>
        <div class="rm-skel rm-skel-line rm-skel-title-2"></div>
        <div class="rm-skel rm-skel-line rm-skel-price"></div>
        <div class="rm-skel rm-skel-btn"></div>
      </div>
    </div>`;
}

function royalSkeletonGridHTML(count = 4) {
  return Array.from({ length: count }, royalSkeletonCardHTML).join("");
}

function escapeSlideHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildSlideTitleHtml(slide) {
  const parts = [];
  if (slide.titleTop) parts.push(escapeSlideHtml(slide.titleTop));
  if (slide.highlightText) {
    parts.push(`<span class="rm-accent-text">${escapeSlideHtml(slide.highlightText)}</span>`);
  }
  if (slide.titleBottom) parts.push(escapeSlideHtml(slide.titleBottom));
  return parts.join("<br>");
}

async function loadRoyalSheetProducts() {
  if (royalSheetLoaded || !SHEET_API_URL) return ROYAL_CATALOG;
  if (royalSheetPromise) return royalSheetPromise;
  royalSheetPromise = (async () => {
    try {
      const res = await fetch(`${SHEET_API_URL}?t=${Date.now()}`);
      const json = await res.json();
      if (json.status === "success" && Array.isArray(json.data)) {
        ROYAL_CATALOG.length = 0;
        json.data.forEach(item => {
          if (!isSheetFlagTrue(item.inStock)) return;
          const reg = Number(item.regularPrice) || 0;
          const sell = item.sellPrice !== "" && item.sellPrice != null ? Number(item.sellPrice) : null;
          const imgs = parseSheetImageList(item.imageUrl);
          ROYAL_CATALOG.push({
            id: String(item.id || "").trim(),
            brand: String(item.brand || "").trim(),
            name: String(item.name || "").trim(),
            category: String(item.category || "other").trim().toLowerCase(),
            regularPrice: reg,
            sellPrice: (sell !== null && !isNaN(sell) && sell > 0) ? sell : null,
            price: (sell !== null && !isNaN(sell) && sell > 0 && sell < reg) ? sell : reg,
            mrp: reg,
            images: imgs,
            image: imgs[0],
            description: String(item.description || "").trim(),
            deal: isSheetFlagTrue(item.deal),
            best: isSheetFlagTrue(item.bestseller)
          });
        });

        if (Array.isArray(json.slides)) {
          ROYAL_SLIDES.length = 0;
          json.slides
            .filter(s => s.active === undefined || s.active === "" || isSheetFlagTrue(s.active))
            .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0))
            .forEach(s => {
              const titleHtml = buildSlideTitleHtml(s);
              const image = s.imageUrl ? formatSheetImageUrl(s.imageUrl) : "assets/images/hero-smartwatch.jpg";
              ROYAL_SLIDES.push({
                id: String(s.id || "").trim(),
                eyebrow: String(s.eyebrow || "").trim(),
                title: titleHtml,
                buttonText: String(s.buttonText || "Buy Now").trim(),
                link: String(s.buyLink || "#").trim(),
                image: image,
                alt: String(s.altText || s.eyebrow || "Hero Banner").trim()
              });
            });
        }

        royalSheetLoaded = true;
      }
    } catch (e) {
      console.warn("Sheet load failed, using default catalog:", e);
    } finally {
      royalSheetSettled = true;
    }
    return ROYAL_CATALOG;
  })();
  return royalSheetPromise;
}

const ROYAL_CATALOG = [
  { id: "p1", brand: "SPIGEN", name: "Spigen Ultra Hybrid Clear Case — iPhone 15", category: "covers", price: 1299, mrp: 2499, discount: "48% OFF", image: "assets/images/prod-clear-case.jpg", deal: false, best: true },
  { id: "p2", brand: "RINGKE", name: "Silicone Protective Case — Combo Pack", category: "covers", price: 899, mrp: 1699, discount: "47% OFF", image: "assets/images/cat-covers.jpg", deal: true, best: false },
  { id: "p3", brand: "BOAT", name: "boAt Airdopes 191G ANC Earbuds", category: "earbuds", price: 1799, mrp: 3990, discount: "55% OFF", image: "assets/images/prod-white-earbuds.jpg", deal: false, best: true },
  { id: "p4", brand: "NOISE", name: "Noise Buds VS104 TWS Earbuds", category: "earbuds", price: 1299, mrp: 2999, discount: "57% OFF", image: "assets/images/prod-black-earbuds.jpg", deal: true, best: false },
  { id: "p5", brand: "ONEPLUS", name: "OnePlus Buds 3 Wireless Earbuds", category: "earbuds", price: 3499, mrp: 5499, discount: "36% OFF", image: "assets/images/cat-earbuds.jpg", deal: false, best: false },
  { id: "p6", brand: "BOAT", name: "boAt Rockerz 255 Pro+ Neckband", category: "earbands", price: 899, mrp: 1990, discount: "55% OFF", image: "assets/images/cat-earbands.jpg", deal: false, best: true },
  { id: "p7", brand: "REALME", name: "realme Buds Wireless 3 Neckband", category: "earbands", price: 1299, mrp: 2499, discount: "48% OFF", image: "assets/images/cat-earbands.jpg", deal: true, best: false },
  { id: "p8", brand: "NOISE", name: "Noise ColorFit Pro 5 AMOLED Smart Watch", category: "watches", price: 1899, mrp: 4999, discount: "62% OFF", image: "assets/images/hero-smartwatch.jpg", deal: false, best: true },
  { id: "p9", brand: "BOAT", name: "boAt Wave Sigma Rugged Smart Watch", category: "watches", price: 2199, mrp: 5999, discount: "63% OFF", image: "assets/images/prod-rugged-watch.jpg", deal: false, best: false },
  { id: "p10", brand: "ANKER", name: "Anker 65W GaN Fast Charger", category: "chargers", price: 2499, mrp: 3999, discount: "38% OFF", image: "assets/images/cat-chargers.jpg", deal: false, best: true },
  { id: "p11", brand: "PORTRONICS", name: "Portronics 15W Wireless Charging Pad", category: "other", price: 1099, mrp: 1999, discount: "45% OFF", image: "assets/images/prod-wireless-pad.jpg", deal: true, best: false },
  { id: "p12", brand: "ROYAL", name: "Ultra Clear MagSafe Bumper Case", category: "covers", price: 799, mrp: 1499, discount: "47% OFF", image: "assets/images/prod-clear-case.jpg", deal: false, best: false }
];

function addRoyalToCart(productId, btn) {
  const p = ROYAL_CATALOG.find(item => item.id === productId);
  if (!p) return;

  const key = (typeof CART_KEY !== "undefined") ? CART_KEY : "royal_cart";
  const cart = JSON.parse(localStorage.getItem(key)) || [];
  const cartItemId = `${p.id}_std`;
  const existing = cart.find(i => i.cartItemId === cartItemId || i.id === p.id);

  if (existing) {
    existing.quantity = Math.min(20, (existing.quantity || 1) + 1);
  } else {
    cart.push({
      cartItemId,
      id: p.id,
      name: p.name,
      variationId: "std",
      variationName: "Standard",
      price: getRoyalActivePrice(p),
      imageUrl: p.image,
      quantity: 1
    });
  }

  localStorage.setItem(key, JSON.stringify(cart));
  if (typeof updateCartCount === "function") updateCartCount();

  const updatedItem = cart.find(i => i.cartItemId === cartItemId || i.id === p.id);
  const itemQty = updatedItem ? updatedItem.quantity : 1;
  const itemPrice = getRoyalActivePrice(p);

  if (btn) {
    const orig = btn.innerHTML;
    btn.innerHTML = "<span>Added to Cart &#10003;</span>";
    btn.style.background = "#16a34a";
    btn.style.color = "#ffffff";
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.style.background = "";
      btn.style.color = "";
      btn.disabled = false;
    }, 1100);

    showRoyalCartPopup(p, itemQty, itemPrice);
  }
}

function closeRoyalCartPopup() {
  const modal = document.getElementById("rm-cart-popup");
  if (!modal) return;
  modal.classList.remove("is-open");
  document.body.classList.remove("rm-modal-open");
}

function showRoyalCartPopup(product, qty, unitPrice) {
  let modal = document.getElementById("rm-cart-popup");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "rm-cart-popup";
    modal.className = "rm-cart-modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "rm-cart-modal-heading");
    modal.innerHTML = `
      <div class="rm-cart-modal">
        <div class="rm-cart-modal-head">
          <div class="rm-cart-modal-status" id="rm-cart-modal-heading">
            <span class="rm-cart-check" aria-hidden="true">&#10003;</span>
            <span>Added to Cart</span>
          </div>
          <button type="button" class="rm-cart-modal-close" aria-label="Close popup">&times;</button>
        </div>
        <div class="rm-cart-modal-body">
          <img id="rm-cart-modal-img" class="rm-cart-modal-img" src="" alt="" />
          <div class="rm-cart-modal-info">
            <div id="rm-cart-modal-name" class="rm-cart-modal-name"></div>
            <div class="rm-cart-modal-meta">
              <span id="rm-cart-modal-qty" class="rm-cart-modal-qty"></span>
              <span id="rm-cart-modal-price" class="rm-cart-modal-price"></span>
            </div>
          </div>
        </div>
        <div class="rm-cart-modal-actions">
          <button type="button" class="rm-cart-btn-continue" id="rm-cart-continue-btn">Continue Shopping</button>
          <a href="cart.html" class="rm-cart-btn-view">View Cart</a>
        </div>
      </div>`;
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeRoyalCartPopup();
    });
    modal.querySelector(".rm-cart-modal-close").addEventListener("click", closeRoyalCartPopup);
    modal.querySelector("#rm-cart-continue-btn").addEventListener("click", closeRoyalCartPopup);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeRoyalCartPopup();
      }
    });
  }

  const imgEl = modal.querySelector("#rm-cart-modal-img");
  imgEl.src = product.image || "assets/images/cat-covers.jpg";
  imgEl.alt = product.name || "Product";
  modal.querySelector("#rm-cart-modal-name").textContent = product.name || "";
  modal.querySelector("#rm-cart-modal-qty").textContent = `Qty: ${qty}`;
  modal.querySelector("#rm-cart-modal-price").textContent = `₹${(Number(unitPrice) || 0).toLocaleString("en-IN")}`;

  document.body.classList.add("rm-modal-open");
  // Trigger reflow so the transition animates smoothly on repeated opens
  void modal.offsetWidth;
  modal.classList.add("is-open");
}

function getRoyalPriceHTML(p, nowClass, mrpClass) {
  const reg = Number(p.regularPrice != null ? p.regularPrice : p.mrp) || 0;
  const sell = p.sellPrice != null && p.sellPrice !== "" ? Number(p.sellPrice) : (p.price != null && p.price !== "" ? Number(p.price) : null);
  if (sell !== null && !isNaN(sell) && sell > 0 && sell < reg) {
    return `<span class="${nowClass}">&#8377;${sell.toLocaleString("en-IN")}</span>
            <span class="${mrpClass}">&#8377;${reg.toLocaleString("en-IN")}</span>`;
  }
  const displayPrice = reg > 0 ? reg : (sell || 0);
  return `<span class="${nowClass}">&#8377;${displayPrice.toLocaleString("en-IN")}</span>`;
}

function getRoyalActivePrice(p) {
  const reg = Number(p.regularPrice != null ? p.regularPrice : p.mrp) || 0;
  const sell = p.sellPrice != null && p.sellPrice !== "" ? Number(p.sellPrice) : (p.price != null && p.price !== "" ? Number(p.price) : null);
  return (sell !== null && !isNaN(sell) && sell > 0 && sell < reg) ? sell : (reg > 0 ? reg : (sell || 0));
}

function royalCardHTML(p) {
  const href = `product.html?id=${encodeURIComponent(p.id)}`;
  return `
    <article class="rm-prod-card" onclick="if(!event.target.closest('button')){window.location.href='${href}';}">
      <a href="${href}" class="rm-prod-img-box" aria-label="${p.name}">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
      </a>
      <div class="rm-prod-body">
        <div class="rm-prod-brand">${p.brand}</div>
        <h3 class="rm-prod-title"><a href="${href}">${p.name}</a></h3>
        <div class="rm-prod-price-row">
          ${getRoyalPriceHTML(p, "rm-price-now", "rm-price-mrp")}
        </div>
        <button type="button" class="rm-card-wa-btn" onclick="event.stopPropagation(); addRoyalToCart('${p.id}', this)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
            stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <span>Add to Cart</span>
        </button>
      </div>
    </article>`;
}

function initRoyalCategoryPage(defaultCat) {
  const grid = document.getElementById("page-products-grid");
  const countEl = document.getElementById("page-product-count");
  const searchEl = document.getElementById("rm-search-input");
  const PAGE_SIZE = 10;
  let activeCat = defaultCat || "all";
  let currentPage = 1;
  let mobileVisible = PAGE_SIZE;

  const params = new URLSearchParams(window.location.search);
  const urlSearch = params.get("search");
  if (urlSearch && searchEl) {
    searchEl.value = urlSearch;
  }

  let pagerDesktop = document.getElementById("rm-pagination-desktop");
  let loadMoreMobile = document.getElementById("rm-loadmore-mobile");
  if (grid && grid.parentNode) {
    if (!pagerDesktop) {
      pagerDesktop = document.createElement("div");
      pagerDesktop.id = "rm-pagination-desktop";
      pagerDesktop.className = "rm-pagination-desktop";
      grid.parentNode.appendChild(pagerDesktop);
    }
    if (!loadMoreMobile) {
      loadMoreMobile = document.createElement("div");
      loadMoreMobile.id = "rm-loadmore-mobile";
      loadMoreMobile.className = "rm-loadmore-mobile";
      grid.parentNode.appendChild(loadMoreMobile);
    }
  }

  function isMobileView() {
    return window.matchMedia("(max-width: 768px)").matches;
  }

  function render() {
    if (!royalSheetSettled) {
      if (countEl) countEl.textContent = "Loading...";
      if (grid) grid.innerHTML = royalSkeletonGridHTML(isMobileView() ? 6 : 8);
      if (pagerDesktop) pagerDesktop.innerHTML = "";
      if (loadMoreMobile) loadMoreMobile.innerHTML = "";
      return;
    }

    const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
    const list = ROYAL_CATALOG.filter(p => {
      const mCat = activeCat === "all" || p.category === activeCat;
      const mQ = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return mCat && mQ;
    });

    if (countEl) countEl.textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;

    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = `<p style="grid-column:1/-1;color:#64748b;padding:24px 0;text-align:center;font-weight:600;">No Product</p>`;
      if (pagerDesktop) pagerDesktop.innerHTML = "";
      if (loadMoreMobile) loadMoreMobile.innerHTML = "";
      return;
    }

    const totalPages = Math.ceil(list.length / PAGE_SIZE);
    if (currentPage > totalPages) currentPage = 1;

    if (isMobileView()) {
      const slice = list.slice(0, mobileVisible);
      grid.innerHTML = slice.map(royalCardHTML).join("");
      if (mobileVisible < list.length) {
        const remaining = list.length - mobileVisible;
        const nextBatch = Math.min(PAGE_SIZE, remaining);
        loadMoreMobile.innerHTML = `<button type="button" class="rm-loadmore-btn" id="rm-loadmore-btn">Load More (${nextBatch} of ${remaining} left)</button>`;
        document.getElementById("rm-loadmore-btn").addEventListener("click", () => {
          mobileVisible += PAGE_SIZE;
          render();
        });
      } else {
        loadMoreMobile.innerHTML = "";
      }
      if (pagerDesktop) pagerDesktop.innerHTML = "";
    } else {
      const start = (currentPage - 1) * PAGE_SIZE;
      const slice = list.slice(start, start + PAGE_SIZE);
      grid.innerHTML = slice.map(royalCardHTML).join("");
      if (loadMoreMobile) loadMoreMobile.innerHTML = "";

      if (totalPages > 1 && pagerDesktop) {
        let btns = `<button type="button" class="rm-page-btn" ${currentPage === 1 ? "disabled" : ""} data-page="${currentPage - 1}">&lsaquo;</button>`;
        for (let i = 1; i <= totalPages; i++) {
          btns += `<button type="button" class="rm-page-btn ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
        }
        btns += `<button type="button" class="rm-page-btn" ${currentPage === totalPages ? "disabled" : ""} data-page="${currentPage + 1}">&rsaquo;</button>`;
        pagerDesktop.innerHTML = btns;
        pagerDesktop.querySelectorAll(".rm-page-btn[data-page]").forEach(btn => {
          btn.addEventListener("click", () => {
            const p = Number(btn.dataset.page);
            if (p >= 1 && p <= totalPages && p !== currentPage) {
              currentPage = p;
              render();
              grid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          });
        });
      } else if (pagerDesktop) {
        pagerDesktop.innerHTML = "";
      }
    }
  }

  if (searchEl) {
    searchEl.addEventListener("input", () => {
      currentPage = 1;
      mobileVisible = PAGE_SIZE;
      render();
    });
  }

  window.addEventListener("resize", render);
  render();
  loadRoyalSheetProducts().then(render);
  if (typeof updateCartCount === "function") updateCartCount();
  if (typeof updateCopyrightYear === "function") updateCopyrightYear();
}

const ROYAL_CAT_PAGE_MAP = {
  covers: "covers.html",
  earbuds: "earbuds.html",
  earbands: "earbands.html",
  watches: "watches.html",
  chargers: "chargers.html",
  other: "other-tech.html"
};

function initHeaderSearchSuggestions() {
  const input = document.getElementById("rm-search-input");
  if (!input || input.dataset.searchBound === "1") return;
  input.dataset.searchBound = "1";

  const wrap = input.closest(".rm-search-wrap");
  if (!wrap) return;

  let dropdown = wrap.querySelector(".rm-search-dropdown");
  if (!dropdown) {
    dropdown = document.createElement("div");
    dropdown.className = "rm-search-dropdown";
    wrap.appendChild(dropdown);
  }

  function renderSuggestions() {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      dropdown.classList.remove("open");
      dropdown.innerHTML = "";
      return;
    }

    const matches = ROYAL_CATALOG.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      dropdown.innerHTML = `<div class="rm-search-empty">No products found for "<strong>${input.value.trim().replace(/</g, "&lt;")}</strong>"</div>`;
      dropdown.classList.add("open");
      return;
    }

    const itemsHTML = matches.slice(0, 6).map(p => {
      return `
        <a href="product.html?id=${encodeURIComponent(p.id)}" class="rm-search-item">
          <img src="${p.image}" alt="${p.name}" />
          <div class="rm-search-item-info">
            <div class="rm-search-item-name">${p.name}</div>
            <div class="rm-search-item-meta">${p.brand} &middot; ${p.category}</div>
          </div>
          <div class="rm-search-item-price">&#8377;${p.price.toLocaleString("en-IN")}</div>
        </a>`;
    }).join("");

    const viewAllHTML = `<a href="shop.html?search=${encodeURIComponent(input.value.trim())}" class="rm-search-all-link">View all ${matches.length} result${matches.length === 1 ? "" : "s"} &rarr;</a>`;
    dropdown.innerHTML = itemsHTML + viewAllHTML;
    dropdown.classList.add("open");
  }

  input.addEventListener("input", renderSuggestions);
  input.addEventListener("focus", () => {
    loadRoyalSheetProducts().then(renderSuggestions);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const q = input.value.trim();
      if (q) {
        e.preventDefault();
        window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
      }
    } else if (e.key === "Escape") {
      dropdown.classList.remove("open");
    }
  });

  document.addEventListener("click", (e) => {
    if (!wrap.contains(e.target)) {
      dropdown.classList.remove("open");
    }
  });
}

document.addEventListener("DOMContentLoaded", initHeaderSearchSuggestions);
