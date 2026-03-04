'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiGithub, FiTwitter, FiInstagram, FiHeart } from 'react-icons/fi';

const footerLinks = {
  'Explore': [
    { name: 'All Wallpapers', href: '/explore' },
    { name: 'Trending', href: '/?section=trending' },
    { name: 'New Arrivals', href: '/explore?sort=-createdAt' },
  ],
  'Categories': [
    { name: 'Nature', href: '/categories?cat=Nature' },
    { name: 'Gaming', href: '/categories?cat=Gaming' },
    { name: 'Anime', href: '/categories?cat=Anime' },
    { name: 'Cars', href: '/categories?cat=Cars' },
  ],
  'Support': [
    { name: 'FAQ', href: '/faq' },
    { name: 'Contact', href: '/contact' },
    { name: 'Privacy', href: '/privacy' },
    { name: 'Terms', href: '/terms' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-background-secondary border-t border-glass-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-white font-bold text-xl">N</span>
              </div>
              <span className="text-2xl font-bold text-white">NIMALI</span>
            </Link>
            <p className="text-text-secondary text-sm mb-4">
              Where Screens Come Alive. Discover thousands of premium wallpapers for your devices.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-4">
              {[FiGithub, FiTwitter, FiInstagram].map((Icon, i) => (
                <motion.a
                  key={i}
                  href="#"
                  whileHover={{ scale: 1.1, color: '#00cec9' }}
                  className="text-text-secondary"
                >
                  <Icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-semibold text-white mb-4">{title}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href}
                      className="text-text-secondary hover:text-accent transition-colors text-sm"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-glass-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-secondary text-sm">
            © {new Date().getFullYear()} NIMALI. All rights reserved.
          </p>
          <p className="text-text-secondary text-sm flex items-center gap-1">
            Made with <FiHeart className="w-4 h-4 text-red-500" /> for wallpaper lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
