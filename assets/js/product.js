document.addEventListener("DOMContentLoaded", async () => {
    // Parse URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    // Ensure products list is initialized
    await loadProducts();

    const product = getProductById(productId) || (products && products[0]);

    if (product) {
        document.getElementById('product-container').style.display = 'block';

        // Update document title
        document.title = `${product.name} | Royal Accessories`;

        // Populate static details
        document.getElementById('product-name').textContent = product.name;
        document.getElementById('product-category').textContent = (product.category || "accessory collection").toUpperCase();
        document.getElementById('product-description').textContent = product.description;

        const subtextEl = document.getElementById('product-subtext');
        if (subtextEl) {
            subtextEl.textContent = product.subCategory || "Rich, Long Lasting & Alcohol-Free";
        }

        // Setup Gallery Images & Amazon-style Horizontal Bottom Thumbnails
        const imgEl = document.getElementById('product-img');
        const thumbsWrapper = document.getElementById('gallery-thumbs-wrapper');
        const thumbsTrack = document.getElementById('gallery-thumbs-track');
        const btnArrowLeft = document.getElementById('thumb-arrow-left');
        const btnArrowRight = document.getElementById('thumb-arrow-right');
        const btnFullView = document.getElementById('btn-fullview-link');
        const btnShare = document.getElementById('gallery-share-btn');

        const galleryImages = (product.images && product.images.length > 0)
            ? product.images
            : (product.imageUrl ? [product.imageUrl] : ['assets/images/cat-covers.jpg']);

        let currentImageIndex = 0;

        const updateMainImage = (index) => {
            if (index < 0 || index >= galleryImages.length) return;
            currentImageIndex = index;
            if (imgEl) {
                imgEl.src = galleryImages[currentImageIndex];
                imgEl.alt = `${product.name} - View ${currentImageIndex + 1}`;
            }

            // Update active state in thumbnail strip
            if (thumbsTrack) {
                const thumbItems = thumbsTrack.querySelectorAll('.gallery-thumb-item');
                thumbItems.forEach((thumb, idx) => {
                    if (idx === currentImageIndex) {
                        thumb.classList.add('active');
                        thumb.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
                    } else {
                        thumb.classList.remove('active');
                    }
                });
            }
        };

        if (imgEl) {
            imgEl.referrerPolicy = "no-referrer";
            imgEl.onerror = function () {
                this.onerror = null;
                this.src = 'assets/images/cat-covers.jpg';
            };
            imgEl.src = galleryImages[0];
            imgEl.alt = product.name;

            // Clicking main image also triggers full view lightbox
            imgEl.addEventListener('click', () => openLightbox(galleryImages[currentImageIndex]));
        }

        // Full view modal lightbox
        const openLightbox = (src) => {
            let modal = document.getElementById('image-lightbox-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'image-lightbox-modal';
                modal.className = 'image-lightbox-modal';
                modal.innerHTML = `
                    <button type="button" class="image-lightbox-close" aria-label="Close">&times;</button>
                    <div class="image-lightbox-content">
                        <img id="lightbox-full-img" src="" alt="Full view">
                    </div>
                `;
                document.body.appendChild(modal);

                modal.querySelector('.image-lightbox-close').addEventListener('click', () => {
                    modal.classList.remove('show');
                });
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) modal.classList.remove('show');
                });
            }
            const fullImg = document.getElementById('lightbox-full-img');
            if (fullImg) fullImg.src = src;
            modal.classList.add('show');
        };

        if (btnFullView) {
            btnFullView.addEventListener('click', () => {
                openLightbox(galleryImages[currentImageIndex]);
            });
        }

        // Native share or copy link
        if (btnShare) {
            btnShare.addEventListener('click', async () => {
                if (navigator.share) {
                    try {
                        await navigator.share({
                            title: product.name,
                            text: `Check out ${product.name} at Royal Accessories`,
                            url: window.location.href
                        });
                    } catch (e) { }
                } else if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Product link copied to clipboard!");
                }
            });
        }

        // Render thumbnails if multiple images exist, or hide arrows if single image
        if (thumbsWrapper && thumbsTrack) {
            if (galleryImages.length > 1) {
                thumbsWrapper.style.display = 'flex';
                thumbsTrack.innerHTML = '';

                galleryImages.forEach((imgUrl, idx) => {
                    const thumbBtn = document.createElement('button');
                    thumbBtn.type = 'button';
                    thumbBtn.className = `gallery-thumb-item ${idx === 0 ? 'active' : ''}`;
                    thumbBtn.setAttribute('aria-label', `Thumbnail image ${idx + 1}`);

                    const thumbImg = document.createElement('img');
                    thumbImg.src = imgUrl;
                    thumbImg.alt = `${product.name} thumb ${idx + 1}`;
                    thumbImg.referrerPolicy = "no-referrer";
                    thumbImg.onerror = function () {
                        this.onerror = null;
                        this.src = 'assets/images/cat-covers.jpg';
                    };

                    thumbBtn.appendChild(thumbImg);

                    // Click or hover to switch main image (Amazon style)
                    thumbBtn.addEventListener('click', () => updateMainImage(idx));
                    thumbBtn.addEventListener('mouseenter', () => updateMainImage(idx));

                    thumbsTrack.appendChild(thumbBtn);
                });

                // Arrow controls (Left / Right)
                if (btnArrowLeft) {
                    btnArrowLeft.addEventListener('click', () => {
                        const nextIdx = currentImageIndex > 0 ? currentImageIndex - 1 : galleryImages.length - 1;
                        updateMainImage(nextIdx);
                    });
                }

                if (btnArrowRight) {
                    btnArrowRight.addEventListener('click', () => {
                        const nextIdx = currentImageIndex < galleryImages.length - 1 ? currentImageIndex + 1 : 0;
                        updateMainImage(nextIdx);
                    });
                }
            } else {
                thumbsWrapper.style.display = 'none';
            }
        }

        // Populate variations pill buttons
        const pillsContainer = document.getElementById('product-variation-pills');
        const comboPillsContainer = document.getElementById('product-combo-pills');
        const qtyInput = document.getElementById('product-qty');
        const btnMinus = document.getElementById('btn-qty-minus');
        const btnPlus = document.getElementById('btn-qty-plus');
        let selectedVariation = (product.variations && product.variations.length > 0) ? product.variations[0] : { id: "3ml", name: "3ml", price: 99 };

        const updateDisplayedPriceAndCombo = () => {
            const qty = Math.min(20, Math.max(1, parseInt(qtyInput.value, 10) || 1));
            qtyInput.value = qty;
            const total = typeof getTieredLineTotal === 'function'
                ? getTieredLineTotal(selectedVariation, qty)
                : (selectedVariation.price || 99) * qty;
            document.getElementById('product-price').textContent = `₹${total}`;

            if (comboPillsContainer) {
                comboPillsContainer.querySelectorAll('.pill-size-btn').forEach(b => {
                    const comboQty = parseInt(b.dataset.qty, 10);
                    b.classList.toggle('active', comboQty === qty);
                });
            }
        };

        const renderComboPills = () => {
            if (!comboPillsContainer) return;
            comboPillsContainer.innerHTML = '';
            const combos = [
                { qty: 1, label: 'Single (1)', price: getTieredLineTotal(selectedVariation, 1) },
                { qty: 2, label: '2 Combo', price: getTieredLineTotal(selectedVariation, 2) },
                { qty: 3, label: '3 Combo', price: getTieredLineTotal(selectedVariation, 3) }
            ];
            combos.forEach(c => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'pill-size-btn';
                btn.textContent = `${c.label} - ₹${c.price}`;
                btn.dataset.qty = c.qty;
                btn.addEventListener('click', () => {
                    qtyInput.value = c.qty;
                    updateDisplayedPriceAndCombo();
                });
                comboPillsContainer.appendChild(btn);
            });
            updateDisplayedPriceAndCombo();
        };

        if (pillsContainer && product.variations && product.variations.length > 0) {
            pillsContainer.innerHTML = '';

            product.variations.forEach((variation, index) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `pill-size-btn ${index === 0 ? 'active' : ''}`;
                btn.textContent = `${variation.name} - ₹${variation.price}`;
                btn.dataset.id = variation.id;

                // Set initial
                if (index === 0) {
                    selectedVariation = variation;
                }

                // Click handler
                btn.addEventListener('click', () => {
                    pillsContainer.querySelectorAll('.pill-size-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    selectedVariation = variation;
                    renderComboPills();
                });

                pillsContainer.appendChild(btn);
            });
            renderComboPills();
        } else {
            document.getElementById('product-price').textContent = `₹99`;
        }

        // Handle Quantity Controls (1 to 20 max)
        btnMinus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            if (val > 1) {
                qtyInput.value = val - 1;
                updateDisplayedPriceAndCombo();
            }
        });

        btnPlus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            if (val < 20) {
                qtyInput.value = val + 1;
                updateDisplayedPriceAndCombo();
            }
        });

        // Add to Cart Logic
        const btnAddCart = document.getElementById('btn-add-cart');
        if (btnAddCart) {
            btnAddCart.addEventListener('click', () => {
                const qty = parseInt(qtyInput.value) || 1;
                addToCartWithQty(product.id, selectedVariation.id, qty);
            });
        }

    } else {
        document.getElementById('product-not-found').style.display = 'block';
    }
});
