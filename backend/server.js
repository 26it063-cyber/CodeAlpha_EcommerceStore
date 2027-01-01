const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ecommerce_db'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database!');
});

// Get all products
app.get('/api/products', (req, res) => {
    db.query('SELECT * FROM products', (err, results) => {
        if (err) {
            console.error('Error fetching products:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// Create a new order
app.post('/api/orders', (req, res) => {
    const { customer_name, customer_email, shipping_address, items, total_amount } = req.body;

    if (!customer_name || !customer_email || !shipping_address || !items || items.length === 0) {
        return res.status(400).json({ error: 'Missing required order fields.' });
    }

    const orderSql = `
        INSERT INTO orders (customer_name, customer_email, shipping_address, total_price)
        VALUES (?, ?, ?, ?)
    `;

    db.query(orderSql, [customer_name, customer_email, shipping_address, total_amount], (err, result) => {
        if (err) {
            console.error('Error creating order:', err);
            return res.status(500).json({ error: 'Failed to save order.' });
        }

        const orderId = result.insertId;
        const itemValues = items.map(item => [
            orderId,
            item.id,
            item.quantity,
            item.price
        ]);

        const itemsSql = `
            INSERT INTO order_items (order_id, product_id, quantity, price)
            VALUES ?
        `;

        db.query(itemsSql, [itemValues], (itemErr) => {
            if (itemErr) {
                console.error('Error saving order items:', itemErr);
                return res.status(500).json({ error: 'Order saved, but failed to save items.' });
            }

            res.status(201).json({
                message: 'Order placed successfully!',
                orderId: orderId
            });
        });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});