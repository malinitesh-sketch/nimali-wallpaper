'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LoadingSkeleton from '@/components/LoadingSkeleton';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const categoryData = [
  { name: 'Nature', icon: '🌿', description: 'Breathtaking landscapes and natural beauty', color: 'from-green-500 to-emerald-600' },
  { name: 'Gaming', icon: '🎮', description: 'Epic gaming moments and characters', color: 'from-purple-500 to-pink-600' },
  { name: 'Anime', icon: '🎌', description: 'Vibrant anime art and characters', color: 'from-pink-500 to-rose-600' },
  { name: 'Cars', icon: '🚗', description: 'Luxury and classic automobiles', color: 'from-red-500 to-orange-600' },
  { name: 'Minimal', icon: '✨', description: 'Clean and minimalist designs', color: 'from-blue-500 to-cyan-600' },
  { name: 'AMOLED', icon: '🌑', description: 'Pure black wallpapers for AMOLED', color: 'from-gray-700 to-gray-900' },
  { name: '4K', icon: '📺', description: 'Ultra high-definition quality', color: 'from-indigo-500 to-violet-600' },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/categories`);
      const data = await response.json();

      if (data.success) {
        // Merge with static data to ensure all categories exist
        const merged = categoryData.map(cat => {
          const found = data.data.find(c => c.name === cat.name);
          return {
            ...cat,
            count: found?.count || 0,
            totalDownloads: found?.totalDownloads || 0,
          };
        });
        setCategories(merged);
      } else {
        setCategories(categoryData);
      }
    } catch (err) {
      console.error(err);
      setCategories(categoryData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header Section */}
      <section className="pt-32 pb-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Browse <span className="text-gradient">Categories</span>
            </h1>
            <p className="text-text-secondary text-lg max-w-2xl mx-auto">
              Explore wallpapers by category. Find the perfect style for your screen
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="px-4 md:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <LoadingSkeleton key={i} height={200} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category, index) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/explore?category=${category.name}`}>
                    <motion.div
                      whileHover={{ scale: 1.02, y: -5 }}
                      className="relative overflow-hidden rounded-2xl bg-background-secondary group cursor-pointer"
                    >
                      {/* Gradient Background */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-20 group-hover:opacity-30 transition-opacity`} />
                      
                      {/* Animated Shapes */}
                      <div className="absolute inset-0 overflow-hidden">
                        <motion.div
                          className={`absolute -right-8 -top-8 w-40 h-40 rounded-full bg-gradient-to-br ${category.color} opacity-30`}
                          animate={{
                            scale: [1, 1.2, 1],
                            rotate: [0, 180, 360],
                          }}
                          transition={{
                            duration: 20,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                      </div>

                      {/* Content */}
                      <div className="relative p-8">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-5xl mb-4">{category.icon}</div>
                            <h3 className="text-2xl font-bold text-white mb-2">
                              {category.name}
                            </h3>
                            <p className="text-text-secondary">
                              {category.description}
                            </p>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="mt-6 flex items-center gap-6">
                          <div className="glass rounded-lg px-4 py-2">
                            <span className="text-2xl font-bold text-gradient">
                              {category.count}
                            </span>
                            <span className="text-text-secondary ml-2 text-sm">
                              wallpapers
                            </span>
                          </div>
                        </div>

                        {/* Hover Effect */}
                        <motion.div
                          className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent"
                          initial={{ scaleX: 0 }}
                          whileHover={{ scaleX: 1 }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
