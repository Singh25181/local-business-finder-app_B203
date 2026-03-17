const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a business name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [1000, 'Description cannot be more than 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: [
        'Restaurant',
        'Cafe',
        'Shopping',
        'Gym',
        'Hospital',
        'Pharmacy',
        'Hotel',
        'Bank',
        'Education',
        'Entertainment',
        'Grocery',
        'Salon',
        'Repair',
        'Other',
      ],
    },
    address: {
      type: String,
      required: [true, 'Please provide an address'],
    },
    phone: {
      type: String,
      required: [true, 'Please provide a phone number'],
    },
    email: {
      type: String,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    website: {
      type: String,
    },
    image: {
      type: String,
      default: 'https://via.placeholder.com/400x300?text=Business',
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot be more than 5'],
      default: 3,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        index: '2dsphere',
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    openingHours: {
      type: String,
      default: '9:00 AM - 9:00 PM',
    },
  },
  { timestamps: true }
);

// Create 2dsphere index for geospatial queries
businessSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Business', businessSchema);
