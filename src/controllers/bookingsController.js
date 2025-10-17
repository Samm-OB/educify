// src/controllers/bookingsController.js
const { v4: uuidv4 } = require('uuid')
const prisma = require('../config/prisma')

exports.addToCart = async (req, res) => {
  const { tutor_id, subject, start_time, end_time, price } = req.body

  try {
    const item = {
      id: uuidv4(),
      tutor_id,
      subject,
      start_time: new Date(start_time),
      end_time: new Date(end_time),
      price: parseFloat(price)
    }

    const existingCart = await prisma.cart.findUnique({
      where: { user_id: req.user.id }
    })

    let cart
    if (!existingCart) {
      cart = await prisma.cart.create({
        data: {
          user_id: req.user.id,
          items: [item]
        }
      })
    } else {
      const items = existingCart.items || []
      items.push(item)
      
      cart = await prisma.cart.update({
        where: { id: existingCart.id },
        data: {
          items,
          updated_at: new Date()
        }
      })
    }

    res.json({ cart: cart.items })
  } catch (error) {
    console.error('Add to cart error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}

exports.getCart = async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { user_id: req.user.id }
    })

    res.json(cart ? cart.items : [])
  } catch (error) {
    console.error('Get cart error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}

exports.checkout = async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { user_id: req.user.id }
    })

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' })
    }

    const createdBookings = []

    // Create bookings for each cart item
    for (const item of cart.items) {
      const booking = await prisma.booking.create({
        data: {
          student_id: req.user.id,
          tutor_id: item.tutor_id,
          subject: item.subject,
          start_time: new Date(item.start_time),
          end_time: new Date(item.end_time),
          price: item.price,
          status: 'CONFIRMED'
        },
        include: {
          tutor: {
            include: {
              user: {
                select: {
                  name: true
                }
              }
            }
          }
        }
      })
      createdBookings.push(booking)
    }

    // Clear cart
    await prisma.cart.update({
      where: { id: cart.id },
      data: {
        items: [],
        updated_at: new Date()
      }
    })

    res.json({ 
      message: 'Checkout successful',
      bookings: createdBookings 
    })
  } catch (error) {
    console.error('Checkout error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}

exports.list = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: {
        OR: [
          { student_id: req.user.id },
          { tutor_id: req.user.id }
        ]
      },
      include: {
        student: {
          select: {
            name: true,
            email: true
          }
        },
        tutor: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        start_time: 'desc'
      }
    })

    res.json(bookings)
  } catch (error) {
    console.error('List bookings error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}