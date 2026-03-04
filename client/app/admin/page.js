'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiLock, FiUser, FiBarChart2, FiImage, FiPlus, FiTrash2, FiEdit, FiDownload, FiLogOut, FiUpload } from 'react-icons/fi';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);
  
  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard data
  const [stats, setStats] = useState(null);
  const [wallpapers, setWallpapers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [editingWallpaper, setEditingWallpaper] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    category: 'Nature',
    image_url: '',
    resolution: '1920x1080',
  });
  const [bulkData, setBulkData] = useState('');
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
      fetchWallpapers();
    }
  }, [isAuthenticated, page]);

  const checkAuth = () => {
    const token = localStorage.getItem('nimali_admin_token');
    if (token) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');

    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('nimali_admin_token', data.data.token);
        setIsAuthenticated(true);
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (error) {
      setLoginError('Failed to connect to server');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('nimali_admin_token');
    setIsAuthenticated(false);
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('nimali_admin_token');
      const response = await fetch(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchWallpapers = async () => {
    try {
      const response = await fetch(`${API_URL}/wallpapers?page=${page}&limit=10`);
      const data = await response.json();

      if (data.success) {
        setWallpapers(data.data);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Failed to fetch wallpapers:', error);
    }
  };

  const handleAddWallpaper = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('nimali_admin_token');
      const response = await fetch(`${API_URL}/wallpapers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setShowAddModal(false);
        setFormData({ title: '', category: 'Nature', image_url: '', resolution: '1920x1080' });
        fetchWallpapers();
        fetchStats();
      } else {
        alert(data.error || 'Failed to add wallpaper');
      }
    } catch (error) {
      alert('Failed to add wallpaper');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkAdd = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('nimali_admin_token');
      
      // Parse the bulk data (expects JSON array)
      let wallpapers;
      try {
        wallpapers = JSON.parse(bulkData);
      } catch {
        alert('Invalid JSON format');
        setSaving(false);
        return;
      }

      const response = await fetch(`${API_URL}/wallpapers/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ wallpapers }),
      });

      const data = await response.json();

      if (data.success) {
        setShowBulkModal(false);
        setBulkData('');
        fetchWallpapers();
        fetchStats();
        alert(`Successfully added ${data.data.length} wallpapers`);
      } else {
        alert(data.error || 'Failed to add wallpapers');
      }
    } catch (error) {
      alert('Failed to add wallpapers');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this wallpaper?')) return;

    try {
      const token = localStorage.getItem('nimali_admin_token');
      const response = await fetch(`${API_URL}/wallpapers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.success) {
        fetchWallpapers();
        fetchStats();
      } else {
        alert(data.error || 'Failed to delete wallpaper');
      }
    } catch (error) {
      alert('Failed to delete wallpaper');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('nimali_admin_token');
      const response = await fetch(`${API_URL}/wallpapers/${editingWallpaper._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setEditingWallpaper(null);
        setFormData({ title: '', category: 'Nature', image_url: '', resolution: '1920x1080' });
        fetchWallpapers();
      } else {
        alert(data.error || 'Failed to update wallpaper');
      }
    } catch (error) {
      alert('Failed to update wallpaper');
    } finally {
      setSaving(false);
    }
  };

  // Login Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="glass rounded-3xl p-8">
            {/* Logo */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
                <FiLock className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white">Admin Login</h1>
              <p className="text-text-secondary mt-2">Access the NIMALI admin panel</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Email
                </label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12"
                    placeholder="admin@nimali.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {loginError && (
                <p className="text-red-400 text-sm">{loginError}</p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full btn-primary"
              >
                {loggingIn ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <p className="text-text-secondary text-sm text-center mt-6">
              Contact the developer for admin access
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass border-b border-glass-border">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-white font-bold text-xl">N</span>
              </div>
              <h1 className="text-xl font-bold text-white">NIMALI Admin</h1>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:text-white hover:bg-glass transition-colors"
            >
              <FiLogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <FiImage className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-text-secondary text-sm">Total Wallpapers</p>
                  <p className="text-3xl font-bold text-white">{stats.totalWallpapers}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                  <FiDownload className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-text-secondary text-sm">Total Downloads</p>
                  <p className="text-3xl font-bold text-white">{stats.totalDownloads}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                  <FiBarChart2 className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <p className="text-text-secondary text-sm">Total Likes</p>
                  <p className="text-3xl font-bold text-white">{stats.totalLikes}</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('wallpapers')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'wallpapers'
                ? 'bg-primary text-white'
                : 'glass text-text-secondary hover:text-white'
            }`}
          >
            <FiImage className="w-4 h-4 inline mr-2" />
            Wallpapers
          </button>
        </div>

        {/* Actions Bar */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">Manage Wallpapers</h2>
            <p className="text-text-secondary text-sm">Add, edit, or remove wallpapers</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowBulkModal(true)}
              className="btn-outline flex items-center gap-2"
            >
              <FiUpload className="w-4 h-4" />
              Bulk Upload
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <FiPlus className="w-4 h-4" />
              Add Wallpaper
            </button>
          </div>
        </div>

        {/* Wallpapers Table */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-glass-border">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">Image</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">Title</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">Category</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">Resolution</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">Downloads</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-text-secondary">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass-border">
                {wallpapers.map((wallpaper) => (
                  <tr key={wallpaper._id} className="hover:bg-glass transition-colors">
                    <td className="px-6 py-4">
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-background-secondary">
                        <img
                          src={wallpaper.image_url}
                          alt={wallpaper.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white font-medium max-w-xs truncate">
                      {wallpaper.title}
                    </td>
                    <td className="px-6 py-4">
                      <span className="category-badge">{wallpaper.category}</span>
                    </td>
                    <td className="px-6 py-4 text-text-secondary font-mono">
                      {wallpaper.resolution}
                    </td>
                    <td className="px-6 py-4 text-text-secondary">
                      {wallpaper.downloads}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingWallpaper(wallpaper);
                            setFormData({
                              title: wallpaper.title,
                              category: wallpaper.category,
                              image_url: wallpaper.image_url,
                              resolution: wallpaper.resolution,
                            });
                          }}
                          className="p-2 rounded-lg text-text-secondary hover:text-primary hover:bg-primary/10 transition-colors"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(wallpaper._id)}
                          className="p-2 rounded-lg text-text-secondary hover:text-red-400 hover:bg-red-400/10 transition-colors"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-glass-border flex items-center justify-between">
              <p className="text-text-secondary text-sm">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg glass text-text-secondary hover:text-white disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-lg glass text-text-secondary hover:text-white disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg glass rounded-2xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-6">Add New Wallpaper</h3>
            <form onSubmit={handleAddWallpaper} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full"
                >
                  <option value="Nature">Nature</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Anime">Anime</option>
                  <option value="Cars">Cars</option>
                  <option value="Minimal">Minimal</option>
                  <option value="AMOLED">AMOLED</option>
                  <option value="4K">4K</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Image URL</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Resolution</label>
                <input
                  type="text"
                  value={formData.resolution}
                  onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
                  className="w-full"
                  placeholder="1920x1080"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 btn-primary"
                >
                  {saving ? 'Saving...' : 'Add Wallpaper'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg glass rounded-2xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-6">Bulk Upload Wallpapers</h3>
            <form onSubmit={handleBulkAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Paste JSON Array
                </label>
                <textarea
                  value={bulkData}
                  onChange={(e) => setBulkData(e.target.value)}
                  className="w-full h-48 font-mono text-sm"
                  placeholder='[{"title": "Wallpaper 1", "category": "Nature", "image_url": "https://...", "resolution": "1920x1080"}]'
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="flex-1 btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 btn-primary"
                >
                  {saving ? 'Uploading...' : 'Upload Wallpapers'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Modal */}
      {editingWallpaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg glass rounded-2xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-6">Edit Wallpaper</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full"
                >
                  <option value="Nature">Nature</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Anime">Anime</option>
                  <option value="Cars">Cars</option>
                  <option value="Minimal">Minimal</option>
                  <option value="AMOLED">AMOLED</option>
                  <option value="4K">4K</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Image URL</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Resolution</label>
                <input
                  type="text"
                  value={formData.resolution}
                  onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
                  className="w-full"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingWallpaper(null)}
                  className="flex-1 btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 btn-primary"
                >
                  {saving ? 'Saving...' : 'Update Wallpaper'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
