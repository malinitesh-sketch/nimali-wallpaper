'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiDownload, FiHeart, FiEye, FiCheck } from 'react-icons/fi';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function WallpaperCard({ wallpaper, index = 0 }) {
  const [isLiked, setIsLiked] = useState(wallpaper.isLiked || false);
  const [likes, setLikes] = useState(wallpaper.likes || 0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDownloaded, setShowDownloaded] = useState(false);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const response = await fetch(`${API_URL}/wallpapers/${wallpaper._id}/like`, {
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

  const handleDownload = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDownloading(true);

    try {
      // Increment download count
      await fetch(`${API_URL}/wallpapers/${wallpaper._id}/download`, {
        method: 'POST',
      });

      // Open image in new tab for download
      window.open(wallpaper.image_url, '_blank');
      
      setShowDownloaded(true);
      setTimeout(() => setShowDownloaded(false), 2000);
    } catch (error) {
      console.error('Failed to download wallpaper:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className="group"
    >
      <Link href={`/wallpaper/${wallpaper._id}`}>
        <div className="relative rounded-2xl overflow-hidden bg-background-secondary card-hover">
          {/* Image Container */}
          <div className="img-zoom-container aspect-[3/4] relative">
            <Image
              src={wallpaper.image_url}
              alt={wallpaper.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading="lazy"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Actions (visible on hover) */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
              {/* Download Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleDownload}
                disabled={isDownloading}
                className={`download-btn ${showDownloaded ? 'bg-green-500' : ''}`}
              >
                {showDownloaded ? (
                  <FiCheck className="w-4 h-4" />
                ) : isDownloading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <FiDownload className="w-4 h-4" />
                )}
                <span>{showDownloaded ? 'Saved' : 'Download'}</span>
              </motion.button>

              {/* Like Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleLike}
                className={`like-btn ${isLiked ? 'liked' : ''}`}
              >
                <FiHeart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{likes}</span>
              </motion.button>
            </div>

            {/* Category Badge */}
            <div className="absolute top-4 left-4">
              <span className="category-badge">
                {wallpaper.category}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="p-4">
            <h3 className="font-semibold text-white truncate mb-2">
              {wallpaper.title}
            </h3>
            <div className="flex items-center justify-between text-sm text-text-secondary">
              <span className="font-mono">{wallpaper.resolution}</span>
              <div className="flex items-center gap-1">
                <FiEye className="w-4 h-4" />
                <span>{wallpaper.downloads || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
