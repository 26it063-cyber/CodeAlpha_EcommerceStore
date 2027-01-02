// The address of your live backend API
const API_URL = 'http://localhost:5000/api/products';

// Grab elements from index.html
const productList = document.getElementById('product-list');
const cartCountEl = document.getElementById('cart-count');

// Helper: Load the cart array from localStorage (or start with an empty list)
function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

// Helper: Save the cart array back to localStorage
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Update the "Cart (X)" number in the navbar
function updateCartCount() {
    const cart = getCart();
    // Add up the quantity of every item in the cart
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountEl) {
        cartCountEl.textContent = totalItems;
    }
}

// Add a product to the cart
function addToCart(id, name, price, image_url) {
    const cart = getCart();

    // Check if this product is already in the cart
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1; // Just increase quantity
    } else {
        cart.push({ id, name, price, image_url, quantity: 1 }); // Add new item
    }

    saveCart(cart);
    updateCartCount();
}

// Fetch products from backend and display them
async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        const products = await response.json();

        productList.innerHTML = '';

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';

            card.innerHTML = `
                <img src="${product.image_url}" alt="${product.name}">
                <div>
                    <a href="product.html?id=${product.id}" style="text-decoration:none; color:inherit;">
    <h3>${product.name}</h3>
</a>
                    <p class="description">${product.description}</p>
                    <p class="price">₹${product.price}</p>
                </div>
                <button onclick="addToCart(${product.id}, '${product.name}', ${product.price}, '${product.image_url}')">
                    Add to Cart
                </button>
            `;

            productList.appendChild(card);
        });
    } catch (error) {
        productList.innerHTML = '<p>Failed to load products. Make sure your backend server is running.</p>';
        console.error('Error loading products:', error);
    }
}

// Run when the page opens
updateCartCount();
loadProducts();