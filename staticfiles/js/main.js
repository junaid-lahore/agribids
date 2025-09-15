// Agribids - Main JavaScript File

/**
 * Helper function to dynamically load JavaScript files
 * @param {string} url - The URL of the script to load
 * @param {Function} callback - Optional callback function to execute after script loads
 */
function loadScript(url, callback) {
    const script = document.createElement('script');
    script.src = url;
    
    if (callback && typeof callback === 'function') {
        script.onload = callback;
    }

script.src = "/static/js/logo-animation.js";
document.head.appendChild(script);
}

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the website
    initializeWebsite();

    // Load logo animation script
    loadScript('js/logo-animation.js');

    // Check for user session if the function exists
    if (typeof window.checkUserSession === 'function') {
        window.checkUserSession();
    } else {
        // If auth-components.js is not loaded yet, load it dynamically
        loadScript('js/auth-components.js', function() {
            if (typeof window.checkUserSession === 'function') {
                window.checkUserSession();
            }
        });
    }

    // Final pass to fix any legacy-rendered seller labels
    try { fixLegacySellerLabels(); } catch {}
});

// Main initialization function
function initializeWebsite() {
    // Load cart from localStorage if available
    loadCart();

    // Seed seller profiles from products to ensure business names exist
    try { ensureProfilesFromProducts(); } catch {}

    // Update cart count in navbar
    updateCartCount();

    // Initialize page-specific functions based on current page
    const currentPage = getCurrentPage();

    switch(currentPage) {
        case 'index':
            initializeHomePage();
            break;
        case 'crops':
            initializeCropsPage();
            break;
        case 'services':
            initializeServicesPage();
            break;
        case 'cart':
            initializeCartPage();
            break;
        case 'login':
            initializeLoginPage();
            break;
        case 'product-detail':
            // Handled by dynamic-features.js
            break;
        case 'checkout':
            // Handled by dynamic-features.js
            break;
    }
}

// Get current page name from URL
function getCurrentPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop().split('.')[0];
    return page || 'index';
}

// Seller helpers
function getSellerKey(name) {
    return (name || '').toLowerCase().trim();
}
function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; }
}
function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function getFollowersCount(name) {
    const key = getSellerKey(name);
    const map = readJson('sellerFollowers', {});
    return Number(map[key] || 0);
}
function getSellerProfileByName(name) {
    const key = getSellerKey(name);
    const profiles = readJson('sellerProfiles', {});
    const anyProduct = (Array.isArray(products) ? products.find(p => (p.seller?.name || '').toLowerCase() === key) : null);

    if (!profiles[key]) {
        profiles[key] = {
            sellerKey: key,
            sellerName: name,
            businessName: `${name} Farm`,
            bio: anyProduct ? `We are ${name} from ${anyProduct.seller.city}, ${anyProduct.seller.province}, offering quality produce.` : `Welcome to ${name} Farm!`,
            followers: getFollowersCount(name),
            image: anyProduct?.seller?.image || '',
            city: anyProduct?.seller?.city || '',
            province: anyProduct?.seller?.province || ''
        };
        writeJson('sellerProfiles', profiles);
    } else {
        // Normalize existing record to ensure required fields exist
        const prof = profiles[key];
        let changed = false;
        if (!prof.businessName || !String(prof.businessName).trim()) { prof.businessName = `${name} Farm`; changed = true; }
        if (anyProduct) {
            if (!prof.city && anyProduct.seller?.city) { prof.city = anyProduct.seller.city; changed = true; }
            if (!prof.province && anyProduct.seller?.province) { prof.province = anyProduct.seller.province; changed = true; }
            if (!prof.image && anyProduct.seller?.image) { prof.image = anyProduct.seller.image; changed = true; }
        }
        if (changed) writeJson('sellerProfiles', profiles);
    }
    return profiles[key];
}
function getSellerLocation(name) {
    const prof = getSellerProfileByName(name) || {};
    const city = (prof.city || '').trim();
    const province = (prof.province || '').trim();
    const both = [city, province].filter(Boolean).join(', ');
    return both;
}
function getBusinessNameForSeller(name) {
    const prof = getSellerProfileByName(name);
    return (prof.businessName && prof.businessName.trim()) ? prof.businessName : name;
}

// Calculate discount percentage
function calculateDiscountPercentage(originalPrice, discountedPrice) {
    if (!originalPrice || !discountedPrice || originalPrice <= discountedPrice) {
        return 0;
    }
    const discount = ((originalPrice - discountedPrice) / originalPrice) * 100;
    return Math.round(discount);
}
function getDisplaySellerLabel(name, context = '') {
    const business = getBusinessNameForSeller(name);
    const personal = name || '';
    const page = (typeof getCurrentPage === 'function') ? getCurrentPage() : '';

    // Show full label only on seller profile pages, but not in product detail seller info or related products
    if (page === 'seller-profile' && context !== 'related-products') {
        if (business && business.trim() && business.trim().toLowerCase() !== personal.trim().toLowerCase()) {
            return `${personal} Owner Of ${business}`;
        }
        return business || personal;
    }
    // Everywhere else (lists, cards, related products, product detail seller info, etc.) show just the seller's name
    return personal || business;
}
function navigateToSellerProfile(name) {
    const key = getSellerKey(name);
    sessionStorage.setItem('selectedSellerName', name);
    window.location.href = `seller-profile.html?seller=${encodeURIComponent(key)}`;
}
function addSellerProfileLinkListeners(context=document) {
    const avatars = context.querySelectorAll('.seller-info .seller-avatar');
    const names = context.querySelectorAll('.seller-info .seller-name');
    [...avatars, ...names].forEach(el => {
        el.style.cursor = 'pointer';
        el.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const sellerName = this.getAttribute('data-seller-name') || this.textContent;
            if (sellerName) navigateToSellerProfile(sellerName);
        });
    });
}

// Home Page Initialization
function initializeHomePage() {
    // Load featured products (first 10)
    const featuredProducts = products.slice(0, 10);
    renderProducts(featuredProducts, 'products-container');

    // Load featured services (first 6)
    const featuredServices = services.slice(0, 6);
    renderServices(featuredServices, 'services-container');

    // Add event listeners for product actions
    addProductEventListeners();
    // Ensure any legacy markup shows business names
    fixLegacySellerLabels();
}

// Crops Page Initialization
function initializeCropsPage() {
    // Load all products
    renderProducts(products, 'all-products-container');

    // Add event listeners for product actions
    addProductEventListeners();
    // Ensure any legacy markup shows business names
    fixLegacySellerLabels();

    // Initialize search functionality
    initializeSearch('search-products', products, renderProducts, 'all-products-container');
}

// Services Page Initialization
function initializeServicesPage() {
    // Load all services
    renderServices(services, 'all-services-container');

    // Initialize search functionality
    initializeSearch('search-services', services, renderServices, 'all-services-container');
}

// Cart Page Initialization
function initializeCartPage() {
    // Render cart items
    renderCartItems();
    
    // Load related products (random selection)
    const randomProducts = getRandomProducts(4);
    renderProducts(randomProducts, 'related-products');
    
    // Add event listeners for product actions
    addProductEventListeners();
}

// Login Page Initialization
function initializeLoginPage() {
    // Add form submission handlers
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // In a real app, this would send data to a server
            alert('Login functionality would be implemented with a backend.');
        });
    }
    
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // In a real app, this would send data to a server
            alert('Signup functionality would be implemented with a backend.');
        });
    }
}

// Render products to specified container
function renderProducts(productsList, containerId, context = '') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    productsList.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'col-md-6 col-lg-3 mb-4';

        const discountPercentage = calculateDiscountPercentage(product.originalPrice, product.discountedPrice);
        const discountTag = discountPercentage > 0 ? `<div class="discount-tag">${discountPercentage}% OFF</div>` : '';

        productCard.innerHTML = `
            <div class="card product-card shadow-sm">
                <div style="position: relative;">
                    <img src="${product.image}" class="card-img-top product-image" alt="${product.name}" data-product-id="${product.id}">
                    ${discountTag}
                </div>
                <div class="card-body">
                    <h5 class="card-title">${product.name}</h5>
                    <div class="product-price">
                        ${product.originalPrice !== product.discountedPrice ? `<span class="original-price">Rs. ${product.originalPrice.toLocaleString()}</span>` : ''}
                        <span class="discounted-price">Rs. ${product.discountedPrice.toLocaleString()}</span>
                    </div>
                    <div class="seller-info">
                        <img src="${product.seller.image}" alt="${product.seller.name}" class="seller-avatar" data-seller-name="${product.seller.name}">
                        <div>
                            <span class="seller-name" data-seller-name="${product.seller.name}">${getDisplaySellerLabel(product.seller.name, context)}</span>
                            <br>
                            <small class="text-muted">${getSellerLocation(product.seller.name) || (product.seller.province + ', ' + product.seller.city)}</small>
                        </div>
                    </div>
                    <div class="btn-group">
                        <button class="btn btn-outline-success add-to-cart-btn" data-product-id="${product.id}">
                            <i class="fas fa-cart-plus"></i>
                            <span class="d-none d-sm-inline"> Add to Cart</span>
                        </button>
                        <button class="btn btn-outline-primary chat-btn" data-product-id="${product.id}" data-seller-name="${product.seller.name}">
                            <i class="fas fa-comments"></i>
                            <span class="d-none d-sm-inline"> Chat</span>
                        </button>
                        <button class="btn btn-success order-now-btn" data-product-id="${product.id}">
                            <i class="fas fa-bolt"></i>
                            <span class="d-none d-sm-inline"> Order</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.appendChild(productCard);
    });

    // Add event listeners for product images to navigate to product detail page
    addProductImageListeners();
    // Add seller profile navigation listeners
    addSellerProfileLinkListeners(container);
    // Ensure business labels reflect latest profiles
    updateVisibleBusinessNames(container, context);
    // Final pass for any legacy cards without our data attributes
    fixLegacySellerLabels(container);
}

// Render services to specified container
function renderServices(servicesList, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    servicesList.forEach(service => {
        const serviceCard = document.createElement('div');
        serviceCard.className = 'col-md-6 col-lg-4 mb-4';
        
        serviceCard.innerHTML = `
            <div class="card service-card shadow-sm h-100">
                <img src="${service.image}" class="card-img-top service-image" alt="${service.name}" data-service-id="${service.id}">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${service.name}</h5>
                    <p class="card-text flex-grow-1">${service.description}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="text-success fw-bold">
                            ${service.price > 0 ? 'Rs. ' + service.price.toLocaleString() : 'Contact for Price'}
                            <small class="text-muted">${service.priceUnit}</small>
                        </span>
                        <button class="btn btn-success get-service-btn" data-service-id="${service.id}">Get Service</button>
                    </div>
                </div>
            </div>
        `;

        container.appendChild(serviceCard);
    });

    // Add event listeners for service images to navigate to service detail page
    addServiceImageListeners();

    // Attach Get Service buttons within this container to avoid duplicate handlers
    const localGetServiceButtons = container.querySelectorAll('.get-service-btn');
    localGetServiceButtons.forEach(button => {
        button.addEventListener('click', function() {
            const serviceId = parseInt(this.getAttribute('data-service-id'));
            window.location.href = `service-detail.html?id=${serviceId}`;
        });
    });
}

// Add event listeners for product actions
function addProductEventListeners() {
    // Add to Cart buttons
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    
    // Chat buttons
    const chatButtons = document.querySelectorAll('.chat-btn');
    chatButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            const product = products.find(p => p.id === productId);
            if (product && window.chatSystem) {
                const sid = getSellerKey(product.seller.name);
                window.chatSystem.openChatBox(sid, getBusinessNameForSeller(product.seller.name));
            }
        });
    });

    // Add seller profile navigation listeners
    addSellerProfileLinkListeners();
    updateVisibleBusinessNames();
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            addToCart(productId);
        });
    });
    
    // Order Now buttons
    const orderNowButtons = document.querySelectorAll('.order-now-btn');
    orderNowButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            addToCart(productId);
            window.location.href = 'checkout.html';
        });
    });
    
    // Add event listeners for product images
    addProductImageListeners();
}

// Initialize search functionality
function initializeSearch(searchInputId, itemsArray, renderFunction, containerId) {
    const searchInput = document.getElementById(searchInputId);
    if (!searchInput) return;
    
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase().trim();
        
        if (searchTerm === '') {
            renderFunction(itemsArray, containerId);
            return;
        }
        
        const filteredItems = itemsArray.filter(item => {
            return item.name.toLowerCase().includes(searchTerm) || 
                   item.description.toLowerCase().includes(searchTerm);
        });
        
        renderFunction(filteredItems, containerId);
    });
}

// Cart Functions

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Check if product already in cart
    const existingItem = cart.find(item => item.product.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            product: product,
            quantity: 1
        });
    }
    
    // Save cart to localStorage
    saveCart();
    
    // Update cart count
    updateCartCount();
    
    // Show confirmation
    showToast(`${product.name} added to cart!`);
}

// Remove item from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.product.id !== productId);
    
    // Save cart to localStorage
    saveCart();
    
    // Update cart count
    updateCartCount();
    
    // Re-render cart if on cart page
    if (getCurrentPage() === 'cart') {
        renderCartItems();
    }
}

// Update item quantity in cart
function updateCartItemQuantity(productId, quantity) {
    const cartItem = cart.find(item => item.product.id === productId);
    if (!cartItem) return;
    
    if (quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    cartItem.quantity = quantity;
    
    // Save cart to localStorage
    saveCart();
    
    // Update cart display
    updateCartDisplay();
}

// Render cart items on cart page
function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (!cartItemsContainer || !emptyCartMessage || !checkoutBtn) return;
    
    if (cart.length === 0) {
        cartItemsContainer.style.display = 'none';
        emptyCartMessage.style.display = 'block';
        checkoutBtn.disabled = true;
        return;
    }
    
    cartItemsContainer.style.display = 'block';
    emptyCartMessage.style.display = 'none';
    checkoutBtn.disabled = false;
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        
        cartItemElement.innerHTML = `
            <div class="row align-items-center">
                <div class="col-md-2 col-4">
                    <img src="${item.product.image}" alt="${item.product.name}" class="img-fluid rounded cart-item-image">
                </div>
                <div class="col-md-4 col-8">
                    <h5 class="mb-1">${item.product.name}</h5>
                    <p class="text-muted mb-0 small">${item.product.seller.name}, ${item.product.seller.city}</p>
                </div>
                <div class="col-md-2 col-4 mt-3 mt-md-0">
                    <span class="text-success fw-bold">Rs. ${item.product.discountedPrice.toLocaleString()}</span>
                </div>
                <div class="col-md-2 col-4 mt-3 mt-md-0">
                    <div class="quantity-control">
                        <button class="btn btn-sm btn-outline-secondary decrease-qty" data-product-id="${item.product.id}">-</button>
                        <input type="number" class="form-control form-control-sm qty-input" value="${item.quantity}" min="1" data-product-id="${item.product.id}">
                        <button class="btn btn-sm btn-outline-secondary increase-qty" data-product-id="${item.product.id}">+</button>
                    </div>
                </div>
                <div class="col-md-2 col-4 mt-3 mt-md-0 text-end">
                    <span class="fw-bold">Rs. ${(item.product.discountedPrice * item.quantity).toLocaleString()}</span>
                    <button class="btn btn-sm btn-outline-danger d-block mt-2 ms-auto remove-item" data-product-id="${item.product.id}">
                        <i class="fas fa-trash-alt"></i> Remove
                    </button>
                </div>
            </div>
        `;
        
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    // Add event listeners for cart item controls
    addCartItemEventListeners();
    
    // Update cart totals
    updateCartTotals();
}

// Add event listeners for cart item controls
function addCartItemEventListeners() {
    // Decrease quantity buttons
    const decreaseButtons = document.querySelectorAll('.decrease-qty');
    decreaseButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            const cartItem = cart.find(item => item.product.id === productId);
            if (cartItem && cartItem.quantity > 1) {
                updateCartItemQuantity(productId, cartItem.quantity - 1);
            } else {
                removeFromCart(productId);
            }
        });
    });
    
    // Increase quantity buttons
    const increaseButtons = document.querySelectorAll('.increase-qty');
    increaseButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            const cartItem = cart.find(item => item.product.id === productId);
            if (cartItem) {
                updateCartItemQuantity(productId, cartItem.quantity + 1);
            }
        });
    });
    
    // Quantity input fields
    const qtyInputs = document.querySelectorAll('.qty-input');
    qtyInputs.forEach(input => {
        input.addEventListener('change', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            const quantity = parseInt(this.value);
            if (quantity > 0) {
                updateCartItemQuantity(productId, quantity);
            } else {
                this.value = 1;
                updateCartItemQuantity(productId, 1);
            }
        });
    });
    
    // Remove item buttons
    const removeButtons = document.querySelectorAll('.remove-item');
    removeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-product-id'));
            removeFromCart(productId);
        });
    });
    
    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            window.location.href = 'checkout.html';
        });
    }
}

// Update cart display (totals, etc.)
function updateCartDisplay() {
    // Re-render cart items if on cart page
    if (getCurrentPage() === 'cart') {
        renderCartItems();
    }
    
    // Update cart count in navbar
    updateCartCount();
}

// Update cart totals on cart page
function updateCartTotals() {
    const subtotalElement = document.getElementById('cart-subtotal');
    const totalElement = document.getElementById('cart-total');
    
    if (!subtotalElement || !totalElement) return;
    
    // Calculate subtotal
    const subtotal = cart.reduce((total, item) => {
        return total + (item.product.discountedPrice * item.quantity);
    }, 0);
    
    // Fixed shipping cost
    const shipping = cart.length > 0 ? 200 : 0;
    
    // Calculate total
    const total = subtotal + shipping;
    
    // Update display
    subtotalElement.textContent = `Rs. ${subtotal.toLocaleString()}`;
    totalElement.textContent = `Rs. ${total.toLocaleString()}`;
}

// Update cart count in navbar
function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    
    const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
    
    cartCountElements.forEach(element => {
        element.textContent = itemCount;
    });
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('agriMarketCart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('agriMarketCart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
        } catch (e) {
            cart = [];
            console.error('Error loading cart from localStorage:', e);
        }
    }
}

// Helper Functions

// Add event listeners to product images for navigation to product detail page
function addProductImageListeners() {
    const productImages = document.querySelectorAll('.product-image');
    productImages.forEach(image => {
        image.style.cursor = 'pointer'; // Add pointer cursor to indicate clickable
        image.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            window.location.href = `product-detail.html?id=${productId}`;
        });
    });
}

// Add event listeners to service images for navigation to service detail page
function addServiceImageListeners() {
    const serviceImages = document.querySelectorAll('.service-image');
    serviceImages.forEach(image => {
        image.style.cursor = 'pointer';
        image.addEventListener('click', function() {
            const serviceId = this.getAttribute('data-service-id');
            window.location.href = `service-detail.html?id=${serviceId}`;
        });
    });
}

// Get random products for related products section
function getRandomProducts(count) {
    const shuffled = [...products].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// Update labels on visible cards when profiles update
function updateVisibleBusinessNames(context=document, labelContext='') {
    const nodes = context.querySelectorAll('.seller-info .seller-name');
    nodes.forEach(node => {
        const sellerName = node.getAttribute('data-seller-name') || node.textContent;
        node.textContent = getDisplaySellerLabel(sellerName, labelContext);
        const container = node.closest('.seller-info');
        if (container) {
            const loc = container.querySelector('small.text-muted');
            if (loc) loc.textContent = getSellerLocation(sellerName) || loc.textContent;
        }
    });
}

// Listen for realtime profile updates
(function attachProfileRealtimeSync(){
    const refresh = function(){ try { updateVisibleBusinessNames(); fixLegacySellerLabels(); } catch {} };
    window.addEventListener('agri:profilesUpdated', refresh);
    window.addEventListener('storage', function(e){ if (e.key === 'sellerProfiles') refresh(); });
    if ('BroadcastChannel' in window) {
        try { const ch = new BroadcastChannel('agriProfiles'); ch.onmessage = refresh; } catch {}
    }
})();

// Show toast notification
function showToast(message) {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    
    // Add toast to body
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // Hide and remove toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 500);
    }, 3000);
}

// Force-update labels for legacy-rendered cards using product IDs
function fixLegacySellerLabels(context=document) {
    const cards = context.querySelectorAll('.product-card');
    cards.forEach(card => {
        const btn = card.querySelector('.add-to-cart-btn');
        const sellerSpan = card.querySelector('.seller-info .seller-name');
        if (!btn || !sellerSpan) return;
        const pid = parseInt(btn.getAttribute('data-product-id'));
        if (isNaN(pid)) return;
        const p = (Array.isArray(products) ? products.find(x => x.id === pid) : null);
        if (!p) return;
        const label = (typeof getDisplaySellerLabel === 'function') ? getDisplaySellerLabel(p.seller.name) : (p.seller.name + ' — Owner Of ' + (p.seller.name + ' Farm'));
        sellerSpan.textContent = label;
    });
}

// Ensure profiles exist for all products so business names resolve
function ensureProfilesFromProducts() {
    try {
        (products || []).forEach(p => { getSellerProfileByName(p.seller?.name || ''); });
    } catch {}
}

// Add toast notification styles
function addToastStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .toast-notification {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: #2e7d32;
            color: white;
            padding: 12px 20px;
            border-radius: 4px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
            z-index: 1000;
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.3s, transform 0.3s;
        }
        
        .toast-notification.show {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    
    document.head.appendChild(style);
}

// Add toast styles when page loads
addToastStyles();

document.addEventListener("DOMContentLoaded", function () {
    const heroSection = document.querySelector(".hero-section");

    // Slides images array (direct internet links)
    const images = [
        "https://www.krqe.com/wp-content/uploads/sites/12/2023/06/AdobeStock_419952491.jpeg?w=900",
        "https://storage.googleapis.com/jm-gcp-bethestory-p-12po-bucket/uploads/2023/09/sustainable-agriculture.jpg",
        "https://www.azolifesciences.com/images/Article_Images/ImageForArticle_682_16397580825909248.jpg"
    ];

    let index = 0;

    // Function to change background image
    function changeBackground() {
        if (heroSection) {
            heroSection.style.backgroundImage = `url('${images[index]}')`;        
            heroSection.style.backgroundSize = "cover";
            heroSection.style.backgroundPosition = "center";
            heroSection.style.backgroundRepeat = "no-repeat";
            heroSection.style.transition = "background-image 1s ease-in-out";
            index = (index + 1) % images.length; // loop
        }
    }

    // Start slideshow (har 5 sec me change) only if hero section exists
    if (heroSection) {
        changeBackground();
        setInterval(changeBackground, 5000);
    }
});
