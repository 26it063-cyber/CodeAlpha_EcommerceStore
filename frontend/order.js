const ORDERS_API_URL = 'http://localhost:5000/api/orders';
const ordersListEl = document.getElementById('orders-list');
const cartCountEl = document.getElementById('cart-count');

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountEl) cartCountEl.textContent = totalQty;
}

async function loadOrders() {
    updateCartCount();
    try {
        const res = await fetch(ORDERS_API_URL);
        const orders = await res.json();

        if (!res.ok) {
            ordersListEl.innerHTML = `<p>Error loading orders: ${orders.error || 'Unknown error'}</p>`;
            return;
        }

        if (orders.length === 0) {
            ordersListEl.innerHTML = '<p>No orders placed yet. <a href="index.html">Start shopping!</a></p>';
            return;
        }

        ordersListEl.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <strong>Order #${order.order_id}</strong><br>
                        <small>${new Date(order.created_at).toLocaleString()}</small>
                    </div>
                    <div>
                        <strong>${order.customer_name}</strong><br>
                        <small>${order.customer_email}</small>
                    </div>
                </div>
                <p><strong>Shipping Address:</strong> ${order.shipping_address}</p>
                <ul class="order-items-list">
                    ${order.items.map(item => `
                        <li>${item.product_name} — ₹${Number(item.price).toFixed(2)} x ${item.quantity}</li>
                    `).join('')}
                </ul>
                <div class="order-total">Total: ₹${Number(order.total_price).toFixed(2)}</div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error fetching orders:', err);
        ordersListEl.innerHTML = '<p>Failed to connect to the server. Make sure <code>node server.js</code> is running.</p>';
    }
}

loadOrders();