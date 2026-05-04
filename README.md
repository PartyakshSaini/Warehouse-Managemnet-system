# Warehouse Inventory Management System

A full-stack MERN application for warehouse inventory optimization with reorder alerts, stock tracking, supplier management, and analytics.

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Recharts
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (local) + Mongoose
- **Auth**: JWT-based authentication

## Prerequisites

- Node.js (v18+)
- MongoDB installed and running locally
  - Install: https://www.mongodb.com/try/download/community
  - Start: `mongod` or via Homebrew: `brew services start mongodb-community`

## Setup Instructions

### 1. Clone / Download the project

```bash
git clone <repo-url>
cd warehouse-inventory-system
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env     # Already has correct defaults for local dev
npm install
```

### 3. Seed the Database (sample data)

```bash
cd backend
npm run seed
```

This creates:
- **Admin**: admin@warehouse.com / admin123
- **Staff**: staff@warehouse.com / staff123
- 4 suppliers, 15 products, 30 days of stock movement history

### 4. Start the Backend

```bash
cd backend
npm run dev    # with hot-reload (nodemon)
# OR
npm start      # without hot-reload
```

Backend runs on: http://localhost:5000

### 5. Setup & Start the Frontend

```bash
# From the project root
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

## Environment Variables (backend/.env)

```
MONGO_URI=mongodb://127.0.0.1:27017/inventoryDB
JWT_SECRET=warehouse_inv_secret_key_2024
PORT=5000
```

## Features

- **Authentication** — JWT login/register with Admin and Staff roles
- **Dashboard** — Live stats: total products, low stock count, out-of-stock count, total inventory value
- **Products** — Full CRUD with search, category filter, low stock filter, pagination
- **Reorder Alerts** — Products at or below reorder level are highlighted in amber; out-of-stock in red
- **Stock Movement** — Log stock IN/OUT with notes; full movement history with pagination
- **Suppliers** — Add and manage supplier profiles linked to products
- **Reports & Analytics** — Charts (line, bar, pie) for movement trends and category breakdown
- **CSV Export** — Download full inventory report as CSV

## Viewing Data in MongoDB Compass

Connect to: `mongodb://127.0.0.1:27017`  
Database: `inventoryDB`  
Collections: `users`, `products`, `suppliers`, `stocklogs`

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET  | /api/products | List products (search, filter, paginate) |
| POST | /api/products | Create product |
| PUT  | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product (admin) |
| GET  | /api/suppliers | List suppliers |
| POST | /api/suppliers | Create supplier |
| POST | /api/stock/add | Add stock (IN) |
| POST | /api/stock/remove | Remove stock (OUT) |
| GET  | /api/stock/logs | Stock movement history |
| GET  | /api/dashboard | Dashboard summary |
| GET  | /api/reports/inventory | Inventory report |
| GET  | /api/reports/movement | Movement trends |
| GET  | /api/reports/export-csv | Download CSV |
