// Global state
let currentUser = null;
let authToken = null;
let dishes = [];
let cart = [];
let wishlist = [];
let wishlistDishIds = [];
let currentOrders = [];
let selectedPaymentMethod = null;

// API Base URL
const API_BASE = '/api';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
});

// Check authentication
function checkAuth() {
    authToken = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (authToken && userData) {
        currentUser = JSON.parse(userData);
        if (currentUser.isAdmin) {
            showAdminPage();
        } else {
            showHomePage();
        }
    } else {
        showAuthPage();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Auth tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.dataset.tab;
            switchTab(tab);
        });
    });

    // Signup form
    document.getElementById('signup-form').addEventListener('submit', handleSignup);

    // Login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);

    // Profile form
    document.getElementById('profile-form').addEventListener('submit', handleProfileUpdate);
}

// Switch auth tabs
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`${tab}-form`).classList.add('active');
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const phone = document.getElementById('signup-phone').value;
    const password = document.getElementById('signup-password').value;
    const errorDiv = document.getElementById('signup-error');

    try {
        const response = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('userData', JSON.stringify(currentUser));
            if (currentUser.isAdmin) {
                showAdminPage();
            } else {
                showHomePage();
            }
        } else {
            errorDiv.textContent = data.message || 'Signup failed';
        }
    } catch (error) {
        errorDiv.textContent = 'Network error. Please try again.';
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    const phone = document.getElementById('login-phone').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('userData', JSON.stringify(currentUser));
            showHomePage();
        } else {
            errorDiv.textContent = data.message || 'Login failed';
        }
    } catch (error) {
        errorDiv.textContent = 'Network error. Please try again.';
    }
}

// Show pages
function showAuthPage() {
    showPage('auth-page');
}

function showHomePage() {
    showPage('home-page');
    if (currentUser) {
        document.getElementById('user-name').textContent = currentUser.name;
        // Show admin link if user is admin
        const adminLink = document.getElementById('admin-link');
        if (adminLink) {
            adminLink.style.display = currentUser.isAdmin ? 'block' : 'none';
        }
    }
    loadDishes();
    loadCart();
    loadWishlist();
    updateCartCount();
    updateWishlistCount();
}

function showPaymentPage() {
    showPage('payment-page');
    loadPaymentDetails();
}

function showTrackingPage() {
    showPage('tracking-page');
    loadOrders();
}

function showThankYouPage() {
    showPage('thankyou-page');
}

function showProfilePage() {
    showPage('profile-page');
    loadProfile();
}

function showAdminPage() {
    showPage('admin-page');
    showAdminTab('orders');
    loadAdminOrders();
}

function showHome() {
    if (currentUser && currentUser.isAdmin) {
        // Admin can switch between admin and home
        showHomePage();
    } else {
        showHomePage();
    }
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

// Load dishes
async function loadDishes() {
    try {
        const response = await fetch(`${API_BASE}/dishes`);
        dishes = await response.json();
        renderDishes(dishes);
    } catch (error) {
        console.error('Error loading dishes:', error);
    }
}

// Render dishes
function renderDishes(dishesToRender) {
    const container = document.getElementById('dishes-container');
    container.innerHTML = '';

    dishesToRender.forEach(dish => {
        const isInWishlist = wishlistDishIds.includes(dish._id);
        const card = document.createElement('div');
        card.className = 'dish-card';
        card.innerHTML = `
            <video class="dish-video" autoplay muted loop playsinline>
                <source src="${dish.videoUrl}" type="video/mp4">
            </video>
            <div class="dish-info">
                <div class="dish-header">
                    <div class="dish-name">${dish.name}</div>
                    <div class="dish-price">₹${dish.price}</div>
                </div>
                <div class="dish-tags">
                    <span class="tag ${dish.isVeg ? 'veg' : 'nonveg'}">${dish.isVeg ? 'Veg' : 'Non-Veg'}</span>
                    <span class="tag ${dish.availability ? 'available' : 'unavailable'}">${dish.availability ? 'Available' : 'Unavailable'}</span>
                </div>
                <div class="restaurant-name">${dish.restaurant?.name || 'Restaurant'}</div>
                <div class="dish-actions">
                    <button class="btn-add-cart" onclick="addToCart('${dish._id}')">Add to Cart</button>
                    <button class="btn-wishlist ${isInWishlist ? 'active' : ''}" onclick="toggleWishlist('${dish._id}')">
                        ${isInWishlist ? '❤️ In Wishlist' : '🤍 Wishlist'}
                    </button>
                    <button class="btn-place-order" onclick="placeOrder('${dish._id}')">Order</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Apply filters
function applyFilters() {
    const isVeg = document.getElementById('filter-veg').checked;
    const isNonVeg = document.getElementById('filter-nonveg').checked;
    const category = document.getElementById('category-filter').value;
    const sortBy = document.getElementById('sort-filter').value;
    const maxPrice = document.getElementById('price-range').value;

    let filtered = [...dishes];

    // Veg/Non-Veg filter
    if (isVeg && !isNonVeg) {
        filtered = filtered.filter(d => d.isVeg);
    } else if (!isVeg && isNonVeg) {
        filtered = filtered.filter(d => !d.isVeg);
    }

    // Category filter
    if (category) {
        filtered = filtered.filter(d => d.category === category);
    }

    // Price filter
    filtered = filtered.filter(d => d.price <= maxPrice);

    // Sort
    if (sortBy === 'priceLow') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceHigh') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popular') {
        filtered.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    }

    renderDishes(filtered);
}

// Update price display
function updatePriceDisplay() {
    const maxPrice = document.getElementById('price-range').value;
    document.getElementById('max-price-display').textContent = maxPrice;
    applyFilters();
}

// Add to cart
async function addToCart(dishId) {
    if (!authToken) {
        alert('Please login first');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ dishId, quantity: 1 })
        });

        if (response.ok) {
            await loadCart();
            updateCartCount();
            alert('Added to cart!');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
    }
}

// Load cart
async function loadCart() {
    if (!authToken) return;

    try {
        const response = await fetch(`${API_BASE}/cart`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const cartData = await response.json();
            cart = cartData.items || [];
        }
    } catch (error) {
        console.error('Error loading cart:', error);
    }
}

// Update cart count
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

// Show cart modal
function showCart() {
    if (!authToken) {
        alert('Please login first');
        return;
    }

    const modal = document.getElementById('cart-modal');
    modal.classList.add('show');
    renderCart();
}

// Render cart
function renderCart() {
    const container = document.getElementById('cart-items');
    const summary = document.getElementById('cart-summary');
    
    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty</p>';
        summary.innerHTML = '';
        return;
    }

    container.innerHTML = '';
    let itemsTotal = 0;

    cart.forEach(item => {
        const dish = item.dish;
        const itemTotal = dish.price * item.quantity;
        itemsTotal += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${dish.name}</div>
                <div class="cart-item-restaurant">${dish.restaurant?.name || 'Restaurant'}</div>
                <div class="cart-item-controls">
                    <button class="quantity-btn" onclick="updateCartQuantity('${item._id}', ${item.quantity - 1})">-</button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" 
                        onchange="updateCartQuantity('${item._id}', this.value)">
                    <button class="quantity-btn" onclick="updateCartQuantity('${item._id}', ${item.quantity + 1})">+</button>
                    <span style="margin-left: 20px; font-weight: 600;">₹${itemTotal}</span>
                    <button class="quantity-btn remove-btn" title="Remove item" onclick="removeFromCart('${item._id}')">✕</button>
                </div>
                <textarea class="special-instructions" placeholder="Special instructions..." 
                    onchange="updateCartInstructions('${item._id}', this.value)">${item.specialInstructions || ''}</textarea>
            </div>
        `;
        container.appendChild(cartItem);
    });

    const tax = 0;
    const deliveryCharges = 0;
    const total = itemsTotal;

    summary.innerHTML = `
        <div class="summary-row">
            <span>Items Total:</span>
            <span>₹${itemsTotal.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Tax (18%):</span>
            <span>₹${tax.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Delivery Charges:</span>
            <span>₹${deliveryCharges}</span>
        </div>
        <div class="summary-row summary-total">
            <span>Total:</span>
            <span>₹${total.toFixed(2)}</span>
        </div>
    `;
}

// Update cart quantity
async function updateCartQuantity(itemId, quantity) {
    if (quantity < 1) {
        await removeFromCart(itemId);
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/cart/update/${itemId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ quantity: parseInt(quantity) })
        });

        if (response.ok) {
            await loadCart();
            renderCart();
            updateCartCount();
        }
    } catch (error) {
        console.error('Error updating cart:', error);
    }
}

// Update cart instructions
async function updateCartInstructions(itemId, instructions) {
    try {
        await fetch(`${API_BASE}/cart/update/${itemId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ specialInstructions: instructions })
        });
    } catch (error) {
        console.error('Error updating instructions:', error);
    }
}

// Remove from cart
async function removeFromCart(itemId) {
    try {
        const response = await fetch(`${API_BASE}/cart/remove/${itemId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            await loadCart();
            renderCart();
            updateCartCount();
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
    }
}

// Close cart
function closeCart() {
    document.getElementById('cart-modal').classList.remove('show');
}

// Place order (single dish)
async function placeOrder(dishId) {
    await addToCart(dishId);
    showCart();
}

// Proceed to payment
function proceedToPayment() {
    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }
    closeCart();
    showPaymentPage();
}

// Load payment details
function loadPaymentDetails() {
    const container = document.getElementById('payment-details');
    const itemsTotal = cart.reduce((sum, item) => sum + (item.dish.price * item.quantity), 0);
    const tax = 0;
    const deliveryCharges = 0;
    const total = itemsTotal;

    container.innerHTML = `
        <div style="margin: 20px 0; padding: 20px; background: #f9f9f9; border-radius: 10px;">
            <h3>Order Summary</h3>
            <p>Items: ₹${itemsTotal.toFixed(2)}</p>
            <p>Tax: ₹${tax.toFixed(2)}</p>
            <p>Delivery: ₹${deliveryCharges}</p>
            <p style="font-size: 20px; font-weight: 700; margin-top: 10px;">Total: ₹${total.toFixed(2)}</p>
        </div>
    `;
}

// Select payment method
function selectPayment(method) {
    selectedPaymentMethod = method;
    document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
    event.target.closest('.payment-option').classList.add('selected');
    document.getElementById('confirm-payment-btn').disabled = false;
}

// Confirm payment (PhonePe UPI simulated)
async function confirmPayment() {
    if (!selectedPaymentMethod) {
        alert('Please select a payment method');
        return;
    }

    try {
        // Basic PhonePe UPI intent (simulated)
        // In production, integrate PhonePe PGW / intent flow and verify on backend.
        const upiUrl = `upi://pay?pa=merchant@upi&pn=FoodDelivery&cu=INR`;
        const proceed = confirm('We will open PhonePe (UPI). After completing payment, click OK to place order.');
        if (proceed) {
            // Attempt to open UPI intent (will work on mobile; desktop shows no-op)
            window.location.href = upiUrl;
        }

        // Create order immediately after confirmation (simulated success)
        const orderResponse = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (orderResponse.ok) {
            currentOrders = await orderResponse.json();
            showThankYouPage();
            await loadCart();
            updateCartCount();
        } else {
            alert('Order creation failed. Please try again.');
        }

    } catch (error) {
        console.error('Error processing payment:', error);
        alert('Payment processing failed. Please try again.');
    }
}

// Load orders
async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders/my-orders`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const orders = await response.json();
            renderOrders(orders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Render orders
function renderOrders(orders) {
    const container = document.getElementById('orders-list');
    container.innerHTML = '';

    orders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        
        const statusIndex = ['Accepted', 'Preparing', 'Delivered'].indexOf(order.deliveryStatus);
        
        orderCard.innerHTML = `
            <h3>Order #${order.orderNumber}</h3>
            <p>Restaurant: ${order.restaurant?.name || 'Unknown'}</p>
            <p>Total: ₹${order.totalAmount.toFixed(2)}</p>
            <div class="status-timeline">
                <div class="status-step ${statusIndex >= 0 ? 'active' : ''} ${statusIndex > 0 ? 'completed' : ''}">
                    <div class="status-circle">1</div>
                    <div>Accepted</div>
                </div>
                <div class="status-step ${statusIndex >= 1 ? 'active' : ''} ${statusIndex > 1 ? 'completed' : ''}">
                    <div class="status-circle">2</div>
                    <div>Preparing</div>
                </div>
                <div class="status-step ${statusIndex >= 2 ? 'active' : ''} ${statusIndex > 1 ? 'completed' : ''}">
                    <div class="status-circle">3</div>
                    <div>Delivered</div>
                </div>
            </div>
        `;
        container.appendChild(orderCard);
    });

    // Poll for updates
    setTimeout(loadOrders, 5000);
}

// Reorder
function reorder() {
    showHomePage();
}

// Toggle dropdown
function toggleDropdown() {
    document.getElementById('dropdown-menu').classList.toggle('show');
}

// Show profile
function showProfile() {
    showPage('profile-page');
    loadProfile();
}

function showProfilePage() {
    showProfile();
}

// Load profile
function loadProfile() {
    document.getElementById('profile-name').value = currentUser.name;
    document.getElementById('profile-phone').value = currentUser.phone;
}

// Handle profile update
async function handleProfileUpdate(e) {
    e.preventDefault();
    const name = document.getElementById('profile-name').value;
    const phone = document.getElementById('profile-phone').value;
    const password = document.getElementById('profile-password').value;

    const body = { name, phone };
    if (password) body.password = password;

    try {
        const response = await fetch(`${API_BASE}/auth/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(body)
        });

        if (response.ok) {
            alert('Profile updated successfully');
            currentUser.name = name;
            currentUser.phone = phone;
            localStorage.setItem('userData', JSON.stringify(currentUser));
            document.getElementById('user-name').textContent = name;
        }
    } catch (error) {
        console.error('Error updating profile:', error);
    }
}

// Logout
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    authToken = null;
    currentUser = null;
    cart = [];
    showAuthPage();
}

// Load wishlist
async function loadWishlist() {
    if (!authToken) return;

    try {
        const response = await fetch(`${API_BASE}/wishlist`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            wishlist = await response.json();
            wishlistDishIds = wishlist.map(dish => dish._id);
            updateWishlistCount();
        }
    } catch (error) {
        console.error('Error loading wishlist:', error);
    }
}

// Toggle wishlist
async function toggleWishlist(dishId) {
    if (!authToken) {
        alert('Please login first');
        return;
    }

    const isInWishlist = wishlistDishIds.includes(dishId);

    try {
        if (isInWishlist) {
            // Remove from wishlist
            const response = await fetch(`${API_BASE}/wishlist/remove/${dishId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${authToken}` }
            });

            if (response.ok) {
                const data = await response.json();
                wishlist = data.wishlist;
                wishlistDishIds = wishlist.map(dish => dish._id);
                updateWishlistCount();
                applyFilters(); // Refresh dish cards
            }
        } else {
            // Add to wishlist
            const response = await fetch(`${API_BASE}/wishlist/add/${dishId}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${authToken}` }
            });

            if (response.ok) {
                const data = await response.json();
                wishlist = data.wishlist;
                wishlistDishIds = wishlist.map(dish => dish._id);
                updateWishlistCount();
                applyFilters(); // Refresh dish cards
            }
        }
    } catch (error) {
        console.error('Error toggling wishlist:', error);
        alert('Error updating wishlist');
    }
}

// Update wishlist count
function updateWishlistCount() {
    const count = wishlist.length;
    const countElement = document.getElementById('wishlist-count');
    if (countElement) {
        countElement.textContent = count;
    }
}

// Show wishlist modal
function showWishlist() {
    if (!authToken) {
        alert('Please login first');
        return;
    }

    const modal = document.getElementById('wishlist-modal');
    modal.classList.add('show');
    renderWishlist();
}

// Render wishlist
function renderWishlist() {
    const container = document.getElementById('wishlist-items');
    
    if (wishlist.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px;">Your wishlist is empty</p>';
        return;
    }

    container.innerHTML = '';
    wishlist.forEach(dish => {
        const card = document.createElement('div');
        card.className = 'dish-card';
        card.innerHTML = `
            <video class="dish-video" autoplay muted loop playsinline>
                <source src="${dish.videoUrl}" type="video/mp4">
            </video>
            <div class="dish-info">
                <div class="dish-header">
                    <div class="dish-name">${dish.name}</div>
                    <div class="dish-price">₹${dish.price}</div>
                </div>
                <div class="dish-tags">
                    <span class="tag ${dish.isVeg ? 'veg' : 'nonveg'}">${dish.isVeg ? 'Veg' : 'Non-Veg'}</span>
                    <span class="tag ${dish.availability ? 'available' : 'unavailable'}">${dish.availability ? 'Available' : 'Unavailable'}</span>
                </div>
                <div class="restaurant-name">${dish.restaurant?.name || 'Restaurant'}</div>
                <div class="dish-actions">
                    <button class="btn-add-cart" onclick="addToCart('${dish._id}')">Add to Cart</button>
                    <button class="btn-wishlist active" onclick="toggleWishlist('${dish._id}'); renderWishlist();">❤️ Remove</button>
                    <button class="btn-place-order" onclick="placeOrder('${dish._id}')">Order</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Close wishlist
function closeWishlist() {
    document.getElementById('wishlist-modal').classList.remove('show');
}

// Admin functions
function showAdminTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-content').forEach(c => c.classList.remove('active'));
    
    document.querySelector(`[onclick="showAdminTab('${tab}')"]`).classList.add('active');
    document.getElementById(`admin-${tab}`).classList.add('active');

    if (tab === 'orders') loadAdminOrders();
    else if (tab === 'dishes') loadAdminDishes();
    else if (tab === 'restaurants') loadAdminRestaurants();
    else if (tab === 'analytics') loadAdminAnalytics();
    else if (tab === 'users') loadAdminUsers();
}

// Load admin orders
async function loadAdminOrders() {
    try {
        const response = await fetch(`${API_BASE}/admin/orders`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const orders = await response.json();
            renderAdminOrders(orders);
        }
    } catch (error) {
        console.error('Error loading admin orders:', error);
    }
}

// Render admin orders
function renderAdminOrders(orders) {
    const container = document.getElementById('admin-orders-list');
    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${orders.map(order => `
                    <tr>
                        <td>${order.orderNumber}</td>
                        <td>${order.user?.name || 'N/A'}</td>
                        <td>${order.user?.phone || 'N/A'}</td>
                        <td>${order.items.map(i => `${i.dish.name} (x${i.quantity})`).join(', ')}</td>
                        <td>₹${order.totalAmount.toFixed(2)}</td>
                        <td>${order.paymentStatus}</td>
                        <td>
                            <select onchange="updateOrderStatus('${order._id}', this.value)">
                                <option value="Accepted" ${order.deliveryStatus === 'Accepted' ? 'selected' : ''}>Accepted</option>
                                <option value="Preparing" ${order.deliveryStatus === 'Preparing' ? 'selected' : ''}>Preparing</option>
                                <option value="Delivered" ${order.deliveryStatus === 'Delivered' ? 'selected' : ''}>Delivered</option>
                            </select>
                        </td>
                        <td>
                            <button onclick="viewOrderDetails('${order._id}')">View</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Update order status
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ deliveryStatus: status })
        });

        if (response.ok) {
            loadAdminOrders();
        }
    } catch (error) {
        console.error('Error updating order status:', error);
    }
}

// Load admin dishes
async function loadAdminDishes() {
    try {
        const response = await fetch(`${API_BASE}/dishes`);
        if (response.ok) {
            const dishes = await response.json();
            renderAdminDishes(dishes);
        }
    } catch (error) {
        console.error('Error loading admin dishes:', error);
    }
}

// Render admin dishes
function renderAdminDishes(dishes) {
    const container = document.getElementById('admin-dishes-list');
    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Video URL</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Veg/Non-Veg</th>
                    <th>Availability</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${dishes.map(dish => `
                    <tr>
                        <td>${dish.name}</td>
                        <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${dish.videoUrl}">${dish.videoUrl}</td>
                        <td>₹${dish.price}</td>
                        <td>${dish.category}</td>
                        <td>${dish.isVeg ? 'Veg' : 'Non-Veg'}</td>
                        <td>${dish.availability ? 'Yes' : 'No'}</td>
                        <td>
                            <button onclick="editDish('${dish._id}')">Edit</button>
                            <button onclick="deleteDish('${dish._id}')">Delete</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Edit dish
async function editDish(dishId) {
    try {
        const response = await fetch(`${API_BASE}/dishes/${dishId}`);
        if (response.ok) {
            const dish = await response.json();
            
            // Populate form
            document.getElementById('edit-dish-id').value = dish._id;
            document.getElementById('edit-dish-name').value = dish.name;
            document.getElementById('edit-dish-videoUrl').value = dish.videoUrl;
            document.getElementById('edit-dish-price').value = dish.price;
            document.getElementById('edit-dish-category').value = dish.category;
            document.getElementById('edit-dish-isVeg').checked = dish.isVeg;
            document.getElementById('edit-dish-availability').checked = dish.availability;
            
            // Load restaurants
            const restaurantsResponse = await fetch(`${API_BASE}/restaurants`);
            if (restaurantsResponse.ok) {
                const restaurants = await restaurantsResponse.json();
                const restaurantSelect = document.getElementById('edit-dish-restaurant');
                restaurantSelect.innerHTML = '<option value="">Select Restaurant</option>';
                restaurants.forEach(rest => {
                    const option = document.createElement('option');
                    option.value = rest._id;
                    option.textContent = rest.name;
                    option.selected = rest._id === dish.restaurant._id || rest._id === dish.restaurant;
                    restaurantSelect.appendChild(option);
                });
            }
            
            // Show modal
            document.getElementById('edit-dish-modal').classList.add('show');
        }
    } catch (error) {
        console.error('Error loading dish:', error);
        alert('Error loading dish details');
    }
}

// Close edit dish modal
function closeEditDishModal() {
    document.getElementById('edit-dish-modal').classList.remove('show');
}

// Handle edit dish form submission
document.addEventListener('DOMContentLoaded', () => {
    const editForm = document.getElementById('edit-dish-form');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const dishId = document.getElementById('edit-dish-id').value;
            const dishData = {
                name: document.getElementById('edit-dish-name').value,
                videoUrl: document.getElementById('edit-dish-videoUrl').value,
                price: parseFloat(document.getElementById('edit-dish-price').value),
                category: document.getElementById('edit-dish-category').value,
                isVeg: document.getElementById('edit-dish-isVeg').checked,
                availability: document.getElementById('edit-dish-availability').checked,
                restaurant: document.getElementById('edit-dish-restaurant').value
            };

            try {
                const response = await fetch(`${API_BASE}/dishes/${dishId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify(dishData)
                });

                if (response.ok) {
                    alert('Dish updated successfully!');
                    closeEditDishModal();
                    loadAdminDishes();
                    loadDishes(); // Refresh home page dishes
                } else {
                    const error = await response.json();
                    alert(error.message || 'Failed to update dish');
                }
            } catch (error) {
                console.error('Error updating dish:', error);
                alert('Error updating dish');
            }
        });
    }
});

// Delete dish
async function deleteDish(dishId) {
    if (!confirm('Are you sure you want to delete this dish?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/dishes/${dishId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            alert('Dish deleted successfully!');
            loadAdminDishes();
            loadDishes(); // Refresh home page dishes
        } else {
            alert('Failed to delete dish');
        }
    } catch (error) {
        console.error('Error deleting dish:', error);
        alert('Error deleting dish');
    }
}

// Show add dish modal
async function showAddDishModal() {
    // Load restaurants
    const restaurantsResponse = await fetch(`${API_BASE}/restaurants`);
    if (restaurantsResponse.ok) {
        const restaurants = await restaurantsResponse.json();
        const restaurantSelect = document.getElementById('add-dish-restaurant');
        restaurantSelect.innerHTML = '<option value="">Select Restaurant</option>';
        restaurants.forEach(rest => {
            const option = document.createElement('option');
            option.value = rest._id;
            option.textContent = rest.name;
            restaurantSelect.appendChild(option);
        });
    }
    
    // Reset form
    document.getElementById('add-dish-form').reset();
    document.getElementById('add-dish-modal').classList.add('show');
}

// Close add dish modal
function closeAddDishModal() {
    document.getElementById('add-dish-modal').classList.remove('show');
}

// Handle add dish form submission
document.addEventListener('DOMContentLoaded', () => {
    const addForm = document.getElementById('add-dish-form');
    if (addForm) {
        addForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const dishData = {
                name: document.getElementById('add-dish-name').value,
                videoUrl: document.getElementById('add-dish-videoUrl').value,
                price: parseFloat(document.getElementById('add-dish-price').value),
                category: document.getElementById('add-dish-category').value,
                isVeg: document.getElementById('add-dish-isVeg').checked,
                availability: document.getElementById('add-dish-availability').checked,
                restaurant: document.getElementById('add-dish-restaurant').value
            };

            try {
                const response = await fetch(`${API_BASE}/dishes`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify(dishData)
                });

                if (response.ok) {
                    alert('Dish added successfully!');
                    closeAddDishModal();
                    loadAdminDishes();
                    loadDishes(); // Refresh home page dishes
                } else {
                    const error = await response.json();
                    alert(error.message || 'Failed to add dish');
                }
            } catch (error) {
                console.error('Error adding dish:', error);
                alert('Error adding dish');
            }
        });
    }
});

// Load admin restaurants
async function loadAdminRestaurants() {
    try {
        const response = await fetch(`${API_BASE}/restaurants`);
        if (response.ok) {
            const restaurants = await response.json();
            renderAdminRestaurants(restaurants);
        }
    } catch (error) {
        console.error('Error loading admin restaurants:', error);
    }
}

// Render admin restaurants
function renderAdminRestaurants(restaurants) {
    const container = document.getElementById('admin-restaurants-list');
    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Timings</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${restaurants.map(rest => `
                    <tr>
                        <td>${rest.name}</td>
                        <td>${rest.timings.open} - ${rest.timings.close}</td>
                        <td>${rest.isOpen ? 'Open' : 'Closed'}</td>
                        <td>
                            <button onclick="editRestaurant('${rest._id}')">Edit</button>
                            <button onclick="deleteRestaurant('${rest._id}')">Delete</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Load admin analytics
async function loadAdminAnalytics() {
    try {
        const response = await fetch(`${API_BASE}/admin/analytics`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const analytics = await response.json();
            renderAdminAnalytics(analytics);
        }
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

// Render admin analytics
function renderAdminAnalytics(analytics) {
    const container = document.getElementById('analytics-content');
    container.innerHTML = `
        <div class="analytics-grid">
            <div class="analytics-card">
                <h3>Daily Orders</h3>
                <div class="analytics-value">${analytics.dailyOrders}</div>
            </div>
            <div class="analytics-card">
                <h3>Daily Revenue</h3>
                <div class="analytics-value">₹${analytics.revenue.toFixed(2)}</div>
            </div>
            <div class="analytics-card">
                <h3>Return Rate</h3>
                <div class="analytics-value">${analytics.returnRate}%</div>
            </div>
        </div>
        <h3 style="margin-top: 30px;">Popular Dishes</h3>
        <ul>
            ${analytics.popularDishes.map(d => `<li>${d.name} - Popularity: ${d.popularity || 0}</li>`).join('')}
        </ul>
    `;
}

// Load admin users
async function loadAdminUsers() {
    try {
        const response = await fetch(`${API_BASE}/admin/users`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const users = await response.json();
            renderAdminUsers(users);
        }
    } catch (error) {
        console.error('Error loading admin users:', error);
    }
}

// Render admin users
function renderAdminUsers(users) {
    const container = document.getElementById('admin-users-list');
    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Orders</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td>${user.name}</td>
                        <td>${user.phone}</td>
                        <td>${user.orderHistory?.length || 0}</td>
                        <td>
                            <button onclick="viewUserOrders('${user._id}')">View Orders</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

