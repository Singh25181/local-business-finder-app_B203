const express = require('express');
const { body, validationResult } = require('express-validator');
const Business = require('../models/Business');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/businesses
// @desc    Get all businesses (with optional category filter & search)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, search, sort, page = 1, limit = 20 } = req.query;

    let query = {};

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'name') sortOption = { name: 1 };

    const businesses = await Business.find(query)
      .sort(sortOption)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Business.countDocuments(query);

    res.json({
      businesses,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/businesses/nearby
// @desc    Get nearby businesses using MongoDB geospatial query ($near)
// @access  Public
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, distance = 5000, category, search } = req.query;

    if (!lat || !lng) {
      return res
        .status(400)
        .json({ message: 'Please provide latitude and longitude' });
    }

    let query = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseInt(distance),
        },
      },
    };

    // Optional category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Optional text search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const businesses = await Business.find(query);

    res.json({
      businesses,
      total: businesses.length,
      searchLocation: {
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        radius: parseInt(distance),
      },
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/businesses/:id
// @desc    Get single business by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const business = await Business.findById(req.params.id).populate(
      'owner',
      'name email'
    );

    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    res.json(business);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Business not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/businesses
// @desc    Create a new business
// @access  Private/Admin
router.post(
  '/',
  protect,
  adminOnly,
  [
    body('name', 'Business name is required').notEmpty(),
    body('description', 'Description is required').notEmpty(),
    body('category', 'Category is required').notEmpty(),
    body('address', 'Address is required').notEmpty(),
    body('phone', 'Phone number is required').notEmpty(),
    body('latitude', 'Latitude is required').isFloat(),
    body('longitude', 'Longitude is required').isFloat(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const {
        name,
        description,
        category,
        address,
        phone,
        email,
        website,
        image,
        rating,
        latitude,
        longitude,
        openingHours,
      } = req.body;

      const business = await Business.create({
        name,
        description,
        category,
        address,
        phone,
        email,
        website,
        image,
        rating,
        location: {
          type: 'Point',
          coordinates: [parseFloat(longitude), parseFloat(latitude)],
        },
        owner: req.user._id,
        openingHours,
      });

      res.status(201).json(business);
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/businesses/:id
// @desc    Update a business
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      address,
      phone,
      email,
      website,
      image,
      rating,
      latitude,
      longitude,
      openingHours,
    } = req.body;

    let business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    const updateData = {
      name: name || business.name,
      description: description || business.description,
      category: category || business.category,
      address: address || business.address,
      phone: phone || business.phone,
      email: email || business.email,
      website: website || business.website,
      image: image || business.image,
      rating: rating || business.rating,
      openingHours: openingHours || business.openingHours,
    };

    // Update location if coordinates provided
    if (latitude && longitude) {
      updateData.location = {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };
    }

    business = await Business.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json(business);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Business not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/businesses/:id
// @desc    Delete a business
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    await Business.findByIdAndDelete(req.params.id);
    res.json({ message: 'Business removed' });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Business not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
