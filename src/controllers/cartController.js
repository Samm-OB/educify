const prisma = require('../config/prisma');
const { v4: uuidv4 } = require('uuid');

exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { tutor_id, subject, start_time, end_time, price } = req.body;
    
    if (!tutor_id || !price) {
      return res.status(400).json({ error: 'tutor_id & price required' });
    }

    const item = {
      id: uuidv4(),
      tutor_id,
      subject,
      start_time,
      end_time,
      price: Number(price)
    };

    let cart = await prisma.cart.findUnique({ 
      where: { user_id: userId } 
    });
    
    if (!cart) {
      cart = await prisma.cart.create({ 
        data: { 
          user_id: userId, 
          items: [item] 
        } 
      });
    } else {
      const items = cart.items || [];
      items.push(item);
      cart = await prisma.cart.update({ 
        where: { id: cart.id }, 
        data: { items } 
      });
    }

    res.json({ cart: cart.items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await prisma.cart.findUnique({ 
      where: { user_id: userId } 
    });
    
    res.json({ items: cart ? cart.items : [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};