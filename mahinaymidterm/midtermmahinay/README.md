# Store Database REST API

A simple REST API built with Node.js and Express.js that interacts with a MySQL database.

## Prerequisites

- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

## Setup Instructions

### 1. Database Setup

1. Open MySQL and create the database:
   ```sql
   CREATE DATABASE store_db_c;
   ```

2. Execute the SQL script to create tables and insert sample data:
   ```bash
   mysql -u root -p store_db_c < database.sql
   ```
   Or import `database.sql` using your MySQL client.

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Edit `.env` with your database credentials:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=store_db_c
   PORT=3000
   ```

### 4. Start the Server

```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### 1. Get All Products
- **URL:** `GET /api/products`
- **Description:** Retrieve a list of all products

### 2. Get Single Product
- **URL:** `GET /api/products/:id`
- **Description:** Retrieve a specific product by ID
- **Response:** 404 if product not found

### 3. Create Product
- **URL:** `POST /api/products`
- **Description:** Add a new product
- **Body:** `{ "product_name": "string", "price": number, "category_id": number (optional), "supplier_id": number (optional), "stock_quantity": number (optional) }`
- **Response:** 201 Created with product_id

### 4. Update Product
- **URL:** `PUT /api/products/:id`
- **Description:** Update an existing product
- **Body:** `{ "product_name": "string" (optional), "price": number (optional), ... }`
- **Response:** 404 if product not found

### 5. Delete Product
- **URL:** `DELETE /api/products/:id`
- **Description:** Delete a product by ID
- **Response:** 404 if product not found

### 6. Search Products
- **URL:** `GET /api/products/search?name=string&minPrice=number`
- **Description:** Search products by name (partial match) and/or minimum price
- **Query Parameters:**
  - `name` (optional): Case-insensitive partial match
  - `minPrice` (optional): Minimum price filter
- **Example:** `/api/products/search?name=laptop&minPrice=500`

### 7. Get Products with Details
- **URL:** `GET /api/products/details`
- **Description:** Get all products with category_name and supplier_name (using JOIN)

## Testing the API

You can test the API using tools like:
- Postman
- cURL
- Thunder Client (VS Code extension)
- Browser (for GET requests)

### Example Requests

**Get all products:**
```bash
curl http://localhost:3000/api/products
```

**Create a product:**
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"product_name":"New Product","price":99.99}'
```

**Search products:**
```bash
curl "http://localhost:3000/api/products/search?name=book&minPrice=20"
```

## Project Structure

```
midtermmahinay/
├── server.js          # Main server file
├── database.sql       # Database schema and sample data
├── package.json       # Node.js dependencies
├── .env.example       # Environment variables template
├── .gitignore         # Git ignore file
└── README.md          # This file
```

## Error Handling

All endpoints handle errors gracefully:
- 400: Bad Request (invalid input)
- 404: Not Found (resource doesn't exist)
- 500: Internal Server Error (database errors)

