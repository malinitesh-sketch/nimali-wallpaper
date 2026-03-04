'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import WallpaperCard from '@/components/WallpaperCard';
import Footer from '@/components/Footer';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { FiSearch, FiX, FiFilter } from 'react-icons/fi';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const categories = ['All', 'Nature', 'Gaming', 'Anime', 'Cars', 'Minimal', 'AMOLED', '4K'];

// Demo wallpapers for offline mode
const DEMO_WALLPAPERS = [
  { _id: '1', title: 'Neon City Lights', category: 'Gaming', image_url: 'https://images.unsplash.com/photo-1533134486753-c833f0ed4866?w=800', resolution: '3840x2160', downloads: 12500, likes: 890 },
  { _id: '2', title: 'Mountain Sunrise', category: 'Nature', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', resolution: '3840x2160', downloads: 9800, likes: 720 },
  { _id: '3', title: 'Abstract Waves', category: 'Minimal', image_url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800', resolution: '2560x1440', downloads: 8200, likes: 650 },
  { _id: '4', title: 'Cyberpunk Street', category: 'Gaming', image_url: 'https://images.unsplash.com/photo-1515630278258-407f66498911?w=800', resolution: '3840x2160', downloads: 15600, likes: 1200 },
  { _id: '5', title: 'Forest Path', category: 'Nature', image_url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800', resolution: '3840x2160', downloads: 7600, likes: 580 },
  { _id: '6', title: 'Red Sports Car', category: 'Cars', image_url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800', resolution: '3840x2160', downloads: 11200, likes: 890 },
  { _id: '7', title: 'Anime Sunset', category: 'Anime', image_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800', resolution: '1920x1080', downloads: 9400, likes: 720 },
  { _id: '8', title: 'Pure Black AMOLED', category: 'AMOLED', image_url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800', resolution: '3840x2160', downloads: 22000, likes: 1800 },
  { _id: '9', title: '4K Mountain Peak', category: '4K', image_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800', resolution: '3840x2160', downloads: 18500, likes: 1450 },
  { _id: '10', title: 'Ocean Waves', category: 'Nature', image_url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800', resolution: '3840x2160', downloads: 10200, likes: 780 },
  { _id: '11', title: 'Gaming Setup', category: 'Gaming', image_url: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800', resolution: '3840x2160', downloads: 13800, likes: 1100 },
  { _id: '12', title: 'Minimal Lines', category: 'Minimal', image_url: 'https://images.unsplash.com/photo-1550859492-d5da9d8e45f3?w=800', resolution: '2560x1440', downloads: 6500, likes: 420 },
  { _id: '13', title: 'Classic Car', category: 'Cars', image_url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800', resolution: '3840x2160', downloads: 8900, likes: 670 },
  { _id: '14', title: 'Anime Girl', category: 'Anime', image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800', resolution: '1920x1080', downloads: 12100, likes: 950 },
  { _id: '15', title: 'Dark Gradient', category: 'AMOLED', image_url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800', resolution: '3840x2160', downloads: 19800, likes: 1600 },
  { _id: '16', title: 'Ultra HD Nature', category: '4K', image_url: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800', resolution: '3840x2160', downloads: 21400, likes: 1750 },
];

export default function ExplorePage() {
  const [wallpapers, setWallpapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const observerRef = useRef(null);

  // Initial load
  useEffect(() => {
    fetchWallpapers(1, true);
  }, []);

  // Search with debounce - refetch when search or category changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchWallpapers(1, true);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, selectedCategory]);

  // Filter demo wallpapers by category and search
  const filterDemoWallpapers = (category, searchTerm) => {
    let filtered = [...DEMO_WALLPAPERS];
    
    // Filter by category
    if (category && category !== 'All') {
      filtered = filtered.filter(w => w.category === category);
    }
    
    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(w => 
        w.title.toLowerCase().includes(searchLower) ||
        w.category.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  };

  const useDemoData = () => {
    const filtered = filterDemoWallpapers(selectedCategory, search);
    setWallpapers(filtered);
    setIsDemo(true);
    setHasMore(false);
  };

  const fetchWallpapers = async (pageNum, reset = false) => {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const params = new URLSearchParams({
        page: pageNum,
        limit: 20,
      });

      if (search) params.append('search', search);
      if (selectedCategory !== 'All') params.append('category', selectedCategory);

      const response = await fetch(`${API_URL}/wallpapers?${params}`);
      const data = await response.json();

      if (data.success && data.data.length > 0) {
        if (reset) {
          setWallpapers(data.data);
        } else {
          setWallpapers(prev => [...prev, ...data.data]);
        }
        setHasMore(pageNum < data.pagination.pages);
        setPage(pageNum);
        setIsDemo(false);
      } else {
        useDemoData();
      }
    } catch (err) {
      useDemoData();
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      fetchWallpapers(page + 1);
    }
  };

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loadingMore]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header Section */}
      <section className="pt-32 pb-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-gradient">Explore</span> Wallpapers
            </h1>
            <p className="text-text-secondary text-lg">
              Browse through our collection of {wallpapers.length}+ premium wallpapers
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative mb-6"
          >
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search wallpapers..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-xl text-lg"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-white"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Filter Toggle (Mobile) */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden p-4 glass rounded-xl"
              >
                <FiFilter className="w-5 h-5" />
              </button>
            </div>
          </motion.div>

          {/* Category Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`${showFilters ? 'block' : 'hidden'} md:block mb-8`}
          >
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    selectedCategory === category
                      ? 'bg-primary text-white glow-primary'
                      : 'glass text-text-secondary hover:text-white hover:bg-glass-border'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Wallpapers Grid */}
      <section className="px-4 md:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="masonry-grid">
              {[...Array(12)].map((_, i) => (
                <LoadingSkeleton key={i} height={200 + Math.random() * 150} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-400 text-lg">{error}</p>
            </div>
          ) : wallpapers.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-text-secondary text-xl">No wallpapers found</p>
              <p className="text-text-secondary mt-2">Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div className="masonry-grid">
                {wallpapers.map((wallpaper, index) => (
                  <WallpaperCard
                    key={wallpaper._id}
                    wallpaper={wallpaper}
                    index={index}
                  />
                ))}
              </div>

              {/* Load More Trigger */}
              {hasMore && (
                <div ref={observerRef} className="flex justify-center py-8">
                  {loadingMore && (
                    <div className="flex items-center gap-2 text-text-secondary">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      <span>Loading more...</span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
