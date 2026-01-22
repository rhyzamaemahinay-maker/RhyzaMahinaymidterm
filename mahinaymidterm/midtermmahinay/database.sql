-- Create database
CREATE DATABASE IF NOT EXISTS store_db_c;
USE store_db_c;

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL
);

-- Create suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
    supplier_id INT AUTO_INCREMENT PRIMARY KEY,
    supplier_name VARCHAR(100) NOT NULL,
    contact_email VARCHAR(100)
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(200) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category_id INT,
    supplier_id INT,
    stock_quantity INT DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id) ON DELETE SET NULL
);

-- Insert sample categories
INSERT INTO categories (category_name) VALUES
('Electronics'),
('Clothing'),
('Books'),
('Home & Garden'),
('Sports');

-- Insert sample suppliers
INSERT INTO suppliers (supplier_name, contact_email) VALUES
('TechSupply Co', 'contact@techsupply.com'),
('Fashion World', 'info@fashionworld.com'),
('Book Publishers Inc', 'sales@bookpub.com'),
('Home Essentials', 'hello@homeessentials.com'),
('Sports Gear Ltd', 'info@sportsgear.com');

-- Insert sample products
INSERT INTO products (product_name, price, category_id, supplier_id, stock_quantity) VALUES
('Laptop Computer', 999.99, 1, 1, 25),
('Wireless Mouse', 29.99, 1, 1, 150),
('T-Shirt', 19.99, 2, 2, 200),
('Jeans', 49.99, 2, 2, 100),
('Programming Book', 39.99, 3, 3, 50),
('Novel', 14.99, 3, 3, 75),
('Garden Tools Set', 79.99, 4, 4, 30),
('Coffee Maker', 89.99, 4, 4, 40),
('Basketball', 24.99, 5, 5, 60),
('Running Shoes', 79.99, 5, 5, 45);

