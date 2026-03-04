const mongoose = require('mongoose');
const Wallpaper = require('./models/Wallpaper');
const Admin = require('./models/Admin');
require('dotenv').config();

const sampleWallpapers = [
  {
    title: "Serene Mountain Sunrise",
    category: "Nature",
    image_url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920",
    resolution: "1920x1080",
    downloads: 1234,
    likes: 567
  },
  {
    title: "Cyberpunk City Nights",
    category: "Gaming",
    image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920",
    resolution: "1920x1080",
    downloads: 2345,
    likes: 890
  },
  {
    title: "Anime Sakura Dreams",
    category: "Anime",
    image_url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1920",
    resolution: "1920x1080",
    downloads: 1567,
    likes: 678
  },
  {
    title: "Classic Muscle Car",
    category: "Cars",
    image_url: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1920",
    resolution: "1920x1080",
    downloads: 987,
    likes: 345
  },
  {
    title: "Minimalist Geometric",
    category: "Minimal",
    image_url: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1920",
    resolution: "1920x1080",
    downloads: 2345,
    likes: 789
  },
  {
    title: "Pure Black AMOLED",
    category: "AMOLED",
    image_url: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1920",
    resolution: "1920x1080",
    downloads: 3456,
    likes: 901
  },
  {
    title: "4K Abstract Flow",
    category: "4K",
    image_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1920",
    resolution: "3840x2160",
    downloads: 4567,
    likes: 1234
  },
  {
    title: "Tropical Paradise",
    category: "Nature",
    image_url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920",
    resolution: "1920x1080",
    downloads: 1876,
    likes: 654
  },
  {
    title: "Gaming Setup RGB",
    category: "Gaming",
    image_url: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=1920",
    resolution: "1920x1080",
    downloads: 2678,
    likes: 912
  },
  {
    title: "Anime Neon Streets",
    category: "Anime",
    image_url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1920",
    resolution: "1920x1080",
    downloads: 1456,
    likes: 567
  },
  {
    title: "Luxury Sports Car",
    category: "Cars",
    image_url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1920",
    resolution: "1920x1080",
    downloads: 1234,
    likes: 456
  },
  {
    title: "White Minimalist Art",
    category: "Minimal",
    image_url: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=1920",
    resolution: "1920x1080",
    downloads: 1987,
    likes: 678
  },
  {
    title: "Dark AMOLED Gradient",
    category: "AMOLED",
    image_url: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1920",
    resolution: "1920x1080",
    downloads: 3567,
    likes: 1023
  },
  {
    title: "4K Cosmic Universe",
    category: "4K",
    image_url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1920",
    resolution: "3840x2160",
    downloads: 5678,
    likes: 1567
  },
  {
    title: "Northern Lights Aurora",
    category: "Nature",
    image_url: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1920",
    resolution: "1920x1080",
    downloads: 2876,
    likes: 987
  },
  {
    title: "Gaming Controller",
    category: "Gaming",
    image_url: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=1920",
    resolution: "1920x1080",
    downloads: 1567,
    likes: 543
  },
  {
    title: "Anime Character Art",
    category: "Anime",
    image_url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1920",
    resolution: "1920x1080",
    downloads: 1876,
    likes: 678
  },
  {
    title: "Vintage Classic Car",
    category: "Cars",
    image_url: "https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=1920",
    resolution: "1920x1080",
    downloads: 987,
    likes: 345
  },
  {
    title: "Simple Clean Lines",
    category: "Minimal",
    image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920",
    resolution: "1920x1080",
    downloads: 1234,
    likes: 456
  },
  {
    title: "Pure Black Wallpaper",
    category: "AMOLED",
    image_url: "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=1920",
    resolution: "1920x1080",
    downloads: 4567,
    likes: 1234
  },
  {
    title: "4K Mountain Peak",
    category: "4K",
    image_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920",
    resolution: "3840x2160",
    downloads: 6789,
    likes: 2345
  },
  {
    title: "Forest Green Path",
    category: "Nature",
    image_url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920",
    resolution: "1920x1080",
    downloads: 2134,
    likes: 765
  },
  {
    title: "Esports Arena",
    category: "Gaming",
    image_url: "https://images.unsplash.com/photo-1542751110-97427bbecf20?w=1920",
    resolution: "1920x1080",
    downloads: 1765,
    likes: 654
  },
  {
    title: "Anime Girl Portrait",
    category: "Anime",
    image_url: "https://images.unsplash.com/photo-1580477667995-2b94f01c9516?w=1920",
    resolution: "1920x1080",
    downloads: 2345,
    likes: 876
  }
];

async function seed() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nimali';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing wallpapers
    await Wallpaper.deleteMany({});
    console.log('🗑️ Cleared existing wallpapers');

    // Insert sample wallpapers
    await Wallpaper.insertMany(sampleWallpapers);
    console.log(`✅ Inserted ${sampleWallpapers.length} wallpapers`);

    // Create default admin (if not exists)
    const adminExists = await Admin.findOne({ email: 'admin@nimali.com' });
    if (!adminExists) {
      await Admin.create({
        email: 'admin@nimali.com',
        password: 'admin123',
        name: 'Admin'
      });
      console.log('✅ Created default admin account');
      console.log('   Email: admin@nimali.com');
      console.log('   Password: admin123');
    } else {
      console.log('ℹ️ Admin account already exists');
    }

    console.log('🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
