const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const cartCountEl = document.getElementById('cart-count');
const cartSummaryEl = document.getElementById('cart-summary');

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = totalItems;
}

// Change quantity (+1 or -1)
function changeQuantity(id, delta) {
    let cart = getCart();
    const item = cart.find(p => p.id === id);

    if (item) {
        item.quantity += delta;
        // Remove the item if quantity drops to 0
        if (item.quantity <= 0) {
            cart = cart.filter(p => p.id !== id);
        }
        saveCart(cart);
        renderCart();
    }
}

// Remove an item completely
function removeItem(id) {
    let cart = getCart();
    cart = cart.filter(p => p.id !== id);
    saveCart(cart);
    renderCart();
}

// Draw all cart items on the page
function renderCart() {
    const cart = getCart();
    updateCartCount();

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p>Your cart is empty. <a href="index.html">Continue shopping</a></p>';
        cartSummaryEl.style.display = 'none';
        return;
    }

    cartSummaryEl.style.display = 'block';
    cartItemsEl.innerHTML = '';

    let total = 0;

    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        const row = document.createElement('div');
        row.className = 'cart-item';

        row.innerHTML = `
            <img src="${item.image_url}" alt="${item.name}">
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>₹${Number(item.price).toFixed(2)} each</p>
            </div>
            <div class="cart-item-controls">
                <button onclick="changeQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeItem(${item.id})">Remove</button>
            </div>
            <div class="cart-item-subtotal">
                ₹${subtotal.toFixed(2)}
            </div>
        `;

        cartItemsEl.appendChild(row);
    });

    cartTotalEl.textContent = total.toFixed(2);
}

// Temporary placeholder for Day 2 (Real Checkout & Orders)
document.getElementById('checkout-btn').addEventListener('click', () => {
    alert('Checkout form coming up in Day 2!');
});

// Load the cart when cart.html opens
renderCart();