'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WallpaperCard from '@/components/WallpaperCard';
import { FiHeart, FiSearch, FiCompass } from 'react-icons/fi';

const FAVORITES_KEY = 'nimali_favorites';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse favorites:', e);
        setFavorites([]);
      }
    }
    setLoading(false);
  };

  const removeFavorite = (id) => {
    const updated = favorites.filter(w => w._id !== id);
    setFavorites(updated);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  };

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
              <span className="text-gradient">Favorites</span>
            </h1>
            <p className="text-text-secondary text-lg">
              Your saved wallpapers collection
            </p>
          </motion.div>
        </div>
      </section>

      {/* Favorites Grid */}
      <section className="px-4 md:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : favorites.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full glass flex items-center justify-center">
                <FiHeart className="w-12 h-12 text-text-secondary" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                No favorites yet
              </h2>
              <p className="text-text-secondary mb-8">
                Start exploring and save wallpapers you love
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/explore" className="btn-primary flex items-center gap-2">
                  <FiSearch className="w-4 h-4" />
                  Search Wallpapers
                </Link>
                <Link href="/categories" className="btn-outline flex items-center gap-2">
                  <FiCompass className="w-4 h-4" />
                  Browse Categories
                </Link>
              </div>
            </motion.div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-text-secondary">
                  {favorites.length} saved wallpaper{favorites.length !== 1 ? 's' : ''}
                </p>
              </div>

              <div className="masonry-grid">
                <AnimatePresence>
                  {favorites.map((wallpaper, index) => (
                    <motion.div
                      key={wallpaper._id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <WallpaperCard 
                        wallpaper={wallpaper} 
                        index={index} 
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
