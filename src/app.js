// src/app.js
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')

// Import routes
const authRoutes = require('./routes/auth')
const tutorsRoutes = require('./routes/tutor')
// const bookingsRoutes = require('./routes/bookings')
const cartRoutes = require('./routes/cart');
const checkoutRoutes = require('./routes/checkout');

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/tutors', tutorsRoutes)
// app.use('/api/bookings', bookingsRoutes)


// Add these with your other app.use() routes
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', checkoutRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  })
})

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error)
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  })
})

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
})