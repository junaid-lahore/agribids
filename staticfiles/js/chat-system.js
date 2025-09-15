// Agribids - Chat System JavaScript

// Global variables for chat system
let activeChats = {}; // Store active chat sessions by seller ID
let chatMessages = {}; // Store chat messages by seller ID

// Initialize chat system
document.addEventListener('DOMContentLoaded', function() {
    // Initialize chat system
    initializeChatSystem();
});

// Main initialization function for chat system
function initializeChatSystem() {
    // Create chat container if it doesn't exist
    if (!document.querySelector('.chat-container')) {
        createChatContainer();
    }

    // Load persisted chats and attach realtime sync
    loadChatsFromStorage();
    attachChatRealtimeSync();

    // Add chat buttons to product cards
    addChatButtonsToProducts();
}

// Create chat container
function createChatContainer() {
    const chatContainer = document.createElement('div');
    chatContainer.className = 'chat-container';
    chatContainer.innerHTML = `
        <div class="chat-header">
            <h5>Chat with <span class="seller-name">Seller</span></h5>
            <button class="chat-close">&times;</button>
        </div>
        <div class="chat-messages"></div>
        <div class="chat-input-container">
            <input type="text" class="chat-input" placeholder="Type your message...">
            <button class="chat-send">Send</button>
        </div>
    `;
    
    document.body.appendChild(chatContainer);
    
    // Add event listener for close button
    const closeButton = chatContainer.querySelector('.chat-close');
    closeButton.addEventListener('click', function() {
        closeChatBox();
    });
    
    // Add event listener for send button
    const sendButton = chatContainer.querySelector('.chat-send');
    sendButton.addEventListener('click', function() {
        sendMessage();
    });
    
    // Add event listener for input field (press Enter to send)
    const inputField = chatContainer.querySelector('.chat-input');
    inputField.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

// Add chat buttons to product cards
function addChatButtonsToProducts() {
    // Check if we're on the product detail page
    const isProductDetailPage = window.location.pathname.includes('product-detail.html');
    
    // If we're on the product detail page, add the chat button
    if (isProductDetailPage) {
        // Get product ID from sessionStorage
        const productId = parseInt(sessionStorage.getItem('selectedProductId'));
        
        if (productId) {
            // Find the product
            const product = products.find(p => p.id === productId);
            
            if (product) {
                // Add chat button to product detail page
                addChatButtonToDetailPage(product);
            }
        }
    }
    
    // Add chat buttons to product cards on other pages
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const addToCartBtn = card.querySelector('.add-to-cart-btn');
        if (addToCartBtn) {
            const productId = parseInt(addToCartBtn.getAttribute('data-product-id'));
            const product = products.find(p => p.id === productId);
            
            if (product) {
                addChatButtonToCard(card, product);
            }
        }
    });
}

// Helpers
function ensureChatThread(sellerId, sellerName) {
    if (!chatMessages[sellerId]) {
        chatMessages[sellerId] = { sellerName: sellerName || String(sellerId), messages: [] };
        saveChatsToStorage();
    } else if (sellerName && !chatMessages[sellerId].sellerName) {
        chatMessages[sellerId].sellerName = sellerName;
        saveChatsToStorage();
    }
}

// Open chat box with specific seller
function openChatBox(sellerId, sellerName) {
    // Check if user is logged in
    const isLoggedIn = checkUserLoggedIn();
    
    if (!isLoggedIn) {
        // Store the chat info for redirection after login
        if (window.pendingChatRedirect === undefined) {
            // If auth-components.js is not loaded yet, create the variable
            window.pendingChatRedirect = { sellerId, sellerName };
        } else {
            // Use the variable from auth-components.js
            window.pendingChatRedirect = { sellerId, sellerName };
        }
        
        // Show login modal
        showLoginModal();
        return;
    }
    
    const chatContainer = document.querySelector('.chat-container');
    const sellerNameElement = chatContainer.querySelector('.seller-name');
    const chatMessagesContainer = chatContainer.querySelector('.chat-messages');

    ensureChatThread(sellerId, sellerName);
    const thread = chatMessages[sellerId];

    // Set seller name in chat header
    sellerNameElement.textContent = thread.sellerName || sellerName || String(sellerId);

    // Clear previous messages
    chatMessagesContainer.innerHTML = '';

    // Load existing messages for this seller
    loadChatMessages(sellerId);

    // Set current active seller ID
    chatContainer.setAttribute('data-seller-id', sellerId);
    
    // Show chat box with animation
    chatContainer.classList.add('active');
    
    // Mark this chat as active
    activeChats[sellerId] = true;
}

// Close chat box
function closeChatBox() {
    const chatContainer = document.querySelector('.chat-container');
    chatContainer.classList.remove('active');
    
    // Get current seller ID
    const sellerId = chatContainer.getAttribute('data-seller-id');
    
    // Mark this chat as inactive
    if (sellerId) {
        activeChats[sellerId] = false;
    }
}

// Load chat messages for a specific seller
function loadChatMessages(sellerId) {
    const chatMessagesContainer = document.querySelector('.chat-messages');
    
    ensureChatThread(sellerId);

    // Clear previous messages
    chatMessagesContainer.innerHTML = '';

    // Load messages
    chatMessages[sellerId].messages.forEach(message => {
        const messageElement = document.createElement('div');
        messageElement.className = `message message-${message.sender}`;
        messageElement.textContent = message.text;
        chatMessagesContainer.appendChild(messageElement);
    });
    
    // Scroll to bottom
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
}

// Send message
function sendMessage() {
    const chatContainer = document.querySelector('.chat-container');
    const inputField = chatContainer.querySelector('.chat-input');
    const message = inputField.value.trim();
    
    // Get current seller ID
    const sellerId = chatContainer.getAttribute('data-seller-id');
    
    if (message && sellerId) {
        // Add message to chat
        addMessage(sellerId, 'user', message);
        
        // Clear input field
        inputField.value = '';
        
        // Auto-reply (for demo)
        setTimeout(() => {
            const replies = [
                "Hello! Thanks for your message.",
                "I'll get back to you shortly.",
                "Thank you for your interest in my products!",
                "How can I help you today?",
                "I appreciate your message. Let me check that for you."
            ];
            
            // Select random reply
            const randomReply = replies[Math.floor(Math.random() * replies.length)];
            
            // Add seller reply
            addMessage(sellerId, 'seller', randomReply);
        }, 1000);
    }
}

// Add message to chat
function addMessage(sellerId, sender, text) {
    const chatMessagesContainer = document.querySelector('.chat-messages');
    
    ensureChatThread(sellerId);

    // Create message object
    const messageObj = {
        sender: sender,
        text: text,
        timestamp: new Date().getTime()
    };

    // Add to messages array
    chatMessages[sellerId].messages.push(messageObj);
    saveChatsToStorage();
    
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.className = `message message-${sender}`;
    messageElement.textContent = text;
    chatMessagesContainer.appendChild(messageElement);
    
    // Scroll to bottom
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
}

// Add chat button to product card
function addChatButtonToCard(productCard, product) {
    // Find the buttons container
    const buttonsContainer = productCard.querySelector('.card-buttons');
    
    if (buttonsContainer) {
        // Get existing buttons
        const addToCartBtn = buttonsContainer.querySelector('.add-to-cart-btn');
        const orderNowBtn = buttonsContainer.querySelector('.order-now-btn');
        
        // Create chat button
        const chatButton = document.createElement('button');
        chatButton.className = 'btn btn-outline-secondary chat-btn';
        chatButton.innerHTML = '<i class="fas fa-comments"></i> Chat';
        const sid = (typeof getSellerKey === 'function') ? getSellerKey(product.seller.name) : String(product.seller.name).toLowerCase();
        chatButton.setAttribute('data-seller-id', sid);
        chatButton.setAttribute('data-seller-name', product.seller.name);
        
        // Add click event listener
        chatButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const sellerId = this.getAttribute('data-seller-id');
            const sellerName = this.getAttribute('data-seller-name');
            
            openChatBox(sellerId, sellerName);
        });
        
        // Insert chat button between Add to Cart and Order Now buttons
        if (addToCartBtn && orderNowBtn) {
            buttonsContainer.insertBefore(chatButton, orderNowBtn);
        }
    }
}

// Add chat button to product detail page
function addChatButtonToDetailPage(product) {
    // Find the buttons container
    const buttonsContainer = document.querySelector('.d-grid.gap-2.d-md-block.mb-4');
    
    if (buttonsContainer && product) {
        // Get existing buttons
        const addToCartBtn = document.getElementById('add-to-cart-btn');
        const orderNowBtn = document.getElementById('order-now-btn');
        
        // Create chat button
        const chatButton = document.createElement('button');
        chatButton.className = 'btn btn-outline-secondary btn-lg chat-btn';
        chatButton.id = 'chat-btn';
        chatButton.innerHTML = '<i class="fas fa-comments me-2"></i>Chat with Seller';
        
        // Add click event listener
        chatButton.addEventListener('click', function() {
            const sid = (typeof getSellerKey === 'function') ? getSellerKey(product.seller.name) : String(product.seller.name).toLowerCase();
            const sname = (typeof getBusinessNameForSeller === 'function') ? getBusinessNameForSeller(product.seller.name) : product.seller.name;
            openChatBox(sid, sname);
        });
        
        // Insert chat button between Add to Cart and Order Now buttons
        if (addToCartBtn && orderNowBtn) {
            buttonsContainer.insertBefore(chatButton, orderNowBtn);
        }
    }
}

/**
 * Check if user is logged in
 * @returns {boolean} True if user is logged in, false otherwise
 */
function checkUserLoggedIn() {
    // Check if auth-components.js has set currentUser
    if (window.currentUser !== undefined) {
        return window.currentUser !== null;
    }
    
    // If auth-components.js is not loaded, check localStorage/sessionStorage directly
    const savedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    return savedUser !== null;
}

/**
 * Show login modal for unauthenticated users
 */
function showLoginModal() {
    // Check if we already have an auth modal
    if (document.getElementById('authModal')) {
        // Show existing modal
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('authModal'));
        modal.show();
        return;
    }
    
    // Create modal element
    const modalHTML = `
        <div class="modal fade" id="authModal" tabindex="-1" aria-labelledby="authModalLabel" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="authModalLabel">Login Required</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <p class="mb-4">Please login or signup to chat with sellers.</p>
                        <div id="auth-modal-container"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Initialize modal
    const modal = new bootstrap.Modal(document.getElementById('authModal'));
    
    // Load auth components into modal
    const authContainer = document.getElementById('auth-modal-container');
    
    // Check if auth-components.js is loaded
    if (typeof loadAuthComponents === 'function') {
        loadAuthComponents(authContainer);
        initializeAuthEventListeners();
    } else {
        // If auth-components.js is not loaded, load it dynamically
        const script = document.createElement('script');
        script.src = 'js/auth-components.js';
        script.onload = function() {
            if (typeof loadAuthComponents === 'function') {
                loadAuthComponents(authContainer);
                initializeAuthEventListeners();
            }
        };
        document.head.appendChild(script);
    }
    
    // Show modal
    modal.show();
}

function loadChatsFromStorage() {
    try {
        const raw = localStorage.getItem('agriChats') || '{}';
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') chatMessages = obj; else chatMessages = {};
    } catch { chatMessages = {}; }
}
function saveChatsToStorage() {
    try { localStorage.setItem('agriChats', JSON.stringify(chatMessages)); } catch {}
    try { window.dispatchEvent(new CustomEvent('agri:chatsUpdated')); } catch {}
    if ('BroadcastChannel' in window) {
        try { new BroadcastChannel('agriChats').postMessage({ type: 'updated' }); } catch {}
    }
}
function attachChatRealtimeSync() {
    window.addEventListener('storage', function(e) { if (e.key === 'agriChats') loadChatsFromStorage(); });
    if ('BroadcastChannel' in window) {
        try {
            const ch = new BroadcastChannel('agriChats');
            ch.onmessage = function() { loadChatsFromStorage(); };
        } catch {}
    }
}

// Export functions for use in other files
window.chatSystem = {
    addChatButtonToCard,
    addChatButtonToDetailPage,
    openChatBox
};
