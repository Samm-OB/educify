// src/middleware/auth.js
const jwt = require('jsonwebtoken')
const prisma = require('../config/prisma')

const auth = (roles = []) => {
  if (typeof roles === 'string') roles = [roles]

  return async (req, res, next) => {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ error: 'No token provided' })
    
    const token = authHeader.split(' ')[1]
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET)
      
      // Get fresh user data from database
      const user = await prisma.user.findUnique({
        where: { id: payload.id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true
        }
      })
      
      if (!user) return res.status(401).json({ error: 'User not found' })
      
      req.user = user
      
      if (roles.length && !roles.includes(user.role)) {
        return res.status(403).json({ error: 'Forbidden' })
      }
      
      next()
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' })
    }
  }
}

module.exports = auth