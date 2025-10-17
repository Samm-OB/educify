# Tutor Booking Marketplace API

A complete backend API for a tutor booking marketplace where students can find Tutors, book them by paying for their content and view the tutors contents built with Node.js, Express, and Prisma ORM.

## 🚀 Features

- **User Authentication** - JWT-based auth with role-based access (Student, Tutor, Admin)
- **Tutor Management** - Create, read, update tutor profiles with availability slots
- **Booking System** - Complete booking flow with cart and checkout
- **Reviews & Ratings** - Students can rate and review tutors
- **Payment Integration** - Stripe payment processing with promo codes
- **Search & Filtering** - Find tutors by subject, price, location, and availability

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT
- **Payments**: Stripe (with local fallback)

## 📋 Prerequisites

- Node.js (v18)
- PostgreSQL database
- npm

## ⚡ Quick Start

### 1. Clone and Install


git clone <your-repo-url>
cd tutor-backend-prisma
npm install

## Database Setup 

### Generate Prisma client
npx prisma generate

### Create database tables
npx prisma db push

### Seed sample data
npm run db:seed

## To start the Server
npm run dev

## Authentication Endpoints
Method	Endpoint	            Description
POST	/api/auth/registerm     Register new user
POST	/api/auth/login	        Login user
GET	    /api/auth/me	        Get current user

## Tutor Endpoints
Method	    Endpoint	                    Description	                Auth
GET	        /api/tutors	                    List tutors (with filters)	Public
GET	        /api/tutors/:id	                Get tutor details	        Public
POST	    /api/tutors	                    Create/update tutor profile	Tutor
POST	    /api/tutors/:id/availability	Set availability	        Tutor

## Booking Endpoints
Method	    Endpoint	            Description	         Auth
POST	    /api/bookings/cart	    Add to cart	         Student
GET	        /api/bookings/cart	    Get cart	         Student
POST	    /api/bookings/checkout	Checkout & payment	 Student
GET	        /api/bookings	        List user bookings	 User

## Payment Endpoints
Method	   Endpoint	                    Description	        Auth
POST	   /api/checkout/apply-prom     Apply promo code	User
POST	   /api/checkout	            Process payment	    User


src/
├── controllers/     # Route handlers
├── middleware/      # Auth, validation, upload
├── routes/          # API routes
├── services/        # Business logic & external services
├── config/          # Database configuration
└── app.js          # Application entry point


This project is licensed under the MIT License.