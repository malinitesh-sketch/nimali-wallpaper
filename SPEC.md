# NIMALI - Premium Wallpaper Platform Specification

## 1. Project Overview

**Project Name:** NIMALI - Where Screens Come Alive
**Project Type:** Full-stack Premium Wallpaper Web Application
**Core Functionality:** A high-end wallpaper platform supporting 10,000+ wallpapers with modern UI, smooth animations, and scalable architecture
**Target Users:** Design enthusiasts, gamers, nature lovers, and anyone seeking premium wallpapers

## 2. Technology Stack

### Frontend
- **Framework:** Next.js 14 (React)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **State Management:** React Context + Local Storage

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB Atlas
- **API:** RESTful API

### External Integrations
- **Image Source:** Unsplash API (initial bulk wallpaper sourcing)

## 3. UI/UX Specification

### Color System
- **Background Primary:** #0f0f1a (Deep dark blue-black)
- **Background Secondary:** #1a1a2e (Slightly lighter dark)
- **Primary:** #6c5ce7 (Purple)
- **Accent:** #00cec9 (Teal/Cyan)
- **Text Primary:** #ffffff
- **Text Secondary:** #a0a0b0
- **Glass Background:** rgba(255, 255, 255, 0.05)
- **Glass Border:** rgba(255, 255, 255, 0.1)

### Typography
- **Primary Font:** "Outfit" (Google Fonts) - Modern geometric sans-serif
- **Secondary Font:** "Space Mono" (Google Fonts) - For technical details
- **Hero Heading:** 72px (desktop), 40px (mobile), font-weight: 700
- **Section Headings:** 36px, font-weight: 600
- **Body Text:** 16px, font-weight: 400
- **Small Text:** 14px, font-weight: 400

### Layout Structure
- **Max Container Width:** 1440px
- **Content Padding:** 24px (mobile), 48px (tablet), 80px (desktop)
- **Grid Gap:** 24px

### Responsive Breakpoints
- **Mobile:** < 640px
- **Tablet:** 640px - 1024px
- **Desktop:** > 1024px

### Visual Effects
- **Glassmorphism:** backdrop-blur: 20px, semi-transparent backgrounds
- **Neon Glow:** box-shadow with primary/accent colors
- **Hover Effects:** scale(1.05), glow effects
- **Page Transitions:** Fade + slide animations

## 4. Page Specifications

### 4.1 Homepage
- **Hero Section:**
  - Fullscreen height (100vh)
  - Animated gradient background with floating particles
  - Animated text with staggered reveal
  - "Nimali – Where Screens Come Alive" heading
  - Subtle scroll indicator with bounce animation
  
- **Trending Section:**
  - Section title with gradient text
  - Masonry grid layout (3-4 columns)
  - 8-12 trending wallpapers
  - Hover: zoom effect + glow + download button reveal

### 4.2 Explore Page
- **Header:** "Explore" title with search bar
- **Search:** Live search with debounce (300ms)
- **Filters:** Category filter chips (horizontal scroll on mobile)
- **Grid:** Responsive masonry grid
- **Infinite Scroll:** Load 20 wallpapers at a time
- **Loading:** Skeleton animation during load

### 4.3 Categories Page
- **Category Cards:**
  - Large cards with category image overlay
  - Category name with icon
  - Wallpaper count
  - Hover: scale + glow effect
  
- **Categories:**
  - Nature (🌿)
  - Gaming (🎮)
  - Anime (🎌)
  - Cars (🚗)
  - Minimal (✨)
  - AMOLED (🌑)
  - 4K (📺)

### 4.4 Wallpaper Detail Page
- **Preview:** Full-width image with lightbox capability
- **Info Section:**
  - Title
  - Category tag
  - Resolution details
  - Download count
  - Like button with animation
- **Actions:**
  - Download button (primary style)
  - Like button (toggle)
- **Related:** Horizontal scroll of related wallpapers

### 4.5 Favorites Page
- **Empty State:** Illustrated empty state
- **Grid:** Saved wallpapers in grid layout
- **Storage:** LocalStorage for guest users

### 4.6 Admin Panel (/admin)
- **Login:** Secure admin login page
- **Dashboard:**
  - Statistics cards (total wallpapers, downloads, likes)
  - Recent activity
- **Wallpaper Management:**
  - Add new wallpaper form
  - Bulk upload (multiple URLs)
  - Edit/Delete functionality
  - Data table with pagination

## 5. Database Schema

### Wallpaper Collection
```
javascript
{
  _id: ObjectId,
  title: String,
  category: String,
  image_url: String,
  resolution: String,
  downloads: Number,
  likes: Number,
  created_at: Date,
  updated_at: Date
}
```

### User Collection (for future)
```
javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  role: String (user/admin),
  favorites: [ObjectId],
  created_at: Date
}
```

## 6. API Endpoints

### Wallpapers
- `GET /api/wallpapers` - Get all wallpapers (with pagination, search, filter)
- `GET /api/wallpapers/:id` - Get single wallpaper
- `POST /api/wallpapers` - Create wallpaper (admin)
- `PUT /api/wallpapers/:id` - Update wallpaper (admin)
- `DELETE /api/wallpapers/:id` - Delete wallpaper (admin)
- `POST /api/wallpapers/:id/download` - Increment download count
- `POST /api/wallpapers/:id/like` - Toggle like

### Categories
- `GET /api/categories` - Get all categories with counts

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/stats` - Get dashboard statistics

### Unsplash Integration
- `GET /api/unsplash/import` - Import wallpapers from Unsplash

## 7. Animations Specification

### Page Transitions
- Exit: fade out + slide up
- Enter: fade in + slide down
- Duration: 0.3s ease-out

### Scroll Reveal
- Trigger: When element enters viewport
- Effect: translateY(30px) → translateY(0), opacity 0 → 1
- Duration: 0.6s ease-out
- Stagger: 0.1s between elements

### Hover Effects
- **Wallpaper Card:**
  - Scale: 1 → 1.05
  - Shadow: glow effect
  - Duration: 0.3s
  
- **Buttons:**
  - Scale: 1 → 0.95 on click
  - Ripple effect on click

### Loading States
- **Skeleton:** Shimmer animation (gradient slide)
- **Spinner:** Rotating ring with glow

### Navbar
- **Scroll Effect:** Background opacity increases on scroll
- **Mobile Menu:** Slide from right with backdrop blur

## 8. Performance Optimizations

- **Image Lazy Loading:** Native lazy loading + blur placeholder
- **Image Optimization:** Next.js Image component with srcset
- **API Caching:** Redis-style in-memory cache (or simple caching)
- **SSR:** Server-side rendering for initial page load
- **Code Splitting:** Dynamic imports for heavy components
- **Pagination:** Cursor-based for infinite scroll

## 9. SEO & Meta Tags

- **Title:** NIMALI - Premium Wallpapers | Where Screens Come Alive
- **Description:** Discover thousands of high-quality wallpapers. Free downloads in 4K, HD. Nature, Gaming, Anime, Cars & more.
- **OG Tags:** Open Graph for social sharing
- **Twitter Cards:** Twitter card meta tags

## 10. Acceptance Criteria

1. ✅ Homepage loads with animated hero and trending wallpapers
2. ✅ Explore page shows all wallpapers with search and filters
3. ✅ Categories page displays all categories with wallpaper counts
4. ✅ Detail page shows wallpaper preview with download/like functionality
5. ✅ Favorites page saves/loads from localStorage
6. ✅ Admin panel has secure login and CRUD operations
7. ✅ All pages are responsive (mobile, tablet, desktop)
8. ✅ Animations are smooth (60fps)
9. ✅ API handles 10,000+ wallpapers efficiently
10. ✅ Dark theme with glassmorphism and neon accents applied consistently
