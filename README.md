# NIMALI - Premium Wallpaper Platform

A production-ready, scalable wallpaper platform built with Next.js, Express.js, and MongoDB.

![NIMALI](https://images.unsplash.com/photo-1557683316-973673baf926?w=1200)

## 🚀 Features

- **10,000+ Wallpaper Support** - Optimized for large-scale databases
- **Infinite Scroll** - Smooth pagination with intersection observer
- **Advanced Search** - Full-text search with filters
- **Category Filtering** - 8 categories with dynamic filtering
- **Admin Panel** - Full CRUD operations
- **Unsplash Integration** - Bulk import 500+ wallpapers
- **SEO Optimized** - Meta tags and SSR
- **Dark Theme** - Glassmorphism UI with neon accents

## 🛠️ Tech Stack

### Frontend
- Next.js 14 (App Router)
- Tailwind CSS
- Framer Motion
- React Icons

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose ODM

## 📦 Installation

```
bash
# Clone the repository
cd "d:/Wallpaper project/Web Store"

# Install all dependencies
npm run install:all

# Or install separately
cd client && npm install
cd ../server && npm install
```

## ⚙️ Configuration

### Environment Variables

Create `server/.env`:

```
env
# Server
PORT=5000

# MongoDB (use MongoDB Atlas for production)
MONGODB_URI=mongodb://localhost:27017/nimali
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/nimali

# JWT Secret for admin
JWT_SECRET=your-super-secret-key

# Unsplash API (get from https://unsplash.com/developers)
UNSPLASH_ACCESS_KEY=your_unsplash_access_key
```

## 🚦 Running the Application

```
bash
# Development (both client & server)
npm run dev

# Or run separately:
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

## 📚 API Endpoints

### Wallpapers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wallpapers` | Get paginated wallpapers |
| GET | `/api/wallpapers/trending` | Get trending wallpapers |
| GET | `/api/wallpapers/random` | Get random wallpapers |
| GET | `/api/wallpapers/:id` | Get single wallpaper |
| GET | `/api/wallpapers/:id/related` | Get related wallpapers |
| POST | `/api/wallpapers` | Create wallpaper (admin) |
| POST | `/api/wallpapers/bulk` | Bulk create (admin) |
| PUT | `/api/wallpapers/:id` | Update wallpaper (admin) |
| DELETE | `/api/wallpapers/:id` | Delete wallpaper (admin) |
| POST | `/api/wallpapers/:id/download` | Track download |
| POST | `/api/wallpapers/:id/like` | Toggle like |

### Query Parameters
```
/api/wallpapers?page=1&limit=20&search=nature&category=Nature&sort=-downloads
```

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | Get all categories with counts |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/stats` | Dashboard statistics |

## 📥 Bulk Import

Import 500+ wallpapers from Unsplash:

```
bash
cd server
node scripts/bulkImport.js
```

This will:
- Fetch 510 wallpapers (17 pages × 30 per page)
- Auto-categorize using AI/ML logic
- Store multiple image sizes
- Handle duplicates automatically

## 🗄️ Database Schema

### Wallpaper Collection
```
javascript
{
  _id: ObjectId,
  title: String,           // indexed for text search
  category: String,       // indexed (Nature, Gaming, Anime, etc.)
  image_url_small: String,
  image_url_regular: String,
  image_url_full: String,
  image_url_raw: String,
  resolution: String,     // e.g., "3840x2160"
  width: Number,
  height: Number,
  downloads: Number,      // indexed for sorting
  likes: Number,         // indexed for sorting
  views: Number,
  unsplash_id: String,   // unique for deduplication
  photographer: {
    name: String,
    username: String,
    profile_url: String
  },
  isPremium: Boolean,
  isActive: Boolean,     // indexed
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes
```
javascript
// Compound indexes for optimal queries
{ category: 1, createdAt: -1 }  // Category + time
{ downloads: -1, likes: -1 }    // Popularity sorting
{ category: 1, isActive: 1 }   // Active category filtering
{ title: 'text' }              // Full-text search
```

## ⚡ Performance Optimizations

### Backend
1. **API Caching** - 5-minute in-memory cache
2. **Compound Indexes** - Optimized query paths
3. **Lean Queries** - Reduced memory usage
4. **Parallel Queries** - Promise.all for concurrent fetches
5. **Pagination** - Max 100 items per page

### Frontend
1. **Next.js Image** - Automatic optimization
2. **Lazy Loading** - Native lazy loading
3. **Infinite Scroll** - Intersection Observer
4. **Debounced Search** - 300ms delay
5. **Code Splitting** - Dynamic imports

### Database
1. **Indexing** - All filter/sort fields indexed
2. **Projection** - Select only needed fields
3. **Aggregation Pipeline** - Efficient grouping

## 📱 Responsive Breakpoints

- **Mobile:** < 640px (1-2 columns)
- **Tablet:** 640px - 1024px (2-3 columns)
- **Desktop:** > 1024px (4+ columns)

## 🎨 Color System

```
css
/* Background */
--background: #0f0f1a
--background-secondary: #1a1a2e

/* Primary */
--primary: #6c5ce7
--primary-glow: rgba(108, 92, 231, 0.5)

/* Accent */
--accent: #00cec9
--accent-glow: rgba(0, 206, 201, 0.5)

/* Text */
--text-primary: #ffffff
--text-secondary: #a0a0b0
```

## 📄 Pages

| Route | Description |
|-------|-------------|
| `/` | Homepage with hero & trending |
| `/explore` | Search, filter, infinite scroll |
| `/categories` | Browse by category |
| `/wallpaper/:id` | Detail with download/like |
| `/favorites` | Saved wallpapers (localStorage) |
| `/admin` | Admin dashboard |

## 🔧 Troubleshooting

### MongoDB Connection Error
```
bash
# Install MongoDB locally or use MongoDB Atlas
# Update MONGODB_URI in .env
```

### Port Already in Use
```
bash
# Kill process on port
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>
```

## 📈 Scaling for 10,000+ Wallpapers

### Recommendations

1. **MongoDB Atlas** - Use sharding for horizontal scaling
2. **Redis Cache** - Replace in-memory cache with Redis
3. **CDN** - Use CloudFront/Cloudflare for images
4. **Image Optimization** - Use Next.js Image with provider
5. **API Rate Limiting** - Add express-rate-limit
6. **Connection Pooling** - Configure Mongoose pool

### Performance Benchmarks

| Metric | Target |
|--------|--------|
| First Contentful Paint | < 1.5s |
| Time to Interactive | < 3s |
| API Response (paginated) | < 200ms |
| Database Query | < 50ms |

## 📝 License

MIT License - Feel free to use for personal and commercial projects.

---

Built with ❤️ using Next.js + Express.js + MongoDB
