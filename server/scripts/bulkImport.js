/**
 * Bulk Import Script for Unsplash Wallpapers
 * Fetches 500+ wallpapers from Unsplash API and stores in MongoDB
 * 
 * Usage: node scripts/bulkImport.js
 */

const axios = require('axios');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nimali';

// Unsplash Configuration
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || '';
const PER_PAGE = 30;
const TOTAL_PAGES = 17; // 30 * 17 = 510 wallpapers

// Category mapping for Unsplash topics
const CATEGORY_MAPPING = {
  nature: 'Nature',
  landscapes: 'Nature',
  travel: 'Nature',
  animals: 'Nature',
  architecture: 'Minimal',
  '3d-renders': '4K',
  'abstract': 'Abstract',
  space: 'Space',
  ocean: 'Ocean',
  water: 'Ocean',
  cars: 'Cars',
  vehicles: 'Cars',
  gaming: 'Gaming',
  'technology': 'Gaming',
  anime: 'Anime',
  illustrations: 'Anime',
  'minimal': 'Minimal',
  'textures-patterns': 'Minimal',
  'wallpaper': 'AMOLED'
};

// Wallpaper Schema (inline for this script)
const wallpaperSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, index: 'text' },
  category: { type: String, required: true, index: true },
  image_url_small: { type: String, required: true },
  image_url_regular: { type: String, required: true },
  image_url_full: { type: String, required: true },
  image_url_raw: { type: String },
  resolution: { type: String, default: '1920x1080' },
  width: { type: Number, default: 1920 },
  height: { type: Number, default: 1080 },
  downloads: { type: Number, default: 0, index: true },
  likes: { type: Number, default: 0, index: true },
  views: { type: Number, default: 0 },
  unsplash_id: { type: String, unique: true, sparse: true },
  photographer: {
    name: String,
    username: String,
    profile_url: String
  },
  isPremium: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true, index: true },
  tags: [String]
}, { timestamps: true });

// Compound indexes
wallpaperSchema.index({ category: 1, createdAt: -1 });
wallpaperSchema.index({ downloads: -1, likes: -1 });

const Wallpaper = mongoose.model('Wallpaper', wallpaperSchema);

// Search queries for variety
const SEARCH_QUERIES = [
  'nature landscape',
  'cyberpunk city',
  'abstract art',
  'mountains',
  'ocean waves',
  'car luxury',
  'anime artwork',
  'minimalist design',
  'space galaxy',
  'dark gradient',
  'forest trees',
  'sunset sky',
  'neon lights',
  'architecture modern',
  'wildlife animals',
  'technology futuristic',
  'ocean underwater'
];

// Helper function to determine category
function determineCategory(photo) {
  // Check if photo has explicit topic tags
  if (photo.topic_submissions && Object.keys(photo.topic_submissions).length > 0) {
    const topic = Object.keys(photo.topic_submissions)[0];
    return CATEGORY_MAPPING[topic] || 'Abstract';
  }
  
  // Check tags
  if (photo.tags && photo.tags.length > 0) {
    for (const tag of photo.tags) {
      const tagLower = tag.title.toLowerCase();
      for (const [key, category] of Object.entries(CATEGORY_MAPPING)) {
        if (tagLower.includes(key)) {
          return category;
        }
      }
    }
  }
  
  // Check description/alt description
  const text = `${photo.description || ''} ${photo.alt_description || ''}`.toLowerCase();
  
  if (text.includes('nature') || text.includes('landscape') || text.includes('mountain')) return 'Nature';
  if (text.includes('car') || text.includes('vehicle') || text.includes('automotive')) return 'Cars';
  if (text.includes('anime') || text.includes('manga') || text.includes('illustration')) return 'Anime';
  if (text.includes('game') || text.includes('gaming') || text.includes('cyberpunk')) return 'Gaming';
  if (text.includes('space') || text.includes('galaxy') || text.includes('stars')) return 'Space';
  if (text.includes('ocean') || text.includes('water') || text.includes('sea')) return 'Ocean';
  if (text.includes('abstract') || text.includes('pattern') || text.includes('texture')) return 'Abstract';
  if (text.includes('minimal') || text.includes('clean') || text.includes('simple')) return 'Minimal';
  
  // Default based on random distribution for variety
  const categories = ['Nature', 'Gaming', 'Anime', 'Cars', 'Minimal', 'Abstract', 'Space', 'Ocean'];
  return categories[Math.floor(Math.random() * categories.length)];
}

// Helper function to extract tags from Unsplash
function extractTags(photo) {
  const tags = [];
  
  // Add topic tags
  if (photo.topic_submissions) {
    Object.keys(photo.topic_submissions).forEach(topic => {
      tags.push(topic);
    });
  }
  
  // Add description words as tags
  const text = `${photo.description || ''} ${photo.alt_description || ''}`;
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  tags.push(...words.slice(0, 5));
  
  return [...new Set(tags)].slice(0, 10); // Unique, max 10
}

// Fetch wallpapers from Unsplash
async function fetchFromUnsplash(query, page) {
  try {
    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query,
        page,
        per_page: PER_PAGE,
        orientation: 'landscape',
        content_filter: 'high'
      },
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`
      }
    });
    
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${query} page ${page}:`, error.message);
    return { results: [], total: 0 };
  }
}

// Transform Unsplash photo to our schema
function transformPhoto(photo) {
  const category = determineCategory(photo);
  
  return {
    title: photo.description || photo.alt_description || `Wallpaper ${photo.id}`,
    category,
    image_url_small: photo.urls.small,
    image_url_regular: photo.urls.regular,
    image_url_full: photo.urls.full,
    image_url_raw: photo.urls.raw,
    resolution: `${photo.width}x${photo.height}`,
    width: photo.width,
    height: photo.height,
    downloads: photo.downloads || 0,
    likes: photo.likes || 0,
    views: Math.floor(Math.random() * 10000), // Unsplash doesn't provide views
    unsplash_id: photo.id,
    photographer: {
      name: photo.user.name,
      username: photo.user.username,
      profile_url: photo.user.links.html
    },
    isPremium: false,
    isActive: true,
    tags: extractTags(photo)
  };
}

// Main import function
async function bulkImport() {
  console.log('🚀 Starting Bulk Import from Unsplash...\n');
  
  if (!UNSPLASH_ACCESS_KEY) {
    console.error('❌ Error: UNSPLASH_ACCESS_KEY not configured in .env');
    console.log('Please add UNSPLASH_ACCESS_KEY=your_key to server/.env');
    process.exit(1);
  }
  
  // Connect to MongoDB
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
  
  let totalImported = 0;
  let totalSkipped = 0;
  let errors = [];
  
  // Loop through search queries and pages
  for (const query of SEARCH_QUERIES) {
    console.log(`\n📥 Fetching: "${query}"`);
    
    for (let page = 1; page <= TOTAL_PAGES; page++) {
      try {
        const data = await fetchFromUnsplash(query, page);
        
        if (!data.results || data.results.length === 0) {
          console.log(`  ⚠️  No more results for "${query}" at page ${page}`);
          break;
        }
        
        // Transform photos
        const wallpapers = data.results.map(transformPhoto);
        
        // Insert with conflict handling (skip duplicates)
        for (const wallpaper of wallpapers) {
          try {
            await Wallpaper.findOneAndUpdate(
              { unsplash_id: wallpaper.unsplash_id },
              wallpaper,
              { upsert: true, new: true }
            );
            totalImported++;
          } catch (err) {
            if (err.code === 11000) {
              totalSkipped++;
            } else {
              errors.push(err.message);
            }
          }
        }
        
        console.log(`  ✓ Page ${page}: ${wallpapers.length} wallpapers processed`);
        
        // Rate limiting - be nice to Unsplash API
        await new Promise(resolve => setTimeout(resolve, 250));
        
      } catch (error) {
        console.error(`  ❌ Error on page ${page}:`, error.message);
        errors.push(error.message);
      }
    }
  }
  
  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 IMPORT SUMMARY');
  console.log('='.repeat(50));
  console.log(`✅ Total Imported: ${totalImported}`);
  console.log(`⏭️  Skipped (Duplicates): ${totalSkipped}`);
  console.log(`❌ Errors: ${errors.length}`);
  
  // Get database stats
  const stats = await Wallpaper.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ]);
  
  console.log('\n📈 Wallpapers by Category:');
  stats.forEach(stat => {
    console.log(`  ${stat._id}: ${stat.count}`);
  });
  
  const totalInDb = await Wallpaper.countDocuments();
  console.log(`\n📦 Total in Database: ${totalInDb}`);
  
  // Close connection
  await mongoose.connection.close();
  console.log('\n✅ Import Complete! Database connection closed.');
  
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  bulkImport();
}

module.exports = { bulkImport, transformPhoto, determineCategory };
