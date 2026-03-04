'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WallpaperCard from '@/components/WallpaperCard';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { FiDownload, FiHeart, FiShare2, FiArrowLeft, FiCheck, FiEye } from 'react-icons/fi';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function WallpaperDetailPage() {
  const params = useParams();
  const [wallpaper, setWallpaper] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDownloaded, setShowDownloaded] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchWallpaper();
      fetchRelated();
    }
  }, [params.id]);

  const fetchWallpaper = async () => {
    try {
      const response = await fetch(`${API_URL}/wallpapers/${params.id}`);
      const data = await response.json();

      if (data.success) {
        setWallpaper(data.data);
        setIsLiked(data.data.isLiked || false);
        setLikes(data.data.likes || 0);
      } else {
        setError('Wallpaper not found');
      }
    } catch (err) {
      setError('Failed to load wallpaper');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelated = async () => {
    try {
      const response = await fetch(`${API_URL}/wallpapers/${params.id}/related`);
      const data = await response.json();

      if (data.success) {
        setRelated(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async () => {
    try {
      const response = await fetch(`${API_URL}/wallpapers/${params.id}/like`, {
        method: 'POST',
      });
      const data = await response.json();

      if (data.success) {
        setIsLiked(data.data.isLiked);
        setLikes(data.data.likes);
      }
    } catch (error) {
      console.error('Failed to like wallpaper:', error);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);

    try {
      await fetch(`${API_URL}/wallpapers/${params.id}/download`, {
        method: 'POST',
      });

      window.open(wallpaper.image_url, '_blank');
      
      setShowDownloaded(true);
      setTimeout(() => setShowDownloaded(false), 2000);
    } catch (error) {
      console.error('Failed to download wallpaper:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: wallpaper.title,
        text: `Check out this wallpaper: ${wallpaper.title}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-20 px-4">
          <div className="max-w-5xl mx-auto">
            <LoadingSkeleton height={500} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !wallpaper) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-20 px-4 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Wallpaper not found</h1>
          <Link href="/explore" className="btn-primary inline-block">
            Browse Wallpapers
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Back Button */}
      <div className="pt-24 pb-4 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <Link 
            href="/explore"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-white transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
            <span>Back to Explore</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <section className="px-4 md:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Image Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2"
            >
              <div className="relative rounded-2xl overflow-hidden bg-background-secondary">
                <div className="aspect-[16/10] relative">
                  <Image
                    src={wallpaper.image_url}
                    alt={wallpaper.title}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                  />
                </div>
              </div>
            </motion.div>

            {/* Details Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              {/* Title & Category */}
              <div className="glass rounded-2xl p-6">
                <span className="category-badge mb-3 inline-block">
                  {wallpaper.category}
                </span>
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">
                  {wallpaper.title}
                </h1>

                {/* Stats */}
                <div className="flex items-center gap-6 text-text-secondary">
                  <div className="flex items-center gap-2">
                    <FiEye className="w-5 h-5" />
                    <span>{wallpaper.downloads} downloads</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiHeart className="w-5 h-5" />
                    <span>{likes} likes</span>
                  </div>
                </div>
              </div>

              {/* Resolution */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
                  Resolution
                </h3>
                <p className="text-2xl font-mono text-white">
                  {wallpaper.resolution}
                </p>
              </div>

              {/* Actions */}
              <div className="glass rounded-2xl p-6 space-y-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                    showDownloaded 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gradient-to-r from-primary to-accent text-white hover:shadow-lg hover:shadow-primary/30'
                  }`}
                >
                  {showDownloaded ? (
                    <>
                      <FiCheck className="w-5 h-5" />
                      <span>Downloaded!</span>
                    </>
                  ) : isDownloading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <FiDownload className="w-5 h-5" />
                      <span>Download Wallpaper</span>
                    </>
                  )}
                </motion.button>

                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLike}
                    className={`flex-1 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                      isLiked
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'glass text-text-secondary hover:text-white'
                    }`}
                  >
                    <FiHeart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    <span>{isLiked ? 'Liked' : 'Like'}</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleShare}
                    className="flex-1 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 glass text-text-secondary hover:text-white transition-all"
                  >
                    <FiShare2 className="w-5 h-5" />
                    <span>Share</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Related Wallpapers */}
      {related.length > 0 && (
        <section className="px-4 md:px-8 pb-20">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-8">
              Related <span className="text-gradient">Wallpapers</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {related.map((wallpaper, index) => (
                <WallpaperCard key={wallpaper._id} wallpaper={wallpaper} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
