const express = require('express');
const mysql = require('mysql2/promise');

// Load environment variables if dotenv is available
try {
    require('dotenv').config();
} catch (e) {
    // dotenv is optional
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Database connection configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'store_db_c'
};

// Create connection pool
let pool;

async function initializeDatabase() {
    try {
        pool = mysql.createPool({
            ...dbConfig,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        
        // Test connection
        const connection = await pool.getConnection();
        console.log('Connected to MySQL database');
        connection.release();
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
}

// Initialize database on startup
initializeDatabase();

// ==================== API ENDPOINTS ====================

// 1. [READ] Get All Products
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM products ORDER BY product_id');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to retrieve products' });
    }
});

// 2. [READ] Get a Single Product by ID
app.get('/api/products/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        
        if (isNaN(productId)) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        
        const [rows] = await pool.execute(
            'SELECT * FROM products WHERE product_id = ?',
            [productId]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: 'Failed to retrieve product' });
    }
});

// 3. [CREATE] Add a New Product
app.post('/api/products', async (req, res) => {
    try {
        const { product_name, price, category_id, supplier_id, stock_quantity } = req.body;
        
        // Validate required fields
        if (!product_name || price === undefined || price === null) {
            return res.status(400).json({ 
                error: 'product_name and price are required' 
            });
        }
        
        // Validate price is a number
        if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
            return res.status(400).json({ 
                error: 'price must be a valid positive number' 
            });
        }
        
        const [result] = await pool.execute(
            'INSERT INTO products (product_name, price, category_id, supplier_id, stock_quantity) VALUES (?, ?, ?, ?, ?)',
            [
                product_name,
                parseFloat(price),
                category_id || null,
                supplier_id || null,
                stock_quantity || 0
            ]
        );
        
        res.status(201).json({ 
            message: 'Product created successfully',
            product_id: result.insertId 
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// 4. [UPDATE] Update an Existing Product
app.put('/api/products/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        
        if (isNaN(productId)) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        
        // Check if product exists
        const [checkRows] = await pool.execute(
            'SELECT * FROM products WHERE product_id = ?',
            [productId]
        );
        
        if (checkRows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const { product_name, price, category_id, supplier_id, stock_quantity } = req.body;
        
        // Build update query dynamically based on provided fields
        const updates = [];
        const values = [];
        
        if (product_name !== undefined) {
            updates.push('product_name = ?');
            values.push(product_name);
        }
        
        if (price !== undefined) {
            if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
                return res.status(400).json({ 
                    error: 'price must be a valid positive number' 
                });
            }
            updates.push('price = ?');
            values.push(parseFloat(price));
        }
        
        if (category_id !== undefined) {
            updates.push('category_id = ?');
            values.push(category_id);
        }
        
        if (supplier_id !== undefined) {
            updates.push('supplier_id = ?');
            values.push(supplier_id);
        }
        
        if (stock_quantity !== undefined) {
            updates.push('stock_quantity = ?');
            values.push(stock_quantity);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }
        
        values.push(productId);
        
        await pool.execute(
            `UPDATE products SET ${updates.join(', ')} WHERE product_id = ?`,
            values
        );
        
        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// 5. [DELETE] Remove a Product
app.delete('/api/products/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        
        if (isNaN(productId)) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        
        // Check if product exists
        const [rows] = await pool.execute(
            'SELECT * FROM products WHERE product_id = ?',
            [productId]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        await pool.execute('DELETE FROM products WHERE product_id = ?', [productId]);
        
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// 6. [ADVANCED SEARCH] Find Products by Criteria
app.get('/api/products/search', async (req, res) => {
    try {
        const { name, minPrice } = req.query;
        
        let query = 'SELECT * FROM products WHERE 1=1';
        const params = [];
        
        // Add name filter (case-insensitive, partial match using LIKE with wildcard)
        if (name) {
            query += ' AND LOWER(product_name) LIKE LOWER(?)';
            params.push(`%${name}%`);
        }
        
        // Add minPrice filter (price >= minPrice)
        if (minPrice !== undefined) {
            const priceValue = parseFloat(minPrice);
            if (isNaN(priceValue) || priceValue < 0) {
                return res.status(400).json({ 
                    error: 'minPrice must be a valid positive number' 
                });
            }
            query += ' AND price >= ?';
            params.push(priceValue);
        }
        
        query += ' ORDER BY product_id';
        
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (error) {
        console.error('Error searching products:', error);
        res.status(500).json({ error: 'Failed to search products' });
    }
});

// 7. [JOIN] Get Products with Full Details
app.get('/api/products/details', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT 
                p.product_id,
                p.product_name,
                p.price,
                p.stock_quantity,
                c.category_name,
                s.supplier_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.category_id
            LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
            ORDER BY p.product_id
        `);
        
        res.json(rows);
    } catch (error) {
        console.error('Error fetching product details:', error);
        res.status(500).json({ error: 'Failed to retrieve product details' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

