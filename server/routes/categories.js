const express = require('express');
const router = express.Router();
const Wallpaper = require('../models/Wallpaper');

// Get all categories with counts
router.get('/', async (req, res) => {
  try {
    const categories = await Wallpaper.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalDownloads: { $sum: '$downloads' },
          totalLikes: { $sum: '$likes' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Define category icons and descriptions
    const categoryInfo = {
      'Nature': { icon: '🌿', description: 'Breathtaking landscapes and natural beauty' },
      'Gaming': { icon: '🎮', description: 'Epic gaming moments and characters' },
      'Anime': { icon: '🎌', description: 'Vibrant anime art and characters' },
      'Cars': { icon: '🚗', description: 'Luxury and classic automobiles' },
      'Minimal': { icon: '✨', description: 'Clean and minimalist designs' },
      'AMOLED': { icon: '🌑', description: 'Pure black wallpapers for AMOLED' },
      '4K': { icon: '📺', description: 'Ultra high-definition quality' }
    };

    const result = categories.map(cat => ({
      name: cat._id,
      count: cat.count,
      totalDownloads: cat.totalDownloads,
      totalLikes: cat.totalLikes,
      icon: categoryInfo[cat._id]?.icon || '🖼️',
      description: categoryInfo[cat._id]?.description || ''
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get wallpapers by category
router.get('/:category', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { category } = req.params;

    const query = { category };
    const total = await Wallpaper.countDocuments(query);
    const wallpapers = await Wallpaper.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({
      success: true,
      data: wallpapers,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
