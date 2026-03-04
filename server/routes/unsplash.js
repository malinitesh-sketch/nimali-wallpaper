const express = require('express');
const router = express.Router();
const axios = require('axios');
const Wallpaper = require('../models/Wallpaper');

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || '';

// Map Unsplash topics to our categories
const categoryMapping = {
  'nature': 'Nature',
  'wallpapers': 'Minimal',
  '3d-renders': '4K',
  'architecture': 'Minimal',
  'travel': 'Nature',
  'cars': 'Cars',
  'technology': 'Gaming',
  'animals': 'Nature'
};

// Import wallpapers from Unsplash
router.post('/import', async (req, res) => {
  try {
    const { count = 30, category = '' } = req.body;

    if (!UNSPLASH_ACCESS_KEY) {
      return res.status(400).json({ 
        success: false, 
        error: 'Unsplash API key not configured' 
      });
    }

    // Search query based on category
    const query = category || 'wallpaper';
    
    const response = await axios.get('https://api.unsplash.com/photos/random', {
      params: {
        count,
        query,
        orientation: 'landscape'
      },
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`
      }
    });

    const wallpapers = response.data.map(photo => ({
      title: photo.description || photo.alt_description || 'Untitled',
      category: categoryMapping[query] || 'Minimal',
      image_url: photo.urls.regular,
      resolution: `${photo.width}x${photo.height}`,
      downloads: photo.downloads || 0,
      likes: photo.likes || 0
    }));

    // Insert into database
    const created = await Wallpaper.insertMany(wallpapers);

    res.json({
      success: true,
      data: created,
      message: `${created.length} wallpapers imported from Unsplash`
    });
  } catch (error) {
    console.error('Unsplash import error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.response?.data?.errors?.[0] || error.message 
    });
  }
});

// Search Unsplash (preview before import)
router.get('/search', async (req, res) => {
  try {
    const { query = 'wallpaper', page = 1, perPage = 20 } = req.query;

    if (!UNSPLASH_ACCESS_KEY) {
      return res.status(400).json({ 
        success: false, 
        error: 'Unsplash API key not configured' 
      });
    }

    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query,
        page: parseInt(page),
        per_page: parseInt(perPage),
        orientation: 'landscape'
      },
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`
      }
    });

    const results = response.data.results.map(photo => ({
      id: photo.id,
      title: photo.description || photo.alt_description || 'Untitled',
      thumbnail: photo.urls.thumb,
      regular: photo.urls.regular,
      full: photo.urls.full,
      resolution: `${photo.width}x${photo.height}`,
      likes: photo.likes
    }));

    res.json({
      success: true,
      data: results,
      total: response.data.total,
      totalPages: response.data.total_pages
    });
  } catch (error) {
    console.error('Unsplash search error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;
