const mongoose = require('mongoose');

/**
 * Product Schema
 * Defines the structure for product/wallpaper documents in MongoDB
 */
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a product name'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    required: [true, 'Please provide a product description'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: [0, 'Price cannot be negative'],
    default: 0,
  },
  comparePrice: {
    type: Number,
    min: [0, 'Compare price cannot be negative'],
    default: 0,
  },
  images: [
    {
      url: {
        type: String,
        required: true,
      },
      alt: {
        type: String,
        default: '',
      },
      isPrimary: {
        type: Boolean,
        default: false,
      },
    },
  ],
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    enum: [
      'Anime',
      'Manga',
      'Gaming',
      'Sci-Fi',
      'Fantasy',
      'Cyberpunk',
      'Nature',
      'Abstract',
      'Character',
      'Landscape',
    ],
    default: 'Anime',
  },
  series: {
    type: String,
    trim: true,
    default: 'Original',
  },
  tags: [{
    type: String,
    trim: true,
  }],
  resolution: {
    type: String,
    default: '1920x1080',
    enum: ['1920x1080', '2560x1440', '3840x2160', '7680x4320', 'Mobile'],
  },
  aspectRatio: {
    type: String,
    default: '16:9',
    enum: ['16:9', '21:9', '4:3', '9:16', '1:1'],
  },
  format: {
    type: String,
    default: 'JPG',
    enum: ['JPG', 'PNG', 'WEBP', 'GIF'],
  },
  fileSize: {
    type: String,
    default: '2-5 MB',
  },
  rating: {
    average: {
      type: Number,
      min: [0, 'Rating cannot be less than 0'],
      max: [5, 'Rating cannot be more than 5'],
      default: 0,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  sales: {
    type: Number,
    default: 0,
  },
  stock: {
    type: Number,
    default: 999,
    min: [0, 'Stock cannot be negative'],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isNewArrival: {
    type: Boolean,
    default: false,
  },
  artist: {
    name: {
      type: String,
      default: 'AniCart Studio',
    },
    avatar: {
      type: String,
      default: '',
    },
  },
  colors: [{
    type: String,
    trim: true,
  }],
}, {
  timestamps: true,
});

/**
 * Indexes for faster queries
 */
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ rating: -1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isNewArrival: 1 });
productSchema.index({ createdAt: -1 });

/**
 * Virtual for discount percentage
 */
productSchema.virtual('discountPercentage').get(function() {
  if (this.comparePrice > this.price && this.comparePrice > 0) {
    return Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
  }
  return 0;
});

/**
 * Virtual for primary image
 */
productSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : this.images[0]?.url || '';
});

/**
 * Instance method to check availability
 * @returns {boolean}
 */
productSchema.methods.isAvailable = function() {
  return this.isActive && this.stock > 0;
};

/**
 * Static method to get featured products
 * @param {number} limit - Number of products to return
 * @returns {Promise<Array>}
 */
productSchema.statics.getFeatured = async function(limit = 8) {
  return await this.find({ isActive: true, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit);
};

/**
 * Static method to get new arrivals
 * @param {number} limit - Number of products to return
 * @returns {Promise<Array>}
 */
productSchema.statics.getNewArrivals = async function(limit = 8) {
  return await this.find({ isActive: true, isNewArrival: true })
    .sort({ createdAt: -1 })
    .limit(limit);
};

/**
 * Static method to search products
 * @param {string} query - Search query
 * @param {Object} filters - Additional filters
 * @returns {Promise<Array>}
 */
productSchema.statics.search = async function(query, filters = {}) {
  const searchCriteria = {
    isActive: true,
    $text: { $search: query },
    ...filters,
  };

  return await this.find(searchCriteria)
    .sort({ score: { $meta: 'textScore' } })
    .limit(20);
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
