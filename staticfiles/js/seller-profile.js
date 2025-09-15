// Seller Profile Page Logic

(function() {
  document.addEventListener('DOMContentLoaded', function() {
    initializeSellerProfilePage();
  });

  function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }
  function getSellerKey(name) {
    return (name || '').toLowerCase().trim();
  }
  function getCurrentUser() {
    const raw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  }

  function initializeSellerProfilePage() {
    const keyFromQuery = new URLSearchParams(window.location.search).get('seller');
    let sellerName = sessionStorage.getItem('selectedSellerName') || '';
    if (keyFromQuery) {
      // If query is key, try to find name from products
      const match = (Array.isArray(products) ? products.find(p => getSellerKey(p.seller?.name) === keyFromQuery) : null);
      if (match) sellerName = match.seller.name;
      if (!sellerName) sellerName = keyFromQuery;
    }
    if (!sellerName) {
      window.location.href = 'crops.html';
      return;
    }

    const prof = resolveSellerProfile(sellerName);
    renderHeader(prof);
    renderProductsBySeller(sellerName);
  }

  function resolveSellerProfile(sellerName) {
    const key = getSellerKey(sellerName);
    const profiles = readJson('sellerProfiles', {});
    const followersMap = readJson('sellerFollowers', {});
    const anyProduct = (Array.isArray(products) ? products.find(p => getSellerKey(p.seller?.name) === key) : null);
    const profile = profiles[key] || {
      sellerKey: key,
      sellerName: sellerName,
      businessName: `${sellerName} Farm`,
      bio: anyProduct ? `We are ${sellerName} from ${anyProduct.seller.city}, ${anyProduct.seller.province}, offering quality produce.` : `Welcome to ${sellerName} Farm!`,
      followers: Number(followersMap[key] || 0),
      image: anyProduct?.seller?.image || 'assets/images/sellers/seller-placeholder.svg',
      location: anyProduct ? `${anyProduct.seller.city}, ${anyProduct.seller.province}` : ''
    };
    // Ensure stored
    profiles[key] = profile;
    writeJson('sellerProfiles', profiles);
    return profile;
  }

  function renderHeader(profile) {
    const bcrumb = document.getElementById('seller-breadcrumb');
    if (bcrumb) bcrumb.textContent = profile.businessName || profile.sellerName;

    const img = document.getElementById('seller-profile-image');
    if (img) img.src = profile.image || 'assets/images/sellers/seller-placeholder.svg';
    const nameEl = document.getElementById('seller-business-name');
    if (nameEl) {
      if (typeof getDisplaySellerLabel === 'function') nameEl.textContent = getDisplaySellerLabel(profile.sellerName);
      else nameEl.textContent = (profile.sellerName + ' Owner Of ' + (profile.businessName || profile.sellerName)).trim();
    }
    const locEl = document.getElementById('seller-location');
    if (locEl) locEl.textContent = profile.location || '';
    const bioEl = document.getElementById('seller-bio');
    if (bioEl) bioEl.textContent = (profile.bio && profile.bio.trim().length) ? profile.bio : 'No bio provided.';

    const followersCountEl = document.getElementById('seller-followers-count');
    const followersMap = readJson('sellerFollowers', {});
    followersCountEl.textContent = Number(followersMap[profile.sellerKey] || profile.followers || 0);

    const followBtn = document.getElementById('follow-btn');
    const msgBtn = document.getElementById('message-btn');

    // Setup follow button state
    const currentUser = getCurrentUser();
    const followingKey = currentUser ? `followingSellers_${currentUser.id}` : null;
    const followingMap = followingKey ? readJson(followingKey, {}) : {};
    const isFollowing = !!followingMap[profile.sellerKey];
    updateFollowBtn(followBtn, isFollowing);

    followBtn.addEventListener('click', function() {
      const user = getCurrentUser();
      if (!user) {
        if (typeof showLoginModal === 'function') { showLoginModal(); }
        else { window.location.href = 'login.html'; }
        return;
      }
      const fKey = `followingSellers_${user.id}`;
      const fMap = readJson(fKey, {});
      const followers = readJson('sellerFollowers', {});
      if (fMap[profile.sellerKey]) {
        delete fMap[profile.sellerKey];
        followers[profile.sellerKey] = Math.max(0, Number(followers[profile.sellerKey] || 0) - 1);
      } else {
        fMap[profile.sellerKey] = true;
        followers[profile.sellerKey] = Number(followers[profile.sellerKey] || 0) + 1;
      }
      writeJson(fKey, fMap);
      writeJson('sellerFollowers', followers);
      followersCountEl.textContent = Number(followers[profile.sellerKey] || 0);
      updateFollowBtn(followBtn, !!fMap[profile.sellerKey]);
      // Notify others
      try { window.dispatchEvent(new CustomEvent('agri:followersUpdated')); } catch {}
      if ('BroadcastChannel' in window) { try { new BroadcastChannel('agriFollowers').postMessage({ type: 'updated' }); } catch {} }
    });

    msgBtn.addEventListener('click', function() {
      const sid = profile.sellerKey;
      const sname = profile.businessName || profile.sellerName;
      if (window.chatSystem && typeof window.chatSystem.openChatBox === 'function') {
        window.chatSystem.openChatBox(sid, sname);
      } else {
        if (typeof showLoginModal === 'function') { showLoginModal(); }
        else { window.location.href = 'login.html'; }
      }
    });
  }

  function updateFollowBtn(btn, isFollowing) {
    if (!btn) return;
    if (isFollowing) {
      btn.classList.remove('btn-outline-success');
      btn.classList.add('btn-success');
      btn.innerHTML = '<i class="fas fa-check me-1"></i>Following';
    } else {
      btn.classList.add('btn-outline-success');
      btn.classList.remove('btn-success');
      btn.innerHTML = '<i class="fas fa-plus me-1"></i>Follow';
    }
  }

  function renderProductsBySeller(sellerName) {
    const key = getSellerKey(sellerName);
    const list = Array.isArray(products) ? products.filter(p => getSellerKey(p.seller?.name) === key) : [];
    // Reuse global renderer for consistent UI
    if (typeof renderProducts === 'function') {
      renderProducts(list, 'seller-products-list');
      if (typeof addProductEventListeners === 'function') addProductEventListeners();
    } else {
      // Fallback simple renderer
      const container = document.getElementById('seller-products-list');
      container.innerHTML = '';
      list.forEach(p => {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-3 mb-4';
        col.innerHTML = `
          <div class="card product-card shadow-sm">
            <img src="${p.image}" class="card-img-top product-image" alt="${p.name}" data-product-id="${p.id}">
            <div class="card-body">
              <h5 class="card-title">${p.name}</h5>
              <div class="product-price mb-2">
                <span class="original-price">Rs. ${p.originalPrice.toLocaleString()}</span>
                <span class="discounted-price">Rs. ${p.discountedPrice.toLocaleString()}</span>
              </div>
              <div class="seller-info">
                <img src="${p.seller.image}" alt="${p.seller.name}" class="seller-avatar" data-seller-name="${p.seller.name}">
                <div>
                  <span class="seller-name" data-seller-name="${p.seller.name}">${(typeof getDisplaySellerLabel === 'function') ? getDisplaySellerLabel(p.seller.name) : ((typeof getBusinessNameForSeller === 'function') ? getBusinessNameForSeller(p.seller.name) : p.seller.name)}</span><br>
                  <small class="text-muted">${(typeof getSellerLocation === 'function') ? getSellerLocation(p.seller.name) : (p.seller.province + ', ' + p.seller.city)}</small>
                </div>
              </div>
              <div class="d-flex justify-content-between">
                <button class="btn btn-sm btn-outline-success add-to-cart-btn" data-product-id="${p.id}">Add to Cart</button>
                <button class="btn btn-sm btn-outline-primary chat-btn" data-product-id="${p.id}" data-seller-name="${p.seller.name}">Chat</button>
                <button class="btn btn-sm btn-success order-now-btn" data-product-id="${p.id}">Order Now</button>
              </div>
            </div>
          </div>`;
        container.appendChild(col);
      });
    }
  }
  // Realtime updates from dashboard/profile changes
  window.addEventListener('agri:profilesUpdated', function(){
    const keyFromQuery = new URLSearchParams(window.location.search).get('seller');
    const sellerName = sessionStorage.getItem('selectedSellerName') || '';
    const name = sellerName || keyFromQuery || '';
    if (name) {
      const prof = resolveSellerProfile(name);
      renderHeader(prof);
    }
  });
})();
