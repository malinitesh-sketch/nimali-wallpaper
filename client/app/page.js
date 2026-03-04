'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import WallpaperCard from '@/components/WallpaperCard';
import HeroSection from '@/components/HeroSection';
import Footer from '@/components/Footer';
import LoadingSkeleton from '@/components/LoadingSkeleton';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Demo data for when backend is not available
const DEMO_WALLPAPERS = [
  { _id: '1', title: 'Neon City Lights', category: 'Gaming', image_url: 'https://images.unsplash.com/photo-1533134486753-c833f0ed4866?w=800', resolution: '3840x2160', downloads: 12500, likes: 890 },
  { _id: '2', title: 'Mountain Sunrise', category: 'Nature', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', resolution: '3840x2160', downloads: 9800, likes: 720 },
  { _id: '3', title: 'Abstract Waves', category: 'Minimal', image_url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800', resolution: '2560x1440', downloads: 8200, likes: 650 },
  { _id: '4', title: 'Cyberpunk Street', category: 'Gaming', image_url: 'https://images.unsplash.com/photo-1515630278258-407f66498911?w=800', resolution: '3840x2160', downloads: 15600, likes: 1200 },
  { _id: '5', title: 'Forest Path', category: 'Nature', image_url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800', resolution: '3840x2160', downloads: 7600, likes: 580 },
  { _id: '6', title: 'Red Sports Car', category: 'Cars', image_url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800', resolution: '3840x2160', downloads: 11200, likes: 890 },
  { _id: '7', title: 'Anime Sunset', category: 'Anime', image_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800', resolution: '1920x1080', downloads: 9400, likes: 720 },
  { _id: '8', title: 'Pure Black AMOLED', category: 'AMOLED', image_url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800', resolution: '3840x2160', downloads: 22000, likes: 1800 },
];

export default function Home() {
  const [trendingWallpapers, setTrendingWallpapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    fetchTrendingWallpapers();
  }, []);

  const fetchTrendingWallpapers = async () => {
    try {
      const response = await fetch(`${API_URL}/wallpapers/trending`);
      const data = await response.json();
      
      if (data.success && data.data.length > 0) {
        setTrendingWallpapers(data.data);
        setIsDemo(false);
      } else {
        // Use demo data if no wallpapers found
        setTrendingWallpapers(DEMO_WALLPAPERS);
        setIsDemo(true);
      }
    } catch (err) {
      // Use demo data on connection error
      console.log('Using demo data - backend not available');
      setTrendingWallpapers(DEMO_WALLPAPERS);
      setIsDemo(true);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <HeroSection />
      
      {/* Trending Wallpapers Section */}
      <section className="py-20 px-4 md:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="text-gradient">Trending</span> Wallpapers
            </h2>
            <p className="text-text-secondary text-lg">
              Discover the most popular wallpapers loved by our community
            </p>
          </motion.div>

          {loading ? (
            <div className="masonry-grid">
              {[...Array(8)].map((_, i) => (
                <LoadingSkeleton key={i} height={200 + Math.random() * 150} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-400 text-lg">{error}</p>
              <p className="text-text-secondary mt-2">
                Make sure the backend server is running on port 5000
              </p>
            </div>
          ) : (
            <div className="masonry-grid">
              {trendingWallpapers.map((wallpaper, index) => (
                <WallpaperCard 
                  key={wallpaper._id} 
                  wallpaper={wallpaper}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center glass rounded-3xl p-12 glow-hover"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Transform Your Screen?
          </h2>
          <p className="text-text-secondary text-lg mb-8">
            Explore thousands of premium wallpapers and find the perfect one for your device
          </p>
          <a 
            href="/explore"
            className="btn-primary inline-block"
          >
            Explore All Wallpapers
          </a>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
