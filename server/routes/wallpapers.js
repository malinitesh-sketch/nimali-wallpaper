const express = require('express');
const router = express.Router();
const Wallpaper = require('../models/Wallpaper');

// Cache for performance (simple in-memory cache)
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Helper to get cached data
function getCachedData(key) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  return null;
}

// Helper to set cached data
function setCachedData(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

/**
 * GET /api/wallpapers
 * Get paginated wallpapers with search and filters
 * Query params: page, limit, search, category, sort
 */
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      search = '', 
      category = '',
      sort = '-createdAt'
    } = req.query;

    // Validate pagination params
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // Max 100 per page

    // Create cache key
    const cacheKey = `wallpapers_${pageNum}_${limitNum}_${search}_${category}_${sort}`;
    
    // Check cache (only for first page without search)
    if (!search && pageNum === 1) {
      const cached = getCachedData(cacheKey);
      if (cached) {
        return res.json(cached);
      }
    }

    // Build query
    const query = { isActive: true };

    // Search filter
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

    // Execute queries in parallel for performance
    const [data, total] = await Promise.all([
      Wallpaper.find(query)
        .sort(sort)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Wallpaper.countDocuments(query)
    ]);

    const response = {
      success: true,
      data,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
        hasMore: (pageNum * limitNum) < total
      }
    };

    // Cache the response (only first page)
    if (!search && pageNum === 1) {
      setCachedData(cacheKey, response);
    }

    res.json(response);
  } catch (error) {
    console.error('Error fetching wallpapers:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/wallpapers/trending
 * Get trending wallpapers (most downloaded/liked)
 */
router.get('/trending', async (req, res) => {
  try {
    const { limit = 12 } = req.query;
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));

    // Check cache
    const cacheKey = `trending_${limitNum}`;
    const cached = getCachedData(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const wallpapers = await Wallpaper.find({ isActive: true })
      .sort({ downloads: -1, likes: -1 })
      .limit(limitNum)
      .lean();

    const response = { success: true, data: wallpapers };
    setCachedData(cacheKey, response);

    res.json(response);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/wallpapers/random
 * Get random wallpapers for variety
 */
router.get('/random', async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));

    // Use MongoDB $sample for random selection (efficient)
    const wallpapers = await Wallpaper.aggregate([
      { $match: { isActive: true } },
      { $sample: { size: limitNum } }
    ]);

    res.json({ success: true, data: wallpapers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/wallpapers/:id
 * Get single wallpaper by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const wallpaper = await Wallpaper.findById(req.params.id);
    
    if (!wallpaper) {
      return res.status(404).json({ success: false, error: 'Wallpaper not found' });
    }

    // Increment views
    await Wallpaper.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json({ success: true, data: wallpaper });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/wallpapers/:id/related
 * Get related wallpapers based on category
 */
router.get('/:id/related', async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    const wallpaper = await Wallpaper.findById(req.params.id);
    
    if (!wallpaper) {
      return res.status(404).json({ success: false, error: 'Wallpaper not found' });
    }

    const limitNum = Math.min(20, Math.max(1, parseInt(limit)));

    const related = await Wallpaper.find({
      category: wallpaper.category,
      _id: { $ne: wallpaper._id },
      isActive: true
    })
      .sort({ likes: -1, downloads: -1 })
      .limit(limitNum)
      .lean();

    res.json({ success: true, data: related });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/wallpapers
 * Create new wallpaper (admin)
 */
router.post('/', async (req, res) => {
  try {
    const wallpaper = new Wallpaper(req.body);
    await wallpaper.save();
    
    // Clear cache on data change
    cache.clear();
    
    res.status(201).json({ success: true, data: wallpaper });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/wallpapers/bulk
 * Bulk create wallpapers (admin)
 */
router.post('/bulk', async (req, res) => {
  try {
    const { wallpapers } = req.body;
    
    if (!Array.isArray(wallpapers) || wallpapers.length === 0) {
      return res.status(400).json({ success: false, error: 'No wallpapers provided' });
    }

    // Use insertMany for bulk insert
    const created = await Wallpaper.insertMany(wallpapers, { ordered: false });
    
    // Clear cache on data change
    cache.clear();
    
    res.status(201).json({ 
      success: true, 
      data: created,
      message: `${created.length} wallpapers created successfully`
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/wallpapers/:id
 * Update wallpaper (admin)
 */
router.put('/:id', async (req, res) => {
  try {
    const wallpaper = await Wallpaper.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!wallpaper) {
      return res.status(404).json({ success: false, error: 'Wallpaper not found' });
    }

    // Clear cache on data change
    cache.clear();

    res.json({ success: true, data: wallpaper });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/wallpapers/:id
 * Delete wallpaper (admin)
 */
router.delete('/:id', async (req, res) => {
  try {
    const wallpaper = await Wallpaper.findByIdAndDelete(req.params.id);

    if (!wallpaper) {
      return res.status(404).json({ success: false, error: 'Wallpaper not found' });
    }

    // Clear cache on data change
    cache.clear();

    res.json({ success: true, message: 'Wallpaper deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/wallpapers/:id/download
 * Increment download count
 */
router.post('/:id/download', async (req, res) => {
  try {
    const wallpaper = await Wallpaper.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );

    if (!wallpaper) {
      return res.status(404).json({ success: false, error: 'Wallpaper not found' });
    }

    res.json({ 
      success: true, 
      data: {
        downloads: wallpaper.downloads
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/wallpapers/:id/like
 * Toggle like on wallpaper
 */
router.post('/:id/like', async (req, res) => {
  try {
    const wallpaper = await Wallpaper.findById(req.params.id);

    if (!wallpaper) {
      return res.status(404).json({ success: false, error: 'Wallpaper not found' });
    }

    // For simplicity, we'll just increment likes
    // In production, you'd track user likes to prevent duplicates
    wallpaper.likes += 1;
    await wallpaper.save();

    res.json({ 
      success: true, 
      data: {
        likes: wallpaper.likes
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/wallpapers/stats/overview
 * Get database statistics
 */
router.get('/stats/overview', async (req, res) => {
  try {
    const cacheKey = 'stats_overview';
    const cached = getCachedData(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const [total, byCategory, topDownloaded, topLiked] = await Promise.all([
      Wallpaper.countDocuments({ isActive: true }),
      Wallpaper.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Wallpaper.find({ isActive: true })
        .sort({ downloads: -1 })
        .limit(5)
        .lean(),
      Wallpaper.find({ isActive: true })
        .sort({ likes: -1 })
        .limit(5)
        .lean()
    ]);

    const response = {
      success: true,
      data: {
        total,
        byCategory,
        topDownloaded,
        topLiked
      }
    };

    setCachedData(cacheKey, response);
    res.json(response);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
