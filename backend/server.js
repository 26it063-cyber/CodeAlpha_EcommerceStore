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

// Get a single product by ID
app.get('/api/products/:id', (req, res) => {
    const productId = req.params.id;
    db.query('SELECT * FROM products WHERE id = ?', [productId], (err, results) => {
        if (err) {
            console.error('Error fetching product:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(results[0]);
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

// Get all orders with their items
app.get('/api/orders', (req, res) => {
    const sql = `
        SELECT 
            o.id AS order_id,
            o.customer_name,
            o.customer_email,
            o.shipping_address,
            o.total_price,
            o.created_at,
            oi.product_id,
            oi.quantity,
            oi.price,
            p.name AS product_name
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        ORDER BY o.created_at DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching orders:', err);
            return res.status(500).json({ error: 'Database error fetching orders.' });
        }

        const ordersMap = {};
        results.forEach(row => {
            if (!ordersMap[row.order_id]) {
                ordersMap[row.order_id] = {
                    order_id: row.order_id,
                    customer_name: row.customer_name,
                    customer_email: row.customer_email,
                    shipping_address: row.shipping_address,
                    total_price: row.total_price,
                    created_at: row.created_at,
                    items: []
                };
            }
            if (row.product_id) {
                ordersMap[row.order_id].items.push({
                    product_id: row.product_id,
                    product_name: row.product_name || `Product #${row.product_id}`,
                    quantity: row.quantity,
                    price: row.price
                });
            }
        });

        res.json(Object.values(ordersMap));
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});