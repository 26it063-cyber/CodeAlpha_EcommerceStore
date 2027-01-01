const ORDER_API_URL = 'http://localhost:5000/api/orders';

const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const cartSummaryEl = document.getElementById('cart-summary');
const checkoutSection = document.getElementById('checkout-section');
const checkoutForm = document.getElementById('checkout-form');
const orderConfirmation = document.getElementById('order-confirmation');
const cartCountEl = document.getElementById('cart-count');

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const cart = getCart();
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountEl) {
        cartCountEl.textContent = totalQty;
    }
}

function renderCart() {
    const cart = getCart();
    updateCartCount();

    if (!cartItemsEl) return;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p>Your cart is empty. <a href="index.html">Go shopping</a>.</p>';
        if (cartTotalEl) cartTotalEl.textContent = '0.00';
        return;
    }

    let total = 0;
    cartItemsEl.innerHTML = cart.map((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>₹${Number(item.price).toFixed(2)} x ${item.quantity} = ₹${itemTotal.toFixed(2)}</p>
                </div>
                <div>
                    <button onclick="changeQty(${index}, -1)">-</button>
                    <button onclick="changeQty(${index}, 1)">+</button>
                    <button onclick="removeItem(${index})">Remove</button>
                </div>
            </div>
        `;
    }).join('');

    if (cartTotalEl) cartTotalEl.textContent = total.toFixed(2);
}

function changeQty(index, delta) {
    const cart = getCart();
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    saveCart(cart);
    renderCart();
}

function removeItem(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
}

// Show checkout form when clicking "Proceed to Checkout"
document.getElementById('checkout-btn').addEventListener('click', () => {
    checkoutSection.style.display = 'block';
    checkoutSection.scrollIntoView({ behavior: 'smooth' });
});

// Handle checkout form submission
checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const orderData = {
        customer_name: document.getElementById('customer-name').value.trim(),
        customer_email: document.getElementById('customer-email').value.trim(),
        shipping_address: document.getElementById('shipping-address').value.trim(),
        items: cart,
        total_amount: totalAmount.toFixed(2)
    };

    try {
        const response = await fetch(ORDER_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Something went wrong placing your order.');
            return;
        }

        // Clear cart and update UI
        localStorage.removeItem('cart');
        if (cartItemsEl) cartItemsEl.innerHTML = '';
        if (cartSummaryEl) cartSummaryEl.style.display = 'none';
        checkoutSection.style.display = 'none';
        updateCartCount();

        orderConfirmation.style.display = 'block';
        orderConfirmation.innerHTML = `
            <h3>Order Confirmed!</h3>
            <p>Thank you, <strong>${orderData.customer_name}</strong>. Your order #${data.orderId} has been placed.</p>
            <p>Total Paid: <strong>₹${orderData.total_amount}</strong></p>
            <a href="index.html">Continue Shopping</a>
        `;
    } catch (error) {
        console.error('Error submitting order:', error);
        alert('Failed to connect to the server. Make sure your backend is running.');
    }
});

// Load cart on page open
renderCart();