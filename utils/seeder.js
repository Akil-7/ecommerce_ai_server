const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load env vars
dotenv.config();

// Load models
const { User, Product } = require('../models');

// Connect to DB
mongoose.connect(process.env.MONGODB_URI);

// Demo Users Data
const users = [
  {
    name: 'Ashwin',
    email: 'ashwin@anicart.com',
    password: 'Anime@123',
    avatar: 'A',
    role: 'admin',
    accountType: 'Elite',
    points: 500,
    streakDays: 15,
  },
  {
    name: 'Demo User',
    email: 'demo@anicart.com',
    password: 'Demo@1234',
    avatar: 'D',
    role: 'user',
    accountType: 'Standard',
    points: 150,
    streakDays: 1,
  },
];

// Demo Products Data (Anime Wallpapers)
const products = [
  {
    name: 'Neon Genesis Evangelion - Unit 01',
    description: 'Stunning 4K wallpaper featuring EVA Unit 01 in purple and green neon aesthetic. Perfect for dual monitor setups.',
    price: 4.99,
    comparePrice: 9.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800', alt: 'EVA Unit 01', isPrimary: true },
    ],
    category: 'Anime',
    series: 'Neon Genesis Evangelion',
    tags: ['mecha', 'neon', 'purple', 'cyberpunk', 'eva'],
    resolution: '3840x2160',
    aspectRatio: '16:9',
    format: 'PNG',
    fileSize: '8-12 MB',
    isFeatured: true,
    isNewArrival: true,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#6B21A8', '#10B981', '#000000'],
  },
  {
    name: 'Attack on Titan - Survey Corps',
    description: 'Epic wallpaper featuring the Wings of Freedom emblem with dramatic titan background.',
    price: 3.99,
    comparePrice: 7.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1541562232579-512a21360020?w=800', alt: 'Survey Corps', isPrimary: true },
    ],
    category: 'Anime',
    series: 'Attack on Titan',
    tags: ['action', 'military', 'green', 'emblem'],
    resolution: '3840x2160',
    aspectRatio: '16:9',
    format: 'JPG',
    fileSize: '5-8 MB',
    isFeatured: true,
    isNewArrival: false,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#166534', '#1F2937', '#FEF3C7'],
  },
  {
    name: 'Demon Slayer - Tanjiro Water Breathing',
    description: 'Beautiful water breathing technique visualization with flowing blue waves and cherry blossoms.',
    price: 5.99,
    comparePrice: 11.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800', alt: 'Water Breathing', isPrimary: true },
    ],
    category: 'Anime',
    series: 'Demon Slayer',
    tags: ['action', 'water', 'blue', 'sakura', 'katana'],
    resolution: '3840x2160',
    aspectRatio: '16:9',
    format: 'PNG',
    fileSize: '10-15 MB',
    isFeatured: true,
    isNewArrival: true,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#3B82F6', '#F472B6', '#1E3A8A'],
  },
  {
    name: 'Cyberpunk Edgerunners - Night City',
    description: 'Neon-soaked Night City skyline with cyberpunk aesthetic and glitch effects.',
    price: 4.99,
    comparePrice: 0,
    images: [
      { url: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=800', alt: 'Night City', isPrimary: true },
    ],
    category: 'Cyberpunk',
    series: 'Cyberpunk Edgerunners',
    tags: ['cyberpunk', 'neon', 'city', 'futuristic', 'pink'],
    resolution: '3840x2160',
    aspectRatio: '21:9',
    format: 'JPG',
    fileSize: '6-10 MB',
    isFeatured: true,
    isNewArrival: true,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#F472B6', '#06B6D4', '#1F2937'],
  },
  {
    name: 'Studio Ghibli - Spirited Away Bathhouse',
    description: 'Whimsical bathhouse scene from Spirited Away with warm lantern lighting and magical atmosphere.',
    price: 3.99,
    comparePrice: 7.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800', alt: 'Bathhouse', isPrimary: true },
    ],
    category: 'Anime',
    series: 'Spirited Away',
    tags: ['ghibli', 'fantasy', 'warm', 'magical', 'architecture'],
    resolution: '2560x1440',
    aspectRatio: '16:9',
    format: 'JPG',
    fileSize: '4-7 MB',
    isFeatured: false,
    isNewArrival: false,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#F59E0B', '#DC2626', '#FEF3C7'],
  },
  {
    name: 'One Piece - Thousand Sunny',
    description: 'The iconic Thousand Sunny ship sailing on crystal blue waters under golden sunset.',
    price: 4.99,
    comparePrice: 8.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', alt: 'Thousand Sunny', isPrimary: true },
    ],
    category: 'Anime',
    series: 'One Piece',
    tags: ['adventure', 'pirate', 'ocean', 'sunset', 'ship'],
    resolution: '3840x2160',
    aspectRatio: '16:9',
    format: 'JPG',
    fileSize: '6-9 MB',
    isFeatured: true,
    isNewArrival: false,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#F59E0B', '#3B82F6', '#FCD34D'],
  },
  {
    name: 'Jujutsu Kaisen - Domain Expansion',
    description: 'Intense domain expansion scene with cursed energy effects and dark atmosphere.',
    price: 5.99,
    comparePrice: 0,
    images: [
      { url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800', alt: 'Domain Expansion', isPrimary: true },
    ],
    category: 'Anime',
    series: 'Jujutsu Kaisen',
    tags: ['action', 'dark', 'cursed', 'energy', 'red'],
    resolution: '3840x2160',
    aspectRatio: '16:9',
    format: 'PNG',
    fileSize: '8-12 MB',
    isFeatured: false,
    isNewArrival: true,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#DC2626', '#1F2937', '#7F1D1D'],
  },
  {
    name: 'My Hero Academia - Plus Ultra',
    description: 'Dynamic action pose with explosive energy effects and iconic Plus Ultra colors.',
    price: 3.99,
    comparePrice: 6.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1560972550-aba3456b5564?w=800', alt: 'Plus Ultra', isPrimary: true },
    ],
    category: 'Anime',
    series: 'My Hero Academia',
    tags: ['action', 'hero', 'green', 'energy', 'dynamic'],
    resolution: '2560x1440',
    aspectRatio: '16:9',
    format: 'JPG',
    fileSize: '4-6 MB',
    isFeatured: false,
    isNewArrival: false,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#10B981', '#F59E0B', '#3B82F6'],
  },
  {
    name: 'Naruto - Rasengan Chakra',
    description: 'Powerful Rasengan technique with swirling blue chakra and particle effects.',
    price: 4.99,
    comparePrice: 9.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800', alt: 'Rasengan', isPrimary: true },
    ],
    category: 'Anime',
    series: 'Naruto',
    tags: ['action', 'ninja', 'blue', 'energy', 'technique'],
    resolution: '3840x2160',
    aspectRatio: '16:9',
    format: 'PNG',
    fileSize: '7-11 MB',
    isFeatured: true,
    isNewArrival: false,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#3B82F6', '#FCD34D', '#1E40AF'],
  },
  {
    name: 'Sword Art Online - Aincrad Floating Castle',
    description: 'Breathtaking view of Aincrad floating castle in the sky with dramatic clouds.',
    price: 5.99,
    comparePrice: 0,
    images: [
      { url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800', alt: 'Aincrad', isPrimary: true },
    ],
    category: 'Gaming',
    series: 'Sword Art Online',
    tags: ['fantasy', 'castle', 'sky', 'architecture', 'mmorpg'],
    resolution: '3840x2160',
    aspectRatio: '16:9',
    format: 'JPG',
    fileSize: '6-10 MB',
    isFeatured: false,
    isNewArrival: true,
    artist: { name: 'AniCart Studio', avatar: '' },
    colors: ['#60A5FA', '#FEF3C7', '#1E3A8A'],
  },
];

// Import data into DB
const importData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Product.deleteMany();

    console.log('🗑️  Data cleared...');

    // Create users with hashed passwords
    const createdUsers = [];
    for (const userData of users) {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = await User.create({
        ...userData,
        password: hashedPassword,
      });
      createdUsers.push(user);
      console.log(`👤 Created user: ${user.email}`);
    }

    // Create products
    const createdProducts = await Product.insertMany(products);
    console.log(`📦 Created ${createdProducts.length} products`);

    console.log('');
    console.log('✅ Data Imported Successfully!');
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('  SAMPLE LOGIN CREDENTIALS:');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('  👤 Admin User:');
    console.log('     Email:    ashwin@anicart.com');
    console.log('     Password: Anime@123');
    console.log('');
    console.log('  👤 Demo User:');
    console.log('     Email:    demo@anicart.com');
    console.log('     Password: Demo@1234');
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

// Delete data from DB
const deleteData = async () => {
  try {
    await User.deleteMany();
    await Product.deleteMany();

    console.log('🗑️  Data destroyed successfully!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

// Run seeder based on command
if (process.argv[2] === '-d') {
  deleteData();
} else {
  importData();
}
