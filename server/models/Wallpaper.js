const mongoose = require('mongoose');

// Optimized wallpaper schema with proper indexing for 10,000+ wallpapers
const wallpaperSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: 'text' // For full-text search
  },
  category: {
    type: String,
    required: true,
    enum: ['Nature', 'Gaming', 'Anime', 'Cars', 'Minimal', 'AMOLED', '4K', 'Abstract', 'Space', 'Ocean'],
    index: true // Index for category filtering
  },
  // Multiple image URLs for different quality/sizes
  image_url_small: {
    type: String,
    required: true
  },
  image_url_regular: {
    type: String,
    required: true
  },
  image_url_full: {
    type: String,
    required: true
  },
  image_url_raw: {
    type: String
  },
  resolution: {
    type: String,
    default: '1920x1080'
  },
  width: {
    type: Number,
    default: 1920
  },
  height: {
    type: Number,
    default: 1080
  },
  // Engagement metrics
  downloads: {
    type: Number,
    default: 0,
    index: true // Index for sorting by popularity
  },
  likes: {
    type: Number,
    default: 0,
    index: true
  },
  views: {
    type: Number,
    default: 0
  },
  // Unsplash specific data
  unsplash_id: {
    type: String,
    unique: true,
    sparse: true
  },
  photographer: {
    name: String,
    username: String,
    profile_url: String
  },
  // Status and metadata
  isPremium: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  tags: [{
    type: String
  }]
}, {
  timestamps: true, // Adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for optimal query performance
wallpaperSchema.index({ category: 1, createdAt: -1 });
wallpaperSchema.index({ downloads: -1, likes: -1 });
wallpaperSchema.index({ category: 1, isActive: 1 });

// Virtual for aspect ratio
wallpaperSchema.virtual('aspectRatio').get(function() {
  return this.height / this.width;
});

// Virtual for formatted resolution
wallpaperSchema.virtual('resolutionFormatted').get(function() {
  return `${this.width}x${this.height}`;
});

// Static method to get paginated results with filters
wallpaperSchema.statics.getPaginated = async function(page = 1, limit = 20, filters = {}) {
  const skip = (page - 1) * limit;
  
  const query = { isActive: true, ...filters };
  
  const [data, total] = await Promise.all([
    this.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query)
  ]);
  
  return {
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      hasMore: skip + data.length < total
    }
  };
};

// Static method for search with pagination
wallpaperSchema.statics.search = async function(page = 1, limit = 20, search = '', category = '') {
  const skip = (page - 1) * limit;
  let query = { isActive: true };
  
  // Text search
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }
  
  // Category filter
  if (category && category !== 'All') {
    query.category = category;
  }
  
  const [data, total] = await Promise.all([
    this.find(query)
      .sort({ downloads: -1, likes: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query)
  ]);
  
  return {
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      hasMore: skip + data.length < total
    }
  };
};

module.exports = mongoose.model('Wallpaper', wallpaperSchema);
