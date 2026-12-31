// The address of your live backend API
const API_URL = 'http://localhost:5000/api/products';

// Grab the empty div from index.html where cards will go
const productList = document.getElementById('product-list');

// Function to ask the backend for products and display them
async function loadProducts() {
    try {
        // 1. Call the API (like ordering from the waiter)
        const response = await fetch(API_URL);

        // 2. Convert the response into a JavaScript list of objects
        const products = await response.json();

        // 3. Clear the "Loading products..." text
        productList.innerHTML = '';

        // 4. Loop through each product and build a card
        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';

            card.innerHTML = `
                <img src="${product.image_url}" alt="${product.name}">
                <div>
                    <h3>${product.name}</h3>
                    <p class="description">${product.description}</p>
                    <p class="price">₹${product.price}</p>
                </div>
                <button onclick="addToCart(${product.id}, '${product.name}', ${product.price})">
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

// Temporary placeholder for our next step (Shopping Cart)
function addToCart(id, name, price) {
    alert(`${name} added! (We'll build the real cart next.)`);
}

// Run the function as soon as the page opens
loadProducts();