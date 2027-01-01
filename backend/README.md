
---

# 🛒 QuickCart – MERN E-Commerce Application (Backend)

QuickCart is a full-stack E-Commerce web application built using the **MERN Stack**.
This folder is its **server**: the API for people, products, collections, orders and payments. The website is in [`frontend`](../frontend), and the [main README](../README.md#architecture) shows how the two work together.

---

## Tech Stack

* **Node.js**
* **Express.js**
* **MongoDB**
* **Mongoose**
* **JWT Authentication**
* **Cloudinary** (for image storage)
* **Stripe** (for payments)

---

## Features

* User Registration & Login (JWT Auth)
* Role-based Authorization (Admin/User)
* Product Management (CRUD)
* Order Management
* Payments checked with Stripe before an order is saved
* Stock that goes down when an order is paid
* Limits on wrong passwords, new accounts and the size of uploads
* Secure Password Hashing (bcrypt)
* Environment-based configuration
* Error Handling Middleware
* Production-ready API structure

---

## Project Structure

```
backend/
│
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── utils/
├── app.js
├── server.js
└── package.json
```

---

##  Environment Variables

They go into `backend/.env`. The [main README](../README.md#run-it-on-your-own-computer) explains each one.

```
PORT=4000
DB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
COOKIE_EXPIRE=7

CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_API_KEY=your_stripe_publishable_key

SMPT_HOST=your_mail_server
SMPT_PORT=465
SMPT_SERVICE=your_mail_service
SMPT_MAIL=your_mail_address
SMPT_PASSWORD=your_mail_password
```

---

## Installation & Setup

```bash
# Install dependencies
npm install

# Run in development
npm run dev

# Run in production
npm start
```

---

## Sample products

When the database is new (no products and no accounts), the server adds the 70 sample products and
8 collections in `seed.js`. Their pictures are part of the website, in `frontend/public/shop`. It never
touches a shop that's in use.
An admin can add the ones that aren't there yet with **Add sample products** on the admin Products page
(`POST /api/v1/admin/products/samples`).

---

## Collections, colours and saved items

* `GET /collections` and `GET /collections/:slug`: the collections visitors can see
* `GET`, `POST /admin/collections` and `PUT`, `DELETE /admin/collections/:id`: run them (admins only)
* `GET /products?offers=1` and `?colours=1`: only products on offer, or with more than one colour
* `GET /me/saved`, and `PUT` or `DELETE /me/saved/:id`: a signed-in customer's saved products

---

##  API Base URL

```
http://localhost:4000/api/v1
```

Every address is listed in the [main README](../README.md#api).

---

##  Authentication

A signed JWT travels in an httpOnly cookie. `middleware/auth.js` reads it, finds the person and checks their role. A new password makes older cookies useless.

---

## License

This project is licensed under the MIT License.

---

##  Author

**Ankit Dimri**
Full-Stack Developer | MERN & Machine Learning Enthusiast

📍 Dehradun, India

[![GitHub](https://img.shields.io/badge/GitHub-AnkitDimri4-black?logo=github)](https://github.com/AnkitDimri4)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ankit%20Dimri-blue?logo=linkedin)](https://linkedin.com/in/ankit-dimri-a6ab98263)
[![LeetCode](https://img.shields.io/badge/LeetCode-Profile-orange?logo=leetcode)](https://leetcode.com/u/user4612MW/)

![JavaScript](https://img.shields.io/badge/Language-JavaScript-yellow?logo=javascript)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green?logo=node.js)
![Express.js](https://img.shields.io/badge/Framework-Express-black?logo=express)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-green?logo=mongodb)
![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0-blue)

![License](https://img.shields.io/badge/License-MIT-green)

---

<div align="center">
    Created by <b>Ankit Dimri</b> © 2026
</div>

---

