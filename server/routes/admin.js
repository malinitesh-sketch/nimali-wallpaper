const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Wallpaper = require('../models/Wallpaper');

const JWT_SECRET = process.env.JWT_SECRET || 'nimali-secret-key-2024';

// Middleware to verify admin token
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ success: false, error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.adminId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }

    const admin = await Admin.findOne({ email });
    
    if (!admin) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: admin._id, email: admin.email }, JWT_SECRET, {
      expiresIn: '7d'
    });

    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          email: admin.email,
          name: admin.name
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get dashboard statistics
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const totalWallpapers = await Wallpaper.countDocuments();
    const totalDownloads = await Wallpaper.aggregate([
      { $group: { _id: null, total: { $sum: '$downloads' } } }
    ]);
    const totalLikes = await Wallpaper.aggregate([
      { $group: { _id: null, total: { $sum: '$likes' } } }
    ]);
    
    // Get recent wallpapers
    const recentWallpapers = await Wallpaper.find()
      .sort({ createdAt: -1 })
      .limit(10);

    // Get top downloaded
    const topDownloaded = await Wallpaper.find()
      .sort({ downloads: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalWallpapers,
        totalDownloads: totalDownloads[0]?.total || 0,
        totalLikes: totalLikes[0]?.total || 0,
        recentWallpapers,
        topDownloaded
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create initial admin account (run once)
router.post('/init', async (req, res) => {
  try {
    const existingAdmin = await Admin.findOne();
    
    if (existingAdmin) {
      return res.status(400).json({ success: false, error: 'Admin already exists' });
    }

    const { email, password, name } = req.body;
    
    const admin = new Admin({ email, password, name });
    await admin.save();

    res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      data: { email: admin.email, name: admin.name }
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
