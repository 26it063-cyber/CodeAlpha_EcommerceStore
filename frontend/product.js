const API_BASE = 'http://localhost:5000/api/products';
const detailEl = document.getElementById('product-detail');
const cartCountEl = document.getElementById('cart-count');

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountEl) cartCountEl.textContent = totalQty;
}

function addToCart(product, qty) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image_url || product.image || '',
            quantity: qty
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert(`Added ${qty} x ${product.name} to cart!`);
}

async function loadProduct() {
    updateCartCount();
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        detailEl.innerHTML = '<p>No product selected. <a href="index.html">Back to Home</a></p>';
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/${id}`);
        const product = await res.json();

        if (!res.ok) {
            detailEl.innerHTML = `<p>${product.error || 'Product not found.'} <a href="index.html">Back to Home</a></p>`;
            return;
        }

        const imgSrc = product.image_url || product.image || 'https://via.placeholder.com/380x300';

        detailEl.innerHTML = `
            <img src="${imgSrc}" alt="${product.name}">
            <div class="product-info">
                <h2>${product.name}</h2>
                <div class="product-price">₹${Number(product.price).toFixed(2)}</div>
                <p>${product.description || 'No description available for this product.'}</p>
                <div class="qty-row">
                    <label for="qty-input"><strong>Quantity:</strong></label>
                    <input type="number" id="qty-input" value="1" min="1" max="20">
                </div>
                <button class="add-btn" id="add-to-cart-btn">Add to Cart</button>
                <p style="margin-top:16px;"><a href="index.html">&larr; Back to Products</a></p>
            </div>
        `;

        document.getElementById('add-to-cart-btn').addEventListener('click', () => {
            const qty = Math.max(1, parseInt(document.getElementById('qty-input').value, 10) || 1);
            addToCart(product, qty);
        });
    } catch (err) {
        console.error('Error loading product:', err);
        detailEl.innerHTML = '<p>Failed to connect to the server. Make sure <code>node server.js</code> is running.</p>';
    }
}

loadProduct();