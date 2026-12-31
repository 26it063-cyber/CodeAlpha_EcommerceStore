// 1. Load tools and environment variables from .env
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

// 2. Create the Express app (your server)
const app = express();

// 3. Middleware (runs on every request)
app.use(cors());          // Allows your frontend to communicate with this backend
app.use(express.json());  // Allows the server to read JSON data sent from the frontend

// 4. Connect to MySQL using the values from .env
// 4. Connect to MySQL using the values from .env
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,     // <-- make sure this comma is here
    allowPublicKeyRetrieval: true      // <-- add this line
});
// Test the database connection when the server starts
db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log('Connected to MySQL database!');
        connection.release(); // Give the connection back to the pool
    }
});

// 5. Test route
app.get('/', (req, res) => {
    res.send('E-commerce API is running!');
});

// 6. Products API Routes
// Route 1: Get ALL products
app.get('/api/products', (req, res) => {
    const sql = 'SELECT * FROM products'; // Ask MySQL for every row in products

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message }); // Send error if MySQL fails
        }
        res.json(results); // Send the list of products back as JSON
    });
});

// Route 2: Get ONE product by its ID (example: /api/products/1)
app.get('/api/products/:id', (req, res) => {
    const productId = req.params.id; // Grab the ID number from the URL
    const sql = 'SELECT * FROM products WHERE id = ?'; // ? safely inserts the ID

    db.query(sql, [productId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(results[0]); // Send back just that one product
    });
});

// 7. Start the server on the port from .env (or 5000 by default)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

