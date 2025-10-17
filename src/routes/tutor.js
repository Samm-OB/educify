// src/routes/tutors.js
const express = require('express')
const router = express.Router()
const TutorController = require('../controllers/TutorController')
const auth = require('../middleware/auth')
const upload = require('../middleware/upload')

router.get('/', TutorController.list)
router.get('/:id', TutorController.get)
router.post('/', auth(), TutorController.createOrUpdate)

// Availability routes
router.post('/:id/availability', auth('TUTOR'), async (req, res) => {
  const { slots } = req.body
  const { id } = req.params

  try {
    // Delete existing availability
    await req.prisma.availabilitySlot.deleteMany({
      where: { tutor_id: id }
    })

    // Create new availability slots
    if (slots && slots.length > 0) {
      await req.prisma.availabilitySlot.createMany({
        data: slots.map(slot => ({
          tutor_id: id,
          day_of_week: slot.day_of_week,
          start_time: slot.start_time,
          end_time: slot.end_time,
          recurring: slot.recurring !== false
        }))
      })
    }

    res.json({ message: 'Availability updated successfully' })
  } catch (error) {
    console.error('Update availability error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Avatar upload
router.post('/:id/avatar', auth('TUTOR'), upload.single('avatar'), async (req, res) => {
  try {
    const file = await prisma.file.create({
      data: {
        user_id: req.user.id,
        path: `/uploads/${req.file.filename}`,
        type: 'avatar'
      }
    })

    res.json({ 
      message: 'Avatar uploaded successfully',
      file 
    })
  } catch (error) {
    console.error('Avatar upload error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

module.exports = router