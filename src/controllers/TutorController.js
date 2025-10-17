// src/controllers/tutorsController.js
const prisma = require('../config/prisma')

exports.list = async (req, res) => {
  const { 
    subject, 
    minPrice, 
    maxPrice, 
    location, 
    page = 1, 
    perPage = 12, 
    q 
  } = req.query

  const skip = (parseInt(page) - 1) * parseInt(perPage)

  try {
    let where = {}

    // Subject filter
    if (subject) {
      where.subjects = {
        array_contains: [subject]
      }
    }

    // Price range filter
    if (minPrice || maxPrice) {
      where.rate_per_hour = {}
      if (minPrice) where.rate_per_hour.gte = parseFloat(minPrice)
      if (maxPrice) where.rate_per_hour.lte = parseFloat(maxPrice)
    }

    // Search query
    if (q) {
      where.OR = [
        {
          user: {
            name: {
              contains: q,
              mode: 'insensitive'
            }
          }
        },
        {
          headline: {
            contains: q,
            mode: 'insensitive'
          }
        }
      ]
    }

    const tutors = await prisma.tutor.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            bio: true,
            location_city: true,
            location_country: true,
            lat: true,
            lng: true
          }
        },
        availability: true,
        reviews: {
          include: {
            student: {
              select: {
                name: true
              }
            }
          }
        }
      },
      skip,
      take: parseInt(perPage),
      orderBy: {
        created_at: 'desc'
      }
    })

    // Calculate average ratings
    const tutorsWithRatings = tutors.map(tutor => {
      const avgRating = tutor.reviews.length > 0 
        ? tutor.reviews.reduce((sum, review) => sum + review.rating, 0) / tutor.reviews.length
        : null

      return {
        ...tutor,
        avg_rating: avgRating
      }
    })

    const total = await prisma.tutor.count({ where })

    res.json({
      data: tutorsWithRatings,
      pagination: {
        page: parseInt(page),
        perPage: parseInt(perPage),
        total,
        pages: Math.ceil(total / perPage)
      }
    })
  } catch (error) {
    console.error('List tutors error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}

exports.get = async (req, res) => {
  const { id } = req.params

  try {
    const tutor = await prisma.tutor.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            bio: true,
            location_city: true,
            location_country: true,
            lat: true,
            lng: true,
            email: true
          }
        },
        availability: {
          orderBy: [
            { day_of_week: 'asc' },
            { start_time: 'asc' }
          ]
        },
        reviews: {
          include: {
            student: {
              select: {
                name: true
              }
            }
          },
          orderBy: {
            created_at: 'desc'
          }
        }
      }
    })

    if (!tutor) {
      return res.status(404).json({ error: 'Tutor not found' })
    }

    // Calculate average rating
    const avgRating = tutor.reviews.length > 0
      ? tutor.reviews.reduce((sum, review) => sum + review.rating, 0) / tutor.reviews.length
      : null

    res.json({
      tutor,
      avg_rating: avgRating,
      review_count: tutor.reviews.length
    })
  } catch (error) {
    console.error('Get tutor error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}

exports.createOrUpdate = async (req, res) => {
  const data = req.body

  try {
    // Check if user already has a tutor profile
    const existingTutor = await prisma.tutor.findUnique({
      where: { user_id: req.user.id }
    })

    let tutor
    if (existingTutor) {
      // Update existing tutor profile
      tutor = await prisma.tutor.update({
        where: { id: existingTutor.id },
        data: {
          ...data,
          updated_at: new Date()
        }
      })
    } else {
      // Create new tutor profile - FIXED: Use req.user.id (UUID string) not hardcoded number
      tutor = await prisma.tutor.create({
        data: {
          user_id: req.user.id, // This should be a UUID string from authenticated user
          headline: data.headline,
          rate_per_hour: data.rate_per_hour, // Fixed field name to match schema
          subjects: data.subjects,
          experience_years: data.experience_years,
          certifications: data.certifications
        }
      })
    }

    res.json(tutor)
  } catch (error) {
    console.error('Create/update tutor error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}