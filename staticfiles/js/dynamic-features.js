// Agribids - Dynamic Features JavaScript

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dynamic features
    initializeDynamicFeatures();
});

// Main initialization function for dynamic features
function initializeDynamicFeatures() {
    const currentPage = getCurrentPage();

    switch(currentPage) {
        case 'product-detail':
            initializeProductDetailPage();
            break;
        case 'service-detail':
            initializeServiceDetailPage();
            break;
        case 'checkout':
            initializeCheckoutPage();
            break;
        case 'login':
            // Login page is already handled by auth-components.js
            break;
    }

    // Add click event listeners to product images for product detail page navigation
    addProductImageEventListeners();

    // Add event listeners for Order Now buttons to redirect to checkout
    addOrderNowEventListeners();

    // Initialize any auth components that might be on the page
    // This allows auth components to be used on any page, not just the login page
    if (typeof initializeAuthComponents === 'function') {
        initializeAuthComponents();
    }
}

// Add click event listeners to product images
function addProductImageEventListeners() {
    const productImages = document.querySelectorAll('.product-image');
    productImages.forEach(image => {
        image.addEventListener('click', function() {
            // Find the product ID from the parent element
            const productCard = this.closest('.product-card');
            if (productCard) {
                const addToCartBtn = productCard.querySelector('.add-to-cart-btn');
                if (addToCartBtn) {
                    const productId = parseInt(addToCartBtn.getAttribute('data-product-id'));
                    navigateToProductDetail(productId);
                }
            }
        });
    });
}

// Add event listeners for Order Now buttons
function addOrderNowEventListeners() {
    // Override existing Order Now buttons to redirect to checkout
    const orderNowButtons = document.querySelectorAll('.order-now-btn');
    orderNowButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const productId = parseInt(this.getAttribute('data-product-id'));
            const product = products.find(p => p.id === productId);
            
            if (product) {
                // Add to cart first
                addToCart(productId);
                
                // Navigate to checkout
                window.location.href = 'checkout.html';
            }
        }, true);
    });
}

// Navigate to product detail page
function navigateToProductDetail(productId) {
    // Store the product ID in sessionStorage
    sessionStorage.setItem('selectedProductId', productId);
    
    // Navigate to product detail page
    window.location.href = 'product-detail.html';
}

// Navigate to service detail page
function navigateToServiceDetail(serviceId) {
    // Also store for fallback
    sessionStorage.setItem('selectedServiceId', serviceId);
    window.location.href = `service-detail.html?id=${serviceId}`;
}

// Initialize Product Detail Page
function initializeProductDetailPage() {
    // Get product ID from sessionStorage
    const productId = parseInt(sessionStorage.getItem('selectedProductId'));
    
    if (!productId) {
        // If no product ID, redirect to crops page
        window.location.href = 'crops.html';
        return;
    }
    
    // Find the product
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        // If product not found, redirect to crops page
        window.location.href = 'crops.html';
        return;
    }
    
    // Update page title
    document.title = `${product.name} - Agribids`;
    
    // Update breadcrumb
    const breadcrumb = document.getElementById('product-breadcrumb');
    if (breadcrumb) {
        breadcrumb.textContent = product.name;
    }
    
    // Populate product details
    populateProductDetails(product);

    // Remove 'Seller Information' heading if present
    try {
        const container = document.querySelector('.seller-info');
        const heading = container ? container.querySelector('h5') : null;
        if (heading && /seller information/i.test(heading.textContent)) heading.remove();
    } catch {}

    // Create image gallery
    createProductGallery(product);
    
    // Add event listeners for product actions
    addProductDetailEventListeners(product);

    // Reviews
    renderProductReviews(product.id);

    // Load related products
    loadRelatedProducts(product);
}

// Populate product details
function populateProductDetails(product) {
    // Set product name
    const productName = document.getElementById('product-name');
    if (productName) {
        productName.textContent = product.name;
    }
    
    // Set product prices
    const productPrice = document.getElementById('product-price');
    const productOriginalPrice = document.getElementById('product-original-price');
    const productDiscount = document.getElementById('product-discount');
    
    if (productPrice) {
        productPrice.textContent = `Rs. ${product.discountedPrice.toLocaleString()}`;
    }
    
    if (productOriginalPrice) {
        productOriginalPrice.textContent = `Rs. ${product.originalPrice.toLocaleString()}`;
    }
    
    if (productDiscount) {
        const discountPercentage = Math.round((1 - (product.discountedPrice / product.originalPrice)) * 100);
        productDiscount.textContent = `${discountPercentage}% OFF`;
    }
    
    // Set product description
    const productDescription = document.getElementById('product-description');
    if (productDescription) {
        productDescription.textContent = product.description;
    }
    
    // Set full product description
    const productFullDescription = document.getElementById('product-full-description');
    if (productFullDescription) {
        // Generate a longer description for the details tab
        productFullDescription.innerHTML = `
            <p>${product.description}</p>
            <p>This premium quality ${product.name.toLowerCase()} is sourced directly from the farmer, ensuring freshness and quality. Each ${product.unit.toLowerCase()} is carefully selected to meet our high standards.</p>
            <p>Grown in the fertile lands of ${product.seller.province}, this product represents the best of Pakistani agriculture.</p>
        `;
    }
    
    // Set product specifications
    const productSpecifications = document.getElementById('product-specifications');
    if (productSpecifications) {
        productSpecifications.innerHTML = `
            <tr>
                <td>Product</td>
                <td>${product.name}</td>
            </tr>
            <tr>
                <td>Unit</td>
                <td>${product.unit}</td>
            </tr>
            <tr>
                <td>Origin</td>
                <td>${product.seller.city}, ${product.seller.province}</td>
            </tr>
            <tr>
                <td>Availability</td>
                <td>${product.inStock ? '<span class="text-success">In Stock</span>' : '<span class="text-danger">Out of Stock</span>'}</td>
            </tr>
        `;
    }
    
    // Set seller information
    const sellerName = document.getElementById('seller-name');
    const sellerLocation = document.getElementById('seller-location');
    const sellerImage = document.getElementById('seller-image');
    
    if (sellerName) {
        if (typeof getDisplaySellerLabel === 'function') {
            // Use 'product-detail-seller' context to ensure shorter display
            sellerName.textContent = getDisplaySellerLabel(product.seller.name, 'product-detail-seller');
        } else {
            sellerName.textContent = getBusinessNameForSeller(product.seller.name);
        }
    }
    
    if (sellerLocation) {
        if (typeof getSellerLocation === 'function') {
            const loc = getSellerLocation(product.seller.name);
            sellerLocation.textContent = loc || `${product.seller.city}, ${product.seller.province}`;
        } else {
            sellerLocation.textContent = `${product.seller.city}, ${product.seller.province}`;
        }
    }
    
    if (sellerImage) {
        sellerImage.src = product.seller.image;
        sellerImage.alt = product.seller.name;
        sellerImage.classList.add('seller-avatar');
        sellerImage.setAttribute('data-seller-name', product.seller.name);
        sellerImage.style.cursor = 'pointer';
        sellerImage.addEventListener('click', function() {
            navigateToSellerProfile(product.seller.name);
        });
    }
}

// Create product image gallery
function createProductGallery(product) {
    const carouselInner = document.getElementById('product-carousel-inner');
    const thumbnails = document.getElementById('product-thumbnails');
    
    if (!carouselInner || !thumbnails) return;
    
    // Clear existing content
    carouselInner.innerHTML = '';
    thumbnails.innerHTML = '';
    
    // Create main product image
    const mainImage = document.createElement('div');
    mainImage.className = 'carousel-item active';
    mainImage.innerHTML = `
        <img src="${product.image}" class="d-block w-100" alt="${product.name}">
    `;
    carouselInner.appendChild(mainImage);
    
    // Create thumbnail for main image
    const mainThumbnail = document.createElement('div');
    mainThumbnail.className = 'col-3';
    mainThumbnail.innerHTML = `
        <img src="${product.image}" class="img-thumbnail active" alt="${product.name}" data-bs-target="#productCarousel" data-bs-slide-to="0">
    `;
    thumbnails.appendChild(mainThumbnail);
    
    // Generate additional images based on product ID (for demo purposes)
    const additionalImages = [
        `https://img.freepik.com/free-photo/agriculture-product-close-up-view_23-2149232931.jpg?w=740&t=st=1687${product.id}~exp=1687${product.id + 100}`,
        `https://img.freepik.com/free-photo/agriculture-product-packaging_23-2149232932.jpg?w=740&t=st=1687${product.id + 200}~exp=1687${product.id + 300}`,
        `https://img.freepik.com/free-photo/agriculture-product-quality-check_23-2149232933.jpg?w=740&t=st=1687${product.id + 400}~exp=1687${product.id + 500}`
    ];
    
    additionalImages.forEach((imgSrc, index) => {
        // Create carousel item
        const carouselItem = document.createElement('div');
        carouselItem.className = 'carousel-item';
        carouselItem.innerHTML = `
            <img src="${imgSrc}" class="d-block w-100" alt="${product.name} - Image ${index + 2}">
        `;
        carouselInner.appendChild(carouselItem);
        
        // Create thumbnail
        const thumbnail = document.createElement('div');
        thumbnail.className = 'col-3';
        thumbnail.innerHTML = `
            <img src="${imgSrc}" class="img-thumbnail" alt="${product.name} - Thumbnail ${index + 2}" data-bs-target="#productCarousel" data-bs-slide-to="${index + 1}">
        `;
        thumbnails.appendChild(thumbnail);
    });
    
    // Add click event listeners to thumbnails
    const thumbnailImages = thumbnails.querySelectorAll('.img-thumbnail');
    thumbnailImages.forEach((thumb, index) => {
        thumb.addEventListener('click', function() {
            // Remove active class from all thumbnails
            thumbnailImages.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked thumbnail
            this.classList.add('active');
            
            // Activate corresponding carousel item
            const carousel = new bootstrap.Carousel(document.getElementById('productCarousel'));
            carousel.to(index);
        });
    });
}

// Add event listeners for product detail page actions
function addProductDetailEventListeners(product) {
    // Quantity controls
    const decreaseQtyBtn = document.getElementById('decrease-qty');
    const increaseQtyBtn = document.getElementById('increase-qty');
    const quantityInput = document.getElementById('product-quantity');
    
    if (decreaseQtyBtn && increaseQtyBtn && quantityInput) {
        decreaseQtyBtn.addEventListener('click', function() {
            let qty = parseInt(quantityInput.value);
            if (qty > 1) {
                quantityInput.value = qty - 1;
            }
        });
        
        increaseQtyBtn.addEventListener('click', function() {
            let qty = parseInt(quantityInput.value);
            quantityInput.value = qty + 1;
        });
    }
    
    // We're not adding chat button here to avoid duplicates
    // Chat button is already added by the chat-system.js
    
    // Add to Cart button
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function() {
            const quantity = parseInt(quantityInput.value);
            
            // Add to cart with specified quantity
            addToCartWithQuantity(product.id, quantity);
        });
    }
    
    // Order Now button
    const orderNowBtn = document.getElementById('order-now-btn');
    if (orderNowBtn) {
        orderNowBtn.addEventListener('click', function() {
            const quantity = parseInt(quantityInput.value);
            
            // Add to cart with specified quantity
            addToCartWithQuantity(product.id, quantity);
            
            // Navigate to checkout
            window.location.href = 'checkout.html';
        });
    }
}

// Add to cart with specified quantity
function addToCartWithQuantity(productId, quantity) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Check if product already in cart
    const existingItem = cart.find(item => item.product.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            product: product,
            quantity: quantity
        });
    }
    
    // Save cart to localStorage
    saveCart();
    
    // Update cart count
    updateCartCount();
    
    // Show confirmation
    showToast(`${quantity} ${product.name} added to cart!`);
}

// Reviews storage helpers
function getProductReviews(productId) {
    try { return JSON.parse(localStorage.getItem('productReviews_' + productId) || '[]'); } catch { return []; }
}
function saveProductReviews(productId, reviews) {
    localStorage.setItem('productReviews_' + productId, JSON.stringify(reviews));
}
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#039;'}[m]); });
}
function starsHtml(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += `<i class="fas fa-star${i <= rating ? ' text-warning' : ' text-muted'}"></i>`;
    }
    return html;
}

// Render and handle product reviews section
function renderProductReviews(productId) {
    const container = document.getElementById('product-reviews');
    if (!container) return;

    const reviews = getProductReviews(productId);
    container.innerHTML = '';

    const actions = document.createElement('div');
    actions.className = 'mb-3';
    actions.innerHTML = '<button class="btn btn-outline-success btn-sm" id="write-review-btn"><i class="fas fa-pen me-1"></i>Write a Review</button>';
    container.appendChild(actions);

    const formWrap = document.createElement('div');
    formWrap.id = 'review-form-container';
    formWrap.className = 'card border-0 d-none';
    formWrap.innerHTML = `
        <div class="card-body p-3">
            <form id="review-form" novalidate>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-sm-4 col-12">
                        <input type="text" class="form-control form-control-sm" id="reviewer-name" placeholder="Your name" required>
                    </div>
                    <div class="col-sm-8 col-12">
                        <div class="d-flex align-items-center gap-1" id="review-rating" aria-label="Rating">
                            <i class="fas fa-star rating-star text-muted" data-value="1"></i>
                            <i class="fas fa-star rating-star text-muted" data-value="2"></i>
                            <i class="fas fa-star rating-star text-muted" data-value="3"></i>
                            <i class="fas fa-star rating-star text-muted" data-value="4"></i>
                            <i class="fas fa-star rating-star text-muted" data-value="5"></i>
                            <small class="ms-2 text-muted">Select stars</small>
                        </div>
                    </div>
                </div>
                <div class="mb-2">
                    <textarea class="form-control" id="review-text" rows="3" placeholder="Write your review..." required></textarea>
                </div>
                <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-success btn-sm">Submit</button>
                    <button type="button" class="btn btn-outline-secondary btn-sm" id="cancel-review-btn">Cancel</button>
                </div>
            </form>
        </div>`;
    container.appendChild(formWrap);

    // Reviews list
    const listWrap = document.createElement('div');
    if (!reviews.length) {
        const p = document.createElement('p');
        p.className = 'text-muted';
        p.textContent = 'No reviews yet.';
        container.appendChild(p);
    } else {
        const list = document.createElement('div');
        list.className = 'list-group';
        reviews.slice().reverse().forEach(r => {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            const dateStr = r.date ? new Date(r.date).toLocaleDateString() : '';
            item.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <strong>${escapeHtml(r.name || 'Anonymous')}</strong>
                    <span class="small">${starsHtml(Number(r.rating || 0))}</span>
                </div>
                <p class="mb-1">${escapeHtml(r.text || '')}</p>
                <small class="text-muted">${dateStr}</small>`;
            list.appendChild(item);
        });
        container.appendChild(list);
    }

    // Handlers
    const writeBtn = actions.querySelector('#write-review-btn');
    const ratingEl = formWrap.querySelector('#review-rating');
    const nameInput = formWrap.querySelector('#reviewer-name');
    const textInput = formWrap.querySelector('#review-text');
    const form = formWrap.querySelector('#review-form');
    const cancelBtn = formWrap.querySelector('#cancel-review-btn');

    let selectedRating = 0;

    function updateStars() {
        const stars = ratingEl.querySelectorAll('.rating-star');
        stars.forEach(star => {
            const val = Number(star.getAttribute('data-value'));
            star.classList.toggle('text-warning', val <= selectedRating);
            star.classList.toggle('text-muted', val > selectedRating);
        });
    }

    if (ratingEl) {
        ratingEl.addEventListener('click', function(e){
            const target = e.target.closest('.rating-star');
            if (!target) return;
            selectedRating = Number(target.getAttribute('data-value')) || 0;
            updateStars();
        });
    }

    if (writeBtn) {
        writeBtn.addEventListener('click', function(){
            formWrap.classList.remove('d-none');
            writeBtn.disabled = true;
            nameInput.focus();
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', function(){
            formWrap.classList.add('d-none');
            writeBtn.disabled = false;
        });
    }

    if (form) {
        form.addEventListener('submit', function(e){
            e.preventDefault();
            const name = nameInput.value.trim() || 'Anonymous';
            const text = textInput.value.trim();
            if (!text) return;
            const next = getProductReviews(productId);
            next.push({ name, text, rating: selectedRating, date: new Date().toISOString() });
            saveProductReviews(productId, next);
            renderProductReviews(productId);
        });
    }
}

// Load related products
function loadRelatedProducts(currentProduct) {
    const relatedProductsContainer = document.getElementById('related-products');
    if (!relatedProductsContainer) return;
    
    // Get 4 random products excluding current product
    const filteredProducts = products.filter(p => p.id !== currentProduct.id);
    const shuffled = [...filteredProducts].sort(() => 0.5 - Math.random());
    const relatedProducts = shuffled.slice(0, 4);
    
    // Render related products
    renderProducts(relatedProducts, 'related-products', 'related-products');
    
    // Add event listeners for product actions
    addProductEventListeners();
    
    // Re-add product image event listeners
    addProductImageEventListeners();
}

// Initialize Checkout Page
function initializeCheckoutPage() {
    // Render checkout items
    renderCheckoutItems();
    
    // Add event listeners for checkout actions
    addCheckoutEventListeners();
}

// Render checkout items
function renderCheckoutItems() {
    const checkoutItemsContainer = document.getElementById('checkout-items');
    if (!checkoutItemsContainer) return;
    
    // Clear existing content
    checkoutItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        checkoutItemsContainer.innerHTML = `
            <div class="text-center py-3">
                <p class="text-muted">Your cart is empty</p>
                <a href="crops.html" class="btn btn-outline-success">Browse Products</a>
            </div>
        `;
        return;
    }
    
    // Create checkout items
    cart.forEach(item => {
        const checkoutItem = document.createElement('div');
        checkoutItem.className = 'checkout-item d-flex justify-content-between align-items-center mb-3';
        
        checkoutItem.innerHTML = `
            <div class="d-flex align-items-center">
                <img src="${item.product.image}" alt="${item.product.name}" class="checkout-item-image me-3" width="50" height="50">
                <div>
                    <h6 class="mb-0">${item.product.name}</h6>
                    <small class="text-muted">${item.quantity} x Rs. ${item.product.discountedPrice.toLocaleString()}</small>
                </div>
            </div>
            <span>Rs. ${(item.product.discountedPrice * item.quantity).toLocaleString()}</span>
        `;
        
        checkoutItemsContainer.appendChild(checkoutItem);
    });
    
    // Add separator
    const separator = document.createElement('hr');
    checkoutItemsContainer.appendChild(separator);
    
    // Update checkout totals
    updateCheckoutTotals();
}

// Update checkout totals
function updateCheckoutTotals() {
    const subtotalElement = document.getElementById('checkout-subtotal');
    const shippingElement = document.getElementById('checkout-shipping');
    const discountElement = document.getElementById('checkout-discount');
    const totalElement = document.getElementById('checkout-total');
    const discountRow = document.getElementById('discount-row');
    
    if (!subtotalElement || !shippingElement || !totalElement) return;
    
    // Calculate subtotal
    const subtotal = cart.reduce((total, item) => {
        return total + (item.product.discountedPrice * item.quantity);
    }, 0);
    
    // Fixed shipping cost
    const shipping = cart.length > 0 ? 200 : 0;
    
    // Discount (initially 0)
    let discount = 0;
    
    // Calculate total
    const total = subtotal + shipping - discount;
    
    // Update display
    subtotalElement.textContent = `Rs. ${subtotal.toLocaleString()}`;
    shippingElement.textContent = `Rs. ${shipping.toLocaleString()}`;
    
    if (discountElement && discountRow) {
        if (discount > 0) {
            discountElement.textContent = `- Rs. ${discount.toLocaleString()}`;
            discountRow.style.display = 'flex';
        } else {
            discountRow.style.display = 'none';
        }
    }
    
    totalElement.textContent = `Rs. ${total.toLocaleString()}`;
}

// Add event listeners for checkout actions
function addCheckoutEventListeners() {
    // Apply coupon button
    const applyCouponBtn = document.getElementById('apply-coupon');
    const couponInput = document.getElementById('couponCode');
    const couponMessage = document.getElementById('coupon-message');
    
    if (applyCouponBtn && couponInput && couponMessage) {
        applyCouponBtn.addEventListener('click', function() {
            const couponCode = couponInput.value.trim();
            
            if (couponCode === '') {
                couponMessage.textContent = 'Please enter a coupon code';
                couponMessage.className = 'form-text text-danger';
                return;
            }
            
            // Demo coupon codes
            const validCoupons = {
                'WELCOME10': 10,
                'AGRI20': 20,
                'FARMER15': 15
            };
            
            if (validCoupons[couponCode]) {
                // Calculate discount
                const subtotal = cart.reduce((total, item) => {
                    return total + (item.product.discountedPrice * item.quantity);
                }, 0);
                
                const discountPercentage = validCoupons[couponCode];
                const discount = (subtotal * discountPercentage) / 100;
                
                // Update discount display
                const discountElement = document.getElementById('checkout-discount');
                const discountRow = document.getElementById('discount-row');
                
                if (discountElement && discountRow) {
                    discountElement.textContent = `- Rs. ${discount.toLocaleString()}`;
                    discountRow.style.display = 'flex';
                }
                
                // Update total
                const shippingElement = document.getElementById('checkout-shipping');
                const shipping = shippingElement ? parseInt(shippingElement.textContent.replace(/[^0-9]/g, '')) : 200;
                
                const totalElement = document.getElementById('checkout-total');
                if (totalElement) {
                    const total = subtotal + shipping - discount;
                    totalElement.textContent = `Rs. ${total.toLocaleString()}`;
                }
                
                // Show success message
                couponMessage.textContent = `${discountPercentage}% discount applied successfully!`;
                couponMessage.className = 'form-text text-success';
                
                // Disable coupon input and button
                couponInput.disabled = true;
                applyCouponBtn.disabled = true;
            } else {
                couponMessage.textContent = 'Invalid coupon code';
                couponMessage.className = 'form-text text-danger';
            }
        });
    }
    
    // Complete order button
    const completeOrderBtn = document.getElementById('complete-order-btn');
    const checkoutForm = document.getElementById('checkout-form');
    
    if (completeOrderBtn && checkoutForm) {
        completeOrderBtn.addEventListener('click', function() {
            if (!checkoutForm.checkValidity()) {
                checkoutForm.reportValidity();
                return;
            }

            // Snapshot cart before clearing
            const cartSnapshot = Array.isArray(cart) ? JSON.parse(JSON.stringify(cart)) : [];

            // Read customer info
            const fullName = document.getElementById('fullName')?.value || 'Customer';
            const phoneNumber = document.getElementById('phoneNumber')?.value || '';
            const email = document.getElementById('email')?.value || '';
            const province = document.getElementById('province')?.value || '';
            const city = document.getElementById('city')?.value || '';
            const address = document.getElementById('address')?.value || '';
            const landmark = document.getElementById('landmark')?.value || '';

            // Create order entries per cart item with initial status 'pending'
            const nowIso = new Date().toISOString();
            const stored = getStoredOrders();
            const newOrderIds = [];

            cartSnapshot.forEach(item => {
                const oid = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
                newOrderIds.push(oid);
                stored.push({
                    id: oid,
                    productName: item.product.name,
                    productImage: item.product.image,
                    sellerName: item.product.seller?.name || '',
                    customerName: fullName,
                    customerEmail: email,
                    quantity: `${item.quantity} ${item.product.unit || ''}`.trim(),
                    amount: item.product.discountedPrice * item.quantity,
                    status: 'pending',
                    date: nowIso,
                    details: {
                        deliveryAddress: `${address}, ${city}, ${province}`.replace(/,\s*,/g, ', ').trim(),
                        phoneNumber: phoneNumber,
                        specialInstructions: landmark
                    }
                });
            });

            saveStoredOrders(stored);
            broadcastOrdersUpdate();

            // Show confirmation with first order id
            const orderIdElement = document.getElementById('order-id');
            if (orderIdElement) orderIdElement.textContent = newOrderIds[0] || '';
            const confirmationModal = new bootstrap.Modal(document.getElementById('orderConfirmationModal'));
            confirmationModal.show();

            // Clear cart
            cart = [];
            saveCart();
            updateCartCount();
        });
    }
}

// Update cart page to connect to checkout
function updateCartPageCheckout() {
    // Override checkout button on cart page
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Navigate to checkout page
            window.location.href = 'checkout.html';
        });
    }
}

// Call updateCartPageCheckout when on cart page
if (getCurrentPage() === 'cart') {
    updateCartPageCheckout();
}

// Helpers for query params
function getQueryParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// Initialize Service Detail Page
function initializeServiceDetailPage() {
    const idFromQuery = parseInt(getQueryParam('id'));
    const serviceId = !isNaN(idFromQuery) ? idFromQuery : parseInt(sessionStorage.getItem('selectedServiceId'));

    if (!serviceId) {
        window.location.href = 'services.html';
        return;
    }

    const service = services.find(s => s.id === serviceId);
    if (!service) {
        window.location.href = 'services.html';
        return;
    }

    document.title = `${service.name} - Agribids`;
    const breadcrumb = document.getElementById('service-breadcrumb');
    if (breadcrumb) breadcrumb.textContent = service.name;

    const nameEl = document.getElementById('service-name');
    const imgEl = document.getElementById('service-image');
    const priceEl = document.getElementById('service-price');
    const unitEl = document.getElementById('service-price-unit');
    const descEl = document.getElementById('service-description');
    const providerEl = document.getElementById('service-provider');

    if (nameEl) nameEl.textContent = service.name;
    if (imgEl) { imgEl.src = service.image; imgEl.alt = service.name; }
    if (priceEl) priceEl.textContent = service.price > 0 ? `Rs. ${service.price.toLocaleString()}` : 'Contact for Price';
    if (unitEl) unitEl.textContent = service.priceUnit;
    if (descEl) descEl.textContent = service.description;
    if (providerEl) providerEl.textContent = service.provider;

    const contactBtn = document.getElementById('contact-service-btn');
    if (contactBtn) {
        contactBtn.setAttribute('href', 'tel:03079166755');
    }

    const relatedContainer = document.getElementById('related-services');
    if (relatedContainer) {
        const others = services.filter(s => s.id !== service.id).sort(() => 0.5 - Math.random()).slice(0, 6);
        renderServices(others, 'related-services');
    }
}

// Orders storage helpers for realtime sync
function getStoredOrders() {
    try { return JSON.parse(localStorage.getItem('agriOrders') || '[]'); } catch { return []; }
}
function saveStoredOrders(orders) {
    localStorage.setItem('agriOrders', JSON.stringify(orders));
}
function broadcastOrdersUpdate() {
    window.dispatchEvent(new CustomEvent('agri:ordersUpdated'));
    if ('BroadcastChannel' in window) {
        try { new BroadcastChannel('agriOrders').postMessage({ type: 'updated' }); } catch {}
    }
}

// Initialize dynamic features when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeDynamicFeatures();
});
