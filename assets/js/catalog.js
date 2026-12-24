// Shared Royal Accessories catalog & helpers for index, shop, and category pages
const WA_NUMBER = "919096594568";

const ROYAL_CATALOG = [
  { id: "p1", brand: "SPIGEN", name: "Spigen Ultra Hybrid Clear Case — iPhone 15", category: "covers", price: 1299, mrp: 2499, discount: "48% OFF", rating: "4.5", reviews: "1284", image: "assets/images/prod-clear-case.jpg", deal: false, best: true },
  { id: "p2", brand: "RINGKE", name: "Silicone Protective Case — Combo Pack", category: "covers", price: 899, mrp: 1699, discount: "47% OFF", rating: "4.3", reviews: "2040", image: "assets/images/cat-covers.jpg", deal: true, best: false },
  { id: "p3", brand: "BOAT", name: "boAt Airdopes 191G ANC Earbuds", category: "earbuds", price: 1799, mrp: 3990, discount: "55% OFF", rating: "4.3", reviews: "3120", image: "assets/images/prod-white-earbuds.jpg", deal: false, best: true },
  { id: "p4", brand: "NOISE", name: "Noise Buds VS104 TWS Earbuds", category: "earbuds", price: 1299, mrp: 2999, discount: "57% OFF", rating: "4.1", reviews: "5891", image: "assets/images/prod-black-earbuds.jpg", deal: true, best: false },
  { id: "p5", brand: "ONEPLUS", name: "OnePlus Buds 3 Wireless Earbuds", category: "earbuds", price: 3499, mrp: 5499, discount: "36% OFF", rating: "4.6", reviews: "741", image: "assets/images/cat-earbuds.jpg", deal: false, best: false },
  { id: "p6", brand: "BOAT", name: "boAt Rockerz 255 Pro+ Neckband", category: "earbands", price: 899, mrp: 1990, discount: "55% OFF", rating: "4.2", reviews: "4120", image: "assets/images/cat-earbands.jpg", deal: false, best: true },
  { id: "p7", brand: "REALME", name: "realme Buds Wireless 3 Neckband", category: "earbands", price: 1299, mrp: 2499, discount: "48% OFF", rating: "4.3", reviews: "1870", image: "assets/images/cat-earbands.jpg", deal: true, best: false },
  { id: "p8", brand: "NOISE", name: "Noise ColorFit Pro 5 AMOLED Smart Watch", category: "watches", price: 1899, mrp: 4999, discount: "62% OFF", rating: "4.4", reviews: "9210", image: "assets/images/hero-smartwatch.jpg", deal: false, best: true },
  { id: "p9", brand: "BOAT", name: "boAt Wave Sigma Rugged Smart Watch", category: "watches", price: 2199, mrp: 5999, discount: "63% OFF", rating: "4.3", reviews: "1304", image: "assets/images/prod-rugged-watch.jpg", deal: false, best: false },
  { id: "p10", brand: "ANKER", name: "Anker 65W GaN Fast Charger", category: "chargers", price: 2499, mrp: 3999, discount: "38% OFF", rating: "4.6", reviews: "3380", image: "assets/images/cat-chargers.jpg", deal: false, best: true },
  { id: "p11", brand: "PORTRONICS", name: "Portronics 15W Wireless Charging Pad", category: "other", price: 1099, mrp: 1999, discount: "45% OFF", rating: "4.2", reviews: "2785", image: "assets/images/prod-wireless-pad.jpg", deal: true, best: false },
  { id: "p12", brand: "ROYAL", name: "Ultra Clear MagSafe Bumper Case", category: "covers", price: 799, mrp: 1499, discount: "47% OFF", rating: "4.4", reviews: "910", image: "assets/images/prod-clear-case.jpg", deal: false, best: false }
];

function waOrderLink(p) {
  const msg = `Hi Royal Accessories, I want to order: ${p.name} (₹${p.price.toLocaleString("en-IN")}). Please share delivery details.`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function royalCardHTML(p) {
  return `
    <article class="rm-prod-card">
      <div class="rm-prod-img-box">
        <span class="rm-discount-badge">${p.discount}</span>
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
      </div>
      <div class="rm-prod-body">
        <div class="rm-prod-brand">${p.brand}</div>
        <h3 class="rm-prod-title">${p.name}</h3>
        <div class="rm-prod-rating"><span class="rm-rating-pill">${p.rating} &#9733;</span> <span>(${p.reviews})</span></div>
        <div class="rm-prod-price-row">
          <span class="rm-price-now">₹${p.price.toLocaleString("en-IN")}</span>
          <span class="rm-price-mrp">₹${p.mrp.toLocaleString("en-IN")}</span>
        </div>
        <a href="${waOrderLink(p)}" target="_blank" rel="noopener" class="rm-card-wa-btn">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
            stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
          <span>Order on WhatsApp</span>
        </a>
      </div>
    </article>`;
}

function initRoyalCategoryPage(defaultCat) {
  const grid = document.getElementById("page-products-grid");
  const countEl = document.getElementById("page-product-count");
  const searchEl = document.getElementById("rm-search-input");
  let activeCat = defaultCat || "all";

  function render() {
    const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
    const list = ROYAL_CATALOG.filter(p => {
      const mCat = activeCat === "all" || p.category === activeCat;
      const mQ = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return mCat && mQ;
    });
    if (countEl) countEl.textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
    if (grid) {
      grid.innerHTML = list.length
        ? list.map(royalCardHTML).join("")
        : `<p style="grid-column:1/-1;color:#64748b;padding:24px 0;">No products found matching your search.</p>`;
    }
  }

  if (searchEl) searchEl.addEventListener("input", render);
  render();
  if (typeof updateCartCount === "function") updateCartCount();
  if (typeof updateCopyrightYear === "function") updateCopyrightYear();
}
