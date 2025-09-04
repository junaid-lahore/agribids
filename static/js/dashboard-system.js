// Agribuds - Dashboard System JavaScript

// Global dashboard variables
window.dashboardSystem = {
    currentUser: null,
    activeTab: 'seller-overview',
    sellerOrders: [],
    buyerOrders: [],
    sellerProducts: [],
    conversations: [],
    currentConversation: null,
    charts: {},
    productMedia: []
};

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dashboard only if on dashboard page
    if (window.location.pathname.includes('dashboard.html')) {
        initializeDashboard();
    }
});

/**
 * Initialize the dashboard system
 */
function initializeDashboard() {
    // Check if user is logged in
    const user = getCurrentUser();
    if (!user) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
        return;
    }

    window.dashboardSystem.currentUser = user;
    
    // Load user data
    loadUserProfile();
    
    // Initialize navigation
    initializeDashboardNavigation();
    
    // Load dashboard data
    loadDashboardData();
    mergeStoredOrdersIntoDashboard();
    initializeOrderRealtimeSync();

    // Initialize charts
    initializeDashboardCharts();
    
    // Initialize event listeners
    initializeDashboardEventListeners();

    // Chats realtime integration
    initializeChatRealtimeSync();

    // Show default tab
    showDashboardTab('seller-overview');
}

/**
 * Get current user from session
 */
function getCurrentUser() {
    // Check localStorage first (for remembered users)
    const savedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    
    if (savedUser) {
        try {
            return JSON.parse(savedUser);
        } catch (e) {
            console.error('Error parsing saved user:', e);
            return null;
        }
    }
    
    return null;
}

/**
 * Load user profile data into dashboard
 */
function loadUserProfile() {
    const user = window.dashboardSystem.currentUser;
    
    // Update sidebar profile
    const sidebarProfilePic = document.getElementById('sidebar-profile-pic');
    const sidebarFullName = document.getElementById('sidebar-fullname');
    const sidebarBusinessName = document.getElementById('sidebar-business-name');
    const sidebarBio = document.getElementById('sidebar-bio');
    const sidebarLocation = document.getElementById('sidebar-location');
    const sidebarUserEmail = document.getElementById('sidebar-user-email');

    if (sidebarProfilePic) sidebarProfilePic.src = user.profilePicture || 'assets/images/farmer1.svg';
    if (sidebarFullName) sidebarFullName.textContent = user.name || 'User';
    if (sidebarBusinessName) {
        sidebarBusinessName.textContent = '';
        sidebarBusinessName.style.display = 'none';
    }
    if (sidebarBio) {
        sidebarBio.textContent = '';
        sidebarBio.style.display = 'none';
    }
    if (sidebarLocation) {
        sidebarLocation.textContent = '';
        sidebarLocation.style.display = 'none';
    }
    if (sidebarUserEmail) {
        sidebarUserEmail.textContent = '';
        sidebarUserEmail.style.display = 'none';
    }
    
    // Update navbar profile
    updateNavbarProfile(user);
    updateFollowersBadge(user);

    // Load profile form data
    loadProfileFormData(user);
}

/**
 * Update navbar profile
 */
function updateNavbarProfile(user) {
    const navProfilePic = document.getElementById('nav-profile-pic');
    const navUsername = document.getElementById('nav-username');
    const userNavDropdown = document.getElementById('user-nav-dropdown');
    const loginNavItem = document.getElementById('login-nav-item');
    
    if (navProfilePic) navProfilePic.src = user.profilePicture || 'assets/images/farmer1.svg';
    if (navUsername) navUsername.textContent = user.name || 'User';
    
    // Show user dropdown, hide login link
    if (userNavDropdown) userNavDropdown.style.display = 'block';
    if (loginNavItem) loginNavItem.style.display = 'none';
    
    // Add logout event listener
    const navLogout = document.getElementById('nav-logout');
    if (navLogout) {
        navLogout.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
    }
}

/**
 * Handle user logout
 */
function handleLogout() {
    // Clear user session
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    
    // Redirect to home page
    window.location.href = 'index.html';
}

/**
 * Initialize dashboard navigation
 */
function initializeDashboardNavigation() {
    const navLinks = document.querySelectorAll('.dashboard-nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            const tabId = this.getAttribute('data-tab');
            showDashboardTab(tabId);

            // Update active nav link
            updateActiveNavLink(tabId);
        });
    });

    // Set initial active state
    updateActiveNavLink('seller-overview');
}

/**
 * Update active navigation link
 */
function updateActiveNavLink(activeTabId) {
    const navLinks = document.querySelectorAll('.dashboard-nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-tab') === activeTabId) {
            link.classList.add('active');
        }
    });
}

/**
 * Show specific dashboard tab
 */
function showDashboardTab(tabId) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.dashboard-tab');
    tabs.forEach(tab => tab.style.display = 'none');

    // Show selected tab
    const activeTab = document.getElementById(tabId);
    if (activeTab) {
        activeTab.style.display = 'block';
        window.dashboardSystem.activeTab = tabId;

        // Update active navigation link
        updateActiveNavLink(tabId);

        // Update title and subtitle
        updateDashboardTitle(tabId);

        // Load tab-specific data
        loadTabData(tabId);
    }
}

/**
 * Update dashboard title based on active tab
 */
function updateDashboardTitle(tabId) {
    const titleElement = document.getElementById('dashboard-title');
    const subtitleElement = document.getElementById('dashboard-subtitle');
    
    const titles = {
        'seller-overview': { title: 'Seller Overview', subtitle: 'Track your sales performance and metrics' },
        'seller-orders': { title: 'Order Management', subtitle: 'Manage your incoming orders' },
        'seller-products': { title: 'Product Management', subtitle: 'Manage your product listings' },
        'seller-messages': { title: 'Customer Messages', subtitle: 'Chat with your customers' },
        'buyer-overview': { title: 'Buyer Dashboard', subtitle: 'Track your purchases and orders' },
        'buyer-orders': { title: 'My Orders', subtitle: 'View and manage your orders' },
        'buyer-cart': { title: 'Shopping Cart', subtitle: 'Review items in your cart' },
        'buyer-messages': { title: 'Messages', subtitle: 'Chat with sellers' },
        'profile-settings': { title: 'Profile Settings', subtitle: 'Manage your account information' }
    };
    
    const tabInfo = titles[tabId] || { title: 'Dashboard', subtitle: 'Welcome to your dashboard' };
    
    if (titleElement) titleElement.textContent = tabInfo.title;
    if (subtitleElement) subtitleElement.textContent = tabInfo.subtitle;
    
    // Update last updated time
    const lastUpdated = document.getElementById('last-updated');
    if (lastUpdated) lastUpdated.textContent = new Date().toLocaleTimeString();
}

/**
 * Load tab-specific data
 */
function loadTabData(tabId) {
    switch(tabId) {
        case 'seller-overview':
            loadSellerOverviewData();
            break;
        case 'seller-orders':
            loadSellerOrders();
            break;
        case 'seller-products':
            loadSellerProducts();
            break;
        case 'seller-messages':
            loadSellerMessages();
            break;
        case 'buyer-overview':
            loadBuyerOverviewData();
            break;
        case 'buyer-orders':
            loadBuyerOrders();
            break;
        case 'buyer-cart':
            loadBuyerCart();
            break;
        case 'buyer-messages':
            loadBuyerMessages();
            break;
        case 'profile-settings':
            // Profile data already loaded
            break;
    }
}

/**
 * Load dashboard data
 */
function loadDashboardData() {
    // Generate mock data for demo purposes
    generateMockData();
}

/**
 * Generate mock data for dashboard demo
 */
function generateMockData() {
    const user = window.dashboardSystem.currentUser;
    
    // Generate seller orders
    window.dashboardSystem.sellerOrders = [
        {
            id: 'ORD001',
            productName: 'Premium Wheat',
            productImage: 'ts/images/products/product-placeholder.svg',
            customerName: 'Ahmad Ali',
            customerEmail: 'ahmad@example.com',
            quantity: '50 kg',
            amount: 12500,
            status: 'pending',
            date: new Date().toISOString(),
            details: {
                deliveryAddress: 'Street 123, Lahore, Punjab',
                phoneNumber: '+92 300 1234567',
                specialInstructions: 'Please deliver in the morning'
            }
        },
        {
            id: 'ORD002',
            productName: 'Basmati Rice',
            productImage: 'static/images/products/product-placeholder.svg',
            customerName: 'Fatima Khan',
            customerEmail: 'fatima@example.com',
            quantity: '25 kg',
            amount: 8200,
            status: 'processing',
            date: new Date(Date.now() - 86400000).toISOString(),
            details: {
                deliveryAddress: 'House 45, Karachi, Sindh',
                phoneNumber: '+92 321 9876543',
                specialInstructions: 'Handle with care'
            }
        },
        {
            id: 'ORD003',
            productName: 'Fresh Corn',
            productImage: 'static/images/products/product-placeholder.svg',
            customerName: 'Muhammad Hassan',
            customerEmail: 'hassan@example.com',
            quantity: '100 pieces',
            amount: 5800,
            status: 'completed',
            date: new Date(Date.now() - 172800000).toISOString(),
            details: {
                deliveryAddress: 'Plot 67, Islamabad',
                phoneNumber: '+92 333 5555555',
                specialInstructions: 'None'
            }
        }
    ];
    
    // Generate buyer orders
    window.dashboardSystem.buyerOrders = [
        {
            id: 'ORD004',
            productName: 'Organic Tomatoes',
            productImage: 'static/images/products/product-placeholder.svg',
            sellerName: 'Green Farm Co.',
            quantity: '10 kg',
            amount: 2500,
            status: 'pending',
            date: new Date().toISOString(),
            canCancel: true
        },
        {
            id: 'ORD005',
            productName: 'Fresh Milk',
            productImage: 'static/images/products/product-placeholder.svg',
            sellerName: 'Dairy Valley',
            quantity: '5 liters',
            amount: 750,
            status: 'delivered',
            date: new Date(Date.now() - 86400000).toISOString(),
            canCancel: false
        }
    ];
    
    // Generate seller products
    window.dashboardSystem.sellerProducts = [
        {
            id: 1,
            name: 'Premium Wheat',
            image: 'static/images/products/product-placeholder.svg',
            price: 250,
            unit: 'kg',
            stock: 1000,
            category: 'grains',
            description: 'High quality wheat from Punjab farms'
        },
        {
            id: 2,
            name: 'Basmati Rice',
            image: 'static/images/products/product-placeholder.svg',
            price: 328,
            unit: 'kg',
            stock: 500,
            category: 'grains',
            description: 'Premium basmati rice with excellent aroma'
        }
    ];
    
    // Generate conversations
    window.dashboardSystem.conversations = [
        {
            id: 'conv1',
            participantName: 'Ahmad Ali',
            participantImage: 'static/images/farmer2.svg',
            lastMessage: 'When will you deliver the wheat?',
            lastMessageTime: new Date().toISOString(),
            unreadCount: 2,
            messages: [
                {
                    id: 1,
                    sender: 'buyer',
                    content: 'Hello, I\'m interested in your wheat',
                    timestamp: new Date(Date.now() - 3600000).toISOString(),
                    type: 'text'
                },
                {
                    id: 2,
                    sender: 'seller',
                    content: 'Hello! Thank you for your interest. What quantity do you need?',
                    timestamp: new Date(Date.now() - 3300000).toISOString(),
                    type: 'text'
                },
                {
                    id: 3,
                    sender: 'buyer',
                    content: 'When will you deliver the wheat?',
                    timestamp: new Date(Date.now() - 1800000).toISOString(),
                    type: 'text'
                }
            ]
        },
        {
            id: 'conv2',
            participantName: 'Fatima Khan',
            participantImage: 'static/images/farmer3.svg',
            lastMessage: 'Thank you for the quality rice!',
            lastMessageTime: new Date(Date.now() - 86400000).toISOString(),
            unreadCount: 0,
            messages: [
                {
                    id: 1,
                    sender: 'buyer',
                    content: 'Thank you for the quality rice!',
                    timestamp: new Date(Date.now() - 86400000).toISOString(),
                    type: 'text'
                }
            ]
        }
    ];
}

// Merge stored orders from localStorage into dashboard lists
function mergeStoredOrdersIntoDashboard() {
    const stored = getStoredOrdersSafe();
    const mappedSeller = stored.map(o => ({
        id: o.id,
        productName: o.productName,
        productImage: o.productImage || 'assets/images/products/product-placeholder.svg',
        customerName: o.customerName || 'Customer',
        customerEmail: o.customerEmail || '',
        quantity: o.quantity || '',
        amount: o.amount || 0,
        status: o.status || 'pending',
        date: o.date || new Date().toISOString(),
        details: o.details || { deliveryAddress: '', phoneNumber: '', specialInstructions: '' }
    }));

    // Prepend stored orders so latest appear first
    window.dashboardSystem.sellerOrders = [...mappedSeller, ...window.dashboardSystem.sellerOrders];

    // Buyer view: show orders placed by current user (email match)
    const user = window.dashboardSystem.currentUser || {};
    const buyerEmail = user.email || '';
    window.dashboardSystem.buyerOrders = stored
        .filter(o => !buyerEmail || (o.customerEmail || '').toLowerCase() === buyerEmail.toLowerCase())
        .map(o => ({
            id: o.id,
            productName: o.productName,
            productImage: o.productImage || 'assets/images/products/product-placeholder.svg',
            sellerName: o.sellerName || 'Seller',
            quantity: o.quantity || '',
            amount: o.amount || 0,
            status: o.status || 'pending',
            date: o.date || new Date().toISOString(),
            canCancel: true
        }));
}

function getStoredOrdersSafe() {
    try { return JSON.parse(localStorage.getItem('agriOrders') || '[]'); } catch { return []; }
}

function initializeOrderRealtimeSync() {
    // Same-tab custom event
    window.addEventListener('agri:ordersUpdated', refreshOrdersFromStorage);
    // Cross-tab via storage
    window.addEventListener('storage', function(e) {
        if (e.key === 'agriOrders') refreshOrdersFromStorage();
    });
    // BroadcastChannel
    if ('BroadcastChannel' in window) {
        try {
            const ch = new BroadcastChannel('agriOrders');
            ch.onmessage = function() { refreshOrdersFromStorage(); };
        } catch {}
    }
}

function refreshOrdersFromStorage() {
    // Reset to mock baseline, then merge stored orders
    loadDashboardData();
    mergeStoredOrdersIntoDashboard();
    // Refresh UI
    updateSellerStats();
    loadSellerOrders();
    loadBuyerOrders();
}

/**
 * Load seller overview data
 */
function loadSellerOverviewData() {
    // Update stats cards with real data
    updateSellerStats();
    
    // Update charts
    updateSellerCharts();
}

/**
 * Update seller statistics
 */
function updateSellerStats() {
    const todayOrders = window.dashboardSystem.sellerOrders.filter(order => {
        const orderDate = new Date(order.date);
        const today = new Date();
        return orderDate.toDateString() === today.toDateString();
    }).length;
    
    const todayEarnings = window.dashboardSystem.sellerOrders
        .filter(order => {
            const orderDate = new Date(order.date);
            const today = new Date();
            return orderDate.toDateString() === today.toDateString();
        })
        .reduce((total, order) => total + order.amount, 0);
    
    const totalProducts = window.dashboardSystem.sellerProducts.length;
    const newMessages = window.dashboardSystem.conversations.reduce((total, conv) => total + conv.unreadCount, 0);
    
    // Update DOM elements
    const todayOrdersEl = document.getElementById('today-orders');
    const todayEarningsEl = document.getElementById('today-earnings');
    const totalProductsEl = document.getElementById('total-products');
    const newMessagesEl = document.getElementById('new-messages');
    
    if (todayOrdersEl) todayOrdersEl.textContent = todayOrders;
    if (todayEarningsEl) todayEarningsEl.textContent = `Rs. ${todayEarnings.toLocaleString()}`;
    if (totalProductsEl) totalProductsEl.textContent = totalProducts;
    if (newMessagesEl) newMessagesEl.textContent = newMessages;
}

/**
 * Initialize dashboard charts
 */
function initializeDashboardCharts() {
    // Sales chart
    const salesChartCtx = document.getElementById('salesChart');
    if (salesChartCtx) {
        window.dashboardSystem.charts.salesChart = new Chart(salesChartCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Sales (Rs.)',
                    data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
                    borderColor: '#2e7d32',
                    backgroundColor: 'rgba(46, 125, 50, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'Rs. ' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }
}

/**
 * Update seller charts
 */
function updateSellerCharts() {
    // Update chart data if needed
    if (window.dashboardSystem.charts.salesChart) {
        // Chart is already initialized with data
    }
}

/**
 * Load seller orders
 */
function loadSellerOrders() {
    const ordersTable = document.getElementById('seller-orders-table');
    if (!ordersTable) return;
    
    ordersTable.innerHTML = '';
    
    window.dashboardSystem.sellerOrders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>#${order.id}</strong></td>
            <td>
                <div class="d-flex align-items-center">
                    <img src="${order.productImage}" alt="${order.productName}" class="product-thumbnail me-3">
                    <span>${order.productName}</span>
                </div>
            </td>
            <td>${order.customerName}</td>
            <td>${order.quantity}</td>
            <td><strong>Rs. ${order.amount.toLocaleString()}</strong></td>
            <td>
                <span class="order-status-badge status-${order.status}">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
            </td>
            <td>${new Date(order.date).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewOrderDetails('${order.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        `;
        ordersTable.appendChild(row);
    });
}

/**
 * View order details
 */
function viewOrderDetails(orderId) {
    const order = window.dashboardSystem.sellerOrders.find(o => o.id === orderId);
    if (!order) return;
    
    // Create modal for order details
    const modalHTML = `
        <div class="modal fade" id="orderDetailsModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Order Details - #${order.id}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6>Product Information</h6>
                                <p><strong>Product:</strong> ${order.productName}</p>
                                <p><strong>Quantity:</strong> ${order.quantity}</p>
                                <p><strong>Amount:</strong> Rs. ${order.amount.toLocaleString()}</p>
                                <p><strong>Status:</strong> 
                                    <span class="order-status-badge status-${order.status}">
                                        ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                    </span>
                                </p>
                            </div>
                            <div class="col-md-6">
                                <h6>Customer Information</h6>
                                <p><strong>Name:</strong> ${order.customerName}</p>
                                <p><strong>Email:</strong> ${order.customerEmail}</p>
                                <p><strong>Phone:</strong> ${order.details.phoneNumber}</p>
                                <p><strong>Address:</strong> ${order.details.deliveryAddress}</p>
                                <p><strong>Instructions:</strong> ${order.details.specialInstructions}</p>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-success" onclick="updateOrderStatus('${order.id}', 'processing')">Mark as Processing</button>
                        <button type="button" class="btn btn-primary" onclick="updateOrderStatus('${order.id}', 'completed')">Mark as Completed</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('orderDetailsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
    modal.show();
}

/**
 * Update order status
 */
function updateOrderStatus(orderId, newStatus) {
    const order = window.dashboardSystem.sellerOrders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;

        // Persist to stored orders if present
        const stored = getStoredOrdersSafe();
        const idx = stored.findIndex(o => o.id === orderId);
        if (idx !== -1) {
            stored[idx].status = newStatus;
            try { localStorage.setItem('agriOrders', JSON.stringify(stored)); } catch {}
            // Notify others
            try { window.dispatchEvent(new CustomEvent('agri:ordersUpdated')); } catch {}
            try { if ('BroadcastChannel' in window) new BroadcastChannel('agriOrders').postMessage({ type: 'updated' }); } catch {}
        }

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('orderDetailsModal'));
        if (modal) modal.hide();

        // Refresh orders table and stats
        loadSellerOrders();
        updateSellerStats();

        // Show success message
        showToast(`Order #${orderId} status updated to ${newStatus}`);
    }
}

/**
 * Load seller products
 */
function loadSellerProducts() {
    const productsGrid = document.getElementById('seller-products-grid');
    if (!productsGrid) return;
    
    productsGrid.innerHTML = '';
    
    window.dashboardSystem.sellerProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'col-md-6 col-lg-4 mb-4';
        
        const originalPrice = product.originalPrice || product.price;
        const discountedPrice = product.discountedPrice || product.price;
        const discountPercentage = (typeof calculateDiscountPercentage === 'function') ? calculateDiscountPercentage(originalPrice, discountedPrice) : 0;
        const discountTag = discountPercentage > 0 ? `<div class="discount-tag">${discountPercentage}% OFF</div>` : '';

        productCard.innerHTML = `
            <div class="card content-card h-100">
                <div style="position: relative;">
                    <img src="${product.image}" class="card-img-top" alt="${product.name}" style="height: 200px; object-fit: cover;">
                    ${discountTag}
                </div>
                <div class="card-body d-flex flex-column">
                    <h6 class="card-title">${product.name}</h6>
                    <p class="card-text text-muted small flex-grow-1">${product.description}</p>
                    <div class="mb-2">
                        ${originalPrice !== discountedPrice ? `<div class="text-muted text-decoration-line-through small">Rs. ${originalPrice.toLocaleString()}</div>` : ''}
                        <span class="text-success fw-bold">Rs. ${discountedPrice.toLocaleString()}/${product.unit}</span>
                        <small class="text-muted d-block">Stock: ${product.stock} ${product.unit}</small>
                    </div>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary flex-fill" onclick="editProduct(${product.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${product.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
}

/**
 * Edit product
 */
function editProduct(productId) {
    const product = window.dashboardSystem.sellerProducts.find(p => p.id === productId);
    if (!product) return;
    
    // Fill the add product form with existing data
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-price').value = product.originalPrice || product.price;
    document.getElementById('product-discounted-price').value = product.discountedPrice || product.price;
    document.getElementById('product-unit').value = product.unit;

    // Update discount preview
    setTimeout(() => {
        const event = new Event('input');
        document.getElementById('product-price')?.dispatchEvent(event);
    }, 100);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('addProductModal'));
    modal.show();
    
    // Update form to edit mode
    const modalTitle = document.querySelector('#addProductModal .modal-title');
    if (modalTitle) modalTitle.textContent = 'Edit Product';
    
    // Store product ID for update
    const form = document.getElementById('add-product-form');
    form.setAttribute('data-edit-id', productId);
}

/**
 * Delete product
 */
function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        window.dashboardSystem.sellerProducts = window.dashboardSystem.sellerProducts.filter(p => p.id !== productId);
        loadSellerProducts();
        showToast('Product deleted successfully');
    }
}

/**
 * Load seller messages
 */
function loadSellerMessages() {
    loadConversations('conversations-list');
}

/**
 * Load buyer messages
 */
function loadBuyerMessages() {
    loadConversations('buyer-conversations-list');
}

/**
 * Load conversations list
 */
function loadConversations(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    window.dashboardSystem.conversations.forEach(conversation => {
        const conversationItem = document.createElement('div');
        conversationItem.className = 'list-group-item list-group-item-action conversation-item';
        conversationItem.setAttribute('data-conversation-id', conversation.id);
        
        conversationItem.innerHTML = `
            <div class="d-flex align-items-center">
                <img src="${conversation.participantImage}" alt="${conversation.participantName}" class="rounded-circle me-3" width="40" height="40">
                <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-start">
                        <h6 class="mb-1">${conversation.participantName}</h6>
                        <small class="text-muted">${formatTime(conversation.lastMessageTime)}</small>
                    </div>
                    <p class="mb-1 text-muted small">${conversation.lastMessage}</p>
                    ${conversation.unreadCount > 0 ? `<span class="badge bg-danger">${conversation.unreadCount}</span>` : ''}
                </div>
            </div>
        `;
        
        conversationItem.addEventListener('click', function() {
            selectConversation(conversation.id, containerId.includes('buyer'));
        });
        
        container.appendChild(conversationItem);
    });
}

/**
 * Select a conversation
 */
function selectConversation(conversationId, isBuyer = false) {
    const conversation = window.dashboardSystem.conversations.find(c => c.id === conversationId);
    if (!conversation) return;
    
    window.dashboardSystem.currentConversation = conversation;
    
    // Update UI based on buyer/seller
    const titleId = isBuyer ? 'buyer-chat-title' : 'active-conversation-title';
    const messagesId = isBuyer ? 'buyer-chat-messages' : 'chat-messages';
    const inputAreaId = isBuyer ? 'buyer-chat-input-area' : 'chat-input-area';
    
    // Update conversation title
    const titleElement = document.getElementById(titleId);
    if (titleElement) {
        titleElement.textContent = conversation.participantName;
    }
    
    // Load messages
    loadChatMessages(messagesId);
    
    // Show input area
    const inputArea = document.getElementById(inputAreaId);
    if (inputArea) {
        inputArea.style.display = 'block';
    }
    
    // Mark as read
    conversation.unreadCount = 0;
    
    // Refresh conversations list
    const containerId = isBuyer ? 'buyer-conversations-list' : 'conversations-list';
    loadConversations(containerId);
}

/**
 * Load chat messages
 */
function loadChatMessages(containerId) {
    const container = document.getElementById(containerId);
    if (!container || !window.dashboardSystem.currentConversation) return;
    
    container.innerHTML = '';
    
    window.dashboardSystem.currentConversation.messages.forEach(message => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${message.sender === 'seller' ? 'sent' : 'received'}`;
        
        if (message.type === 'text') {
            messageDiv.innerHTML = `
                <div>${message.content}</div>
                <small class="text-muted">${formatTime(message.timestamp)}</small>
            `;
        } else if (message.type === 'file') {
            messageDiv.innerHTML = `
                <div>
                    <i class="fas fa-file me-2"></i>
                    <a href="${message.fileUrl}" target="_blank">${message.fileName}</a>
                </div>
                <small class="text-muted">${formatTime(message.timestamp)}</small>
            `;
        }
        
        container.appendChild(messageDiv);
    });
    
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
}

/**
 * Load buyer overview data
 */
function loadBuyerOverviewData() {
    // Update buyer stats
    const totalOrders = window.dashboardSystem.buyerOrders.length;
    const totalSpent = window.dashboardSystem.buyerOrders.reduce((total, order) => total + order.amount, 0);
    const pendingOrders = window.dashboardSystem.buyerOrders.filter(order => order.status === 'pending').length;
    
    const totalOrdersEl = document.getElementById('total-orders-count');
    const totalSpentEl = document.getElementById('total-spent');
    const pendingOrdersEl = document.getElementById('pending-orders');
    
    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
    if (totalSpentEl) totalSpentEl.textContent = `Rs. ${totalSpent.toLocaleString()}`;
    if (pendingOrdersEl) pendingOrdersEl.textContent = pendingOrders;
    
    // Load recent purchases
    loadRecentPurchases();
}

/**
 * Load recent purchases
 */
function loadRecentPurchases() {
    const container = document.getElementById('recent-purchases');
    if (!container) return;
    
    container.innerHTML = '';
    
    window.dashboardSystem.buyerOrders.slice(0, 5).forEach(order => {
        const purchaseItem = document.createElement('div');
        purchaseItem.className = 'd-flex align-items-center justify-content-between mb-3 p-3 border rounded';
        
        purchaseItem.innerHTML = `
            <div class="d-flex align-items-center">
                <img src="${order.productImage}" alt="${order.productName}" class="product-thumbnail me-3">
                <div>
                    <h6 class="mb-1">${order.productName}</h6>
                    <small class="text-muted">${order.sellerName} • ${order.quantity}</small>
                </div>
            </div>
            <div class="text-end">
                <div class="fw-bold">Rs. ${order.amount.toLocaleString()}</div>
                <span class="order-status-badge status-${order.status}">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
            </div>
        `;
        
        container.appendChild(purchaseItem);
    });
}

/**
 * Load buyer orders
 */
function loadBuyerOrders() {
    const container = document.getElementById('buyer-orders-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    window.dashboardSystem.buyerOrders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'card mb-3';
        
        orderCard.innerHTML = `
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-2">
                        <img src="${order.productImage}" alt="${order.productName}" class="img-fluid rounded">
                    </div>
                    <div class="col-md-4">
                        <h6 class="mb-1">${order.productName}</h6>
                        <p class="text-muted mb-1">${order.sellerName}</p>
                        <small class="text-muted">Order #${order.id}</small>
                    </div>
                    <div class="col-md-2">
                        <div class="text-center">
                            <div class="fw-bold">${order.quantity}</div>
                            <small class="text-muted">Quantity</small>
                        </div>
                    </div>
                    <div class="col-md-2">
                        <div class="text-center">
                            <div class="fw-bold">Rs. ${order.amount.toLocaleString()}</div>
                            <small class="text-muted">Amount</small>
                        </div>
                    </div>
                    <div class="col-md-2 text-end">
                        <span class="order-status-badge status-${order.status} d-block mb-2">
                            ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        ${order.canCancel ? '<button class="btn btn-sm btn-outline-danger" onclick="cancelOrder(\'' + order.id + '\')">Cancel</button>' : ''}
                    </div>
                </div>
            </div>
        `;
        
        container.appendChild(orderCard);
    });
}

/**
 * Cancel order
 */
function cancelOrder(orderId) {
    if (confirm('Are you sure you want to cancel this order?')) {
        const order = window.dashboardSystem.buyerOrders.find(o => o.id === orderId);
        if (order) {
            order.status = 'cancelled';
            order.canCancel = false;
            loadBuyerOrders();
            showToast(`Order #${orderId} has been cancelled`);
        }
    }
}

/**
 * Load buyer cart
 */
function loadBuyerCart() {
    const container = document.getElementById('dashboard-cart-items');
    if (!container) return;
    
    // Load cart from main.js cart system
    if (typeof cart !== 'undefined' && cart.length > 0) {
        container.innerHTML = '';
        
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'd-flex align-items-center justify-content-between mb-3 p-3 border rounded';
            
            cartItem.innerHTML = `
                <div class="d-flex align-items-center">
                    <img src="${item.product.image}" alt="${item.product.name}" class="product-thumbnail me-3">
                    <div>
                        <h6 class="mb-1">${item.product.name}</h6>
                        <small class="text-muted">${item.product.seller.name}</small>
                    </div>
                </div>
                <div class="d-flex align-items-center">
                    <span class="me-3">Qty: ${item.quantity}</span>
                    <span class="fw-bold">Rs. ${(item.product.discountedPrice * item.quantity).toLocaleString()}</span>
                </div>
            `;
            
            container.appendChild(cartItem);
        });
        
        // Add checkout button
        const checkoutBtn = document.createElement('div');
        checkoutBtn.className = 'text-center mt-4';
        checkoutBtn.innerHTML = '<a href="checkout.html" class="btn btn-success btn-lg">Proceed to Checkout</a>';
        container.appendChild(checkoutBtn);
    } else {
        container.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="fas fa-shopping-cart fa-3x mb-3"></i>
                <h6>Your cart is empty</h6>
                <p>Add some products to your cart to see them here.</p>
                <a href="crops.html" class="btn btn-success">Browse Products</a>
            </div>
        `;
    }
}

/**
 * Load profile form data
 */
function loadProfileFormData(user) {
    // Load user data into profile form
    const fields = {
        'full-name': user.name || '',
        'business-name': user.businessName || '',
        'bio': user.bio || '',
        'email': user.email || '',
        'phone': user.phone || '',
        'city': user.city || '',
        'province': user.province || '',
        'address': user.address || ''
    };
    
    Object.keys(fields).forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) field.value = fields[fieldId];
    });
    
    // Load profile picture
    const profilePicPreview = document.getElementById('profile-picture-preview');
    if (profilePicPreview) {
        profilePicPreview.src = user.profilePicture || 'assets/images/farmer1.svg';
    }
}

/**
 * Initialize dashboard event listeners
 */
function initializeDashboardEventListeners() {
    // Add product form
    const addProductForm = document.getElementById('add-product-form');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProduct);
    }
    
    // Profile form
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
    
    // Profile picture upload
    const profilePictureInput = document.getElementById('profile-picture-input');
    if (profilePictureInput) {
        profilePictureInput.addEventListener('change', handleProfilePictureUpload);
    }
    
    // File upload for products
    const productImagesInput = document.getElementById('product-images');
    const productImageUpload = document.getElementById('product-image-upload');
    
    if (productImagesInput && productImageUpload) {
        productImageUpload.addEventListener('click', function() {
            productImagesInput.click();
        });
        
        productImagesInput.addEventListener('change', handleProductMediaUpload);
        
        // Drag and drop for product images
        productImageUpload.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('dragover');
        });
        
        productImageUpload.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
        });
        
        productImageUpload.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            handleProductMediaUpload({ target: { files } });
        });
    }
    
    // Chat input listeners
    initializeChatListeners();

    // Open profile settings via pencil icon
    const editBtn = document.getElementById('open-profile-settings');
    if (editBtn) {
        editBtn.addEventListener('click', function() { showDashboardTab('profile-settings'); });
    }

    // Add discount preview functionality
    initializeDiscountPreview();
}

/**
 * Initialize discount preview functionality
 */
function initializeDiscountPreview() {
    const originalPriceInput = document.getElementById('product-price');
    const discountedPriceInput = document.getElementById('product-discounted-price');
    const discountPreview = document.getElementById('discount-preview');
    const discountText = document.getElementById('discount-text');

    function updateDiscountPreview() {
        const original = parseFloat(originalPriceInput?.value) || 0;
        const discounted = parseFloat(discountedPriceInput?.value) || 0;

        if (original > 0 && discounted > 0 && discounted < original) {
            const discountPercent = Math.round(((original - discounted) / original) * 100);
            if (discountText) discountText.textContent = `Discount: ${discountPercent}% OFF`;
            if (discountPreview) discountPreview.style.display = 'block';
        } else {
            if (discountPreview) discountPreview.style.display = 'none';
        }
    }

    if (originalPriceInput) {
        originalPriceInput.addEventListener('input', updateDiscountPreview);
    }
    if (discountedPriceInput) {
        discountedPriceInput.addEventListener('input', updateDiscountPreview);
    }
}

/**
 * Initialize chat listeners
 */
function initializeChatListeners() {
    // Seller chat
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-message-btn');
    const attachBtn = document.getElementById('attach-file-btn');
    const fileInput = document.getElementById('file-input');
    
    if (chatInput && sendBtn) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
        
        sendBtn.addEventListener('click', sendMessage);
    }
    
    if (attachBtn && fileInput) {
        attachBtn.addEventListener('click', function() {
            fileInput.click();
        });
        
        fileInput.addEventListener('change', handleFileUpload);
    }
    
    // Buyer chat (similar listeners)
    const buyerChatInput = document.getElementById('buyer-chat-input');
    const buyerSendBtn = document.getElementById('buyer-send-message-btn');
    const buyerAttachBtn = document.getElementById('buyer-attach-file-btn');
    const buyerFileInput = document.getElementById('buyer-file-input');
    
    if (buyerChatInput && buyerSendBtn) {
        buyerChatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage(true);
            }
        });
        
        buyerSendBtn.addEventListener('click', function() {
            sendMessage(true);
        });
    }
    
    if (buyerAttachBtn && buyerFileInput) {
        buyerAttachBtn.addEventListener('click', function() {
            buyerFileInput.click();
        });
        
        buyerFileInput.addEventListener('change', function(e) {
            handleFileUpload(e, true);
        });
    }
}

/**
 * Send message
 */
function sendMessage(isBuyer = false) {
    const inputId = isBuyer ? 'buyer-chat-input' : 'chat-input';
    const messagesId = isBuyer ? 'buyer-chat-messages' : 'chat-messages';
    
    const chatInput = document.getElementById(inputId);
    if (!chatInput || !window.dashboardSystem.currentConversation) return;
    
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Add message to conversation
    const newMessage = {
        id: Date.now(),
        sender: isBuyer ? 'buyer' : 'seller',
        content: message,
        timestamp: new Date().toISOString(),
        type: 'text'
    };
    
    window.dashboardSystem.currentConversation.messages.push(newMessage);
    window.dashboardSystem.currentConversation.lastMessage = message;
    window.dashboardSystem.currentConversation.lastMessageTime = newMessage.timestamp;
    
    // Clear input
    chatInput.value = '';
    
    // Reload messages
    loadChatMessages(messagesId);
    
    // Update conversations list
    const containerId = isBuyer ? 'buyer-conversations-list' : 'conversations-list';
    loadConversations(containerId);
}

/**
 * Handle file upload in chat
 */
function handleFileUpload(event, isBuyer = false) {
    const files = event.target.files;
    if (!files.length || !window.dashboardSystem.currentConversation) return;
    
    const messagesId = isBuyer ? 'buyer-chat-messages' : 'chat-messages';
    
    Array.from(files).forEach(file => {
        // In a real app, you would upload the file to a server
        // For demo, we'll create a fake URL
        const fakeUrl = URL.createObjectURL(file);
        
        const newMessage = {
            id: Date.now() + Math.random(),
            sender: isBuyer ? 'buyer' : 'seller',
            type: 'file',
            fileName: file.name,
            fileUrl: fakeUrl,
            timestamp: new Date().toISOString()
        };
        
        window.dashboardSystem.currentConversation.messages.push(newMessage);
        window.dashboardSystem.currentConversation.lastMessage = `📎 ${file.name}`;
        window.dashboardSystem.currentConversation.lastMessageTime = newMessage.timestamp;
    });
    
    // Reload messages
    loadChatMessages(messagesId);
    
    // Update conversations list
    const containerId = isBuyer ? 'buyer-conversations-list' : 'conversations-list';
    loadConversations(containerId);
    
    // Clear file input
    event.target.value = '';
}

/**
 * Handle add product form submission
 */
function handleAddProduct(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const editId = event.target.getAttribute('data-edit-id');
    
    const originalPrice = parseFloat(document.getElementById('product-price').value) || 0;
    const discountedPrice = parseFloat(document.getElementById('product-discounted-price').value) || 0;

    const productData = {
        id: editId ? parseInt(editId) : Date.now(),
        name: document.getElementById('product-name').value,
        category: document.getElementById('product-category').value,
        description: document.getElementById('product-description').value,
        originalPrice: originalPrice,
        discountedPrice: discountedPrice,
        price: discountedPrice, // For compatibility with existing code
        unit: document.getElementById('product-unit').value,
        stock: 100,
        image: (window.dashboardSystem.productMedia[0] && window.dashboardSystem.productMedia[0].url) || 'assets/images/products/product-placeholder.svg',
        media: [...window.dashboardSystem.productMedia]
    };
    
    if (editId) {
        // Update existing product
        const index = window.dashboardSystem.sellerProducts.findIndex(p => p.id === parseInt(editId));
        if (index !== -1) {
            window.dashboardSystem.sellerProducts[index] = { ...window.dashboardSystem.sellerProducts[index], ...productData };
        }
        showToast('Product updated successfully!');
    } else {
        // Add new product
        window.dashboardSystem.sellerProducts.push(productData);
        showToast('Product added successfully!');
    }
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
    if (modal) modal.hide();
    
    // Reset form
    event.target.reset();
    event.target.removeAttribute('data-edit-id');
    
    // Reset modal title
    const modalTitle = document.querySelector('#addProductModal .modal-title');
    if (modalTitle) modalTitle.textContent = 'Add New Product';

    // Clear product media state
    window.dashboardSystem.productMedia.forEach(m => URL.revokeObjectURL(m.url));
    window.dashboardSystem.productMedia = [];
    const preview = document.getElementById('image-preview');
    if (preview) preview.innerHTML = '';

    // Refresh products grid
    loadSellerProducts();

    // Update stats
    updateSellerStats();
}

/**
 * Handle product media upload (images/videos) with 50MB video limit, append-only, deletable thumbnails
 */
function handleProductMediaUpload(event) {
    const files = event.target.files || [];
    const preview = document.getElementById('image-preview');
    if (!files.length || !preview) return;

    Array.from(files).forEach(file => {
        const isVideo = file.type.startsWith('video/');
        if (isVideo && file.size > 50 * 1024 * 1024) {
            showToast('Video exceeds 50MB limit');
            return;
        }
        const url = URL.createObjectURL(file);
        window.dashboardSystem.productMedia.push({ url, type: isVideo ? 'video' : 'image', name: file.name, size: file.size });
    });

    renderProductMediaPreview();

    // Clear input so same file can be selected again later
    const input = document.getElementById('product-images');
    if (input) input.value = '';
}

function renderProductMediaPreview() {
    const preview = document.getElementById('image-preview');
    if (!preview) return;
    preview.innerHTML = '';

    window.dashboardSystem.productMedia.forEach((media, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'position-relative d-inline-block me-2 mb-2';
        wrapper.style.width = '100px';
        wrapper.style.height = '100px';

        if (media.type === 'image') {
            const img = document.createElement('img');
            img.src = media.url;
            img.className = 'img-thumbnail';
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            wrapper.appendChild(img);
        } else {
            const video = document.createElement('video');
            video.src = media.url;
            video.controls = true;
            video.muted = true;
            video.className = 'rounded border';
            video.style.width = '100%';
            video.style.height = '100%';
            video.style.objectFit = 'cover';
            wrapper.appendChild(video);
        }

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn-close btn-close-white bg-dark rounded-circle position-absolute top-0 end-0 m-1 media-remove';
        removeBtn.setAttribute('data-index', String(index));
        wrapper.appendChild(removeBtn);

        preview.appendChild(wrapper);
    });
}

// Remove media via event delegation
(function attachMediaRemoveHandler() {
    const preview = document.getElementById('image-preview');
    if (!preview) return;
    preview.addEventListener('click', function(e) {
        const target = e.target;
        if (target && target.classList.contains('media-remove')) {
            const idx = parseInt(target.getAttribute('data-index'));
            const media = window.dashboardSystem.productMedia[idx];
            if (media) URL.revokeObjectURL(media.url);
            window.dashboardSystem.productMedia.splice(idx, 1);
            renderProductMediaPreview();
        }
    });
})();

/**
 * Handle profile form submission
 */
function handleProfileUpdate(event) {
    event.preventDefault();
    
    const user = window.dashboardSystem.currentUser;
    
    // Update user data
    user.name = document.getElementById('full-name').value;
    user.businessName = document.getElementById('business-name').value;
    user.bio = document.getElementById('bio').value;
    user.email = document.getElementById('email').value;
    user.phone = document.getElementById('phone').value;
    user.city = document.getElementById('city').value;
    user.province = document.getElementById('province').value;
    user.address = document.getElementById('address').value;

    // Persist seller profile for global usage
    try {
        const key = (typeof getSellerKey === 'function') ? getSellerKey(user.businessName || user.name) : String((user.businessName || user.name) || '').toLowerCase();
        const profiles = JSON.parse(localStorage.getItem('sellerProfiles') || '{}');
        profiles[key] = {
            sellerKey: key,
            sellerName: user.name,
            businessName: user.businessName || user.name,
            bio: user.bio || '',
            followers: (profiles[key]?.followers) || 0,
            image: user.profilePicture || (profiles[key]?.image) || '',
            city: user.city || (profiles[key]?.city) || '',
            province: user.province || (profiles[key]?.province) || ''
        };
        localStorage.setItem('sellerProfiles', JSON.stringify(profiles));
        try { window.dispatchEvent(new CustomEvent('agri:profilesUpdated')); } catch {}
        if ('BroadcastChannel' in window) { try { new BroadcastChannel('agriProfiles').postMessage({ type: 'updated' }); } catch {} }
    } catch {}

    // Save to storage
    if (localStorage.getItem('currentUser')) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
    }

    // Update UI
    loadUserProfile();

    showToast('Profile updated successfully!');
}

/**
 * Handle profile picture upload
 */
function handleProfilePictureUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const user = window.dashboardSystem.currentUser;
            user.profilePicture = e.target.result;

            // Save to storage
            if (localStorage.getItem('currentUser')) {
                localStorage.setItem('currentUser', JSON.stringify(user));
            } else {
                sessionStorage.setItem('currentUser', JSON.stringify(user));
            }

            // Update only profile pictures without affecting form data
            updateProfilePicturesOnly(user.profilePicture);

            showToast('Profile picture updated successfully!');
        };
        reader.readAsDataURL(file);
    }
}

/**
 * Update only profile pictures without affecting form data
 */
function updateProfilePicturesOnly(profilePictureUrl) {
    // Update sidebar profile picture
    const sidebarProfilePic = document.getElementById('sidebar-profile-pic');
    if (sidebarProfilePic) sidebarProfilePic.src = profilePictureUrl || 'assets/images/farmer1.svg';

    // Update navbar profile picture
    const navProfilePic = document.getElementById('nav-profile-pic');
    if (navProfilePic) navProfilePic.src = profilePictureUrl || 'assets/images/farmer1.svg';

    // Update profile picture preview in settings
    const profilePicPreview = document.getElementById('profile-picture-preview');
    if (profilePicPreview) profilePicPreview.src = profilePictureUrl || 'assets/images/farmer1.svg';

    // Ensure sidebar elements remain hidden (maintain display only full name behavior)
    const sidebarBusinessName = document.getElementById('sidebar-business-name');
    const sidebarBio = document.getElementById('sidebar-bio');
    const sidebarLocation = document.getElementById('sidebar-location');
    const sidebarUserEmail = document.getElementById('sidebar-user-email');

    if (sidebarBusinessName) {
        sidebarBusinessName.textContent = '';
        sidebarBusinessName.style.display = 'none';
    }
    if (sidebarBio) {
        sidebarBio.textContent = '';
        sidebarBio.style.display = 'none';
    }
    if (sidebarLocation) {
        sidebarLocation.textContent = '';
        sidebarLocation.style.display = 'none';
    }
    if (sidebarUserEmail) {
        sidebarUserEmail.textContent = '';
        sidebarUserEmail.style.display = 'none';
    }
}

function updateFollowersBadge(user) {
    const el = document.getElementById('sidebar-followers-count');
    if (!el) return;
    try {
        const key = (typeof getSellerKey === 'function') ? getSellerKey(user.businessName || user.name) : String((user.businessName || user.name) || '').toLowerCase();
        const map = JSON.parse(localStorage.getItem('sellerFollowers') || '{}');
        el.textContent = Number(map[key] || 0);
    } catch { el.textContent = '0'; }
}

// Chat realtime sync from chat-system.js persisted store
function initializeChatRealtimeSync() {
    mergeChatsIntoConversations();
    window.addEventListener('agri:chatsUpdated', mergeChatsIntoConversations);
    window.addEventListener('storage', function(e) { if (e.key === 'agriChats') mergeChatsIntoConversations(); });
    if ('BroadcastChannel' in window) {
        try { const ch = new BroadcastChannel('agriChats'); ch.onmessage = function() { mergeChatsIntoConversations(); }; } catch {}
    }
}
function mergeChatsIntoConversations() {
    let chats = {};
    try { chats = JSON.parse(localStorage.getItem('agriChats') || '{}'); } catch { chats = {}; }
    const chatConvs = Object.keys(chats).map(key => {
        const thread = chats[key] || { sellerName: key, messages: [] };
        const last = thread.messages[thread.messages.length - 1] || null;
        return {
            id: 'chat_' + key,
            participantName: thread.sellerName || key,
            participantImage: 'ts/images/farmer2.svg',
            lastMessage: last ? (last.text || '') : '',
            lastMessageTime: last ? new Date(last.timestamp).toISOString() : new Date().toISOString(),
            unreadCount: 0,
            messages: (thread.messages || []).map((m, idx) => ({ id: idx + 1, sender: m.sender === 'seller' ? 'seller' : 'buyer', content: m.text, timestamp: new Date(m.timestamp).toISOString(), type: 'text' }))
        };
    });
    // Merge with existing without duplicates (prefer chats first)
    const existing = window.dashboardSystem.conversations || [];
    const mergedMap = new Map();
    chatConvs.forEach(c => mergedMap.set(c.id, c));
    existing.forEach(c => { if (!mergedMap.has(c.id)) mergedMap.set(c.id, c); });
    window.dashboardSystem.conversations = Array.from(mergedMap.values());

    // Refresh UI if on messages tabs
    if (window.dashboardSystem.activeTab === 'seller-messages') loadSellerMessages();
    if (window.dashboardSystem.activeTab === 'buyer-messages') loadBuyerMessages();
}

/**
 * Utility function to format time
 */
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
}

/**
 * Show toast notification
 */
function showToast(message) {
    // Use the existing showToast function from main.js if available
    if (typeof window.showToast === 'function') {
        window.showToast(message);
    } else {
        // Fallback toast implementation
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toast.style.cssText = `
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
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        }, 100);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => {
                if (toast.parentNode) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Make functions globally available for onclick handlers
window.viewOrderDetails = viewOrderDetails;
window.updateOrderStatus = updateOrderStatus;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.cancelOrder = cancelOrder;
window.selectConversation = selectConversation;
