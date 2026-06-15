/**
 * Seed script — creates initial categories and an admin user
 * Run: node scripts/seed.js
 */

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

// ─── Inline schemas (avoid ESM issues) ─────────────────────────────────────
const UserSchema = new mongoose.Schema({
  name:         String,
  email:        { type: String, unique: true, lowercase: true },
  passwordHash: String,
  avatar:       String,
  bio:          String,
  role:         { type: String, default: 'user' },
  bookmarks:    [mongoose.Schema.Types.ObjectId],
  emailVerified: { type: Date, default: null },
  image:         String,
}, { timestamps: true });

const CategorySchema = new mongoose.Schema({
  name:        { type: String, required: true },
  slug:        { type: String, required: true, unique: true },
  color:       String,
  icon:        String,
  description: String,
  postCount:   { type: Number, default: 0 },
}, { timestamps: true });

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  const User     = mongoose.models.User     || mongoose.model('User',     UserSchema);
  const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);

  // ─── Admin user ──────────────────────────────────────────────────────────
  const adminEmail = 'admin@inkwave.dev';
  const existing   = await User.findOne({ email: adminEmail });
  if (!existing) {
    const passwordHash = await bcrypt.hash('Admin@123', 12);
    await User.create({
      name:   'InkWave Admin',
      email:  adminEmail,
      passwordHash,
      avatar: 'https://ui-avatars.com/api/?name=InkWave+Admin&background=6366f1&color=fff',
      role:   'admin',
      bio:    'Platform administrator',
    });
    console.log('✅ Admin user created: admin@inkwave.dev / Admin@123');
  } else {
    console.log('ℹ️  Admin user already exists');
  }

  // ─── Categories ──────────────────────────────────────────────────────────
  const categories = [
    { name: 'Technology',  slug: 'technology',  color: '#6366f1', icon: '💻', description: 'Tech news, tutorials, and trends' },
    { name: 'Design',      slug: 'design',      color: '#8b5cf6', icon: '🎨', description: 'UI/UX, branding, and visual arts' },
    { name: 'Science',     slug: 'science',     color: '#06b6d4', icon: '🔬', description: 'Research, discoveries, and analysis' },
    { name: 'Business',    slug: 'business',    color: '#f59e0b', icon: '💼', description: 'Entrepreneurship, finance, and strategy' },
    { name: 'Health',      slug: 'health',      color: '#10b981', icon: '🏥', description: 'Wellness, fitness, and mental health' },
    { name: 'Travel',      slug: 'travel',      color: '#f97316', icon: '✈️', description: 'Adventures, destinations, and culture' },
    { name: 'Food',        slug: 'food',        color: '#ec4899', icon: '🍽️', description: 'Recipes, restaurants, and culinary arts' },
    { name: 'Sports',      slug: 'sports',      color: '#ef4444', icon: '⚽', description: 'Games, athletes, and sporting events' },
  ];

  for (const cat of categories) {
    await Category.updateOne({ slug: cat.slug }, cat, { upsert: true });
  }
  console.log(`✅ ${categories.length} categories seeded`);

  await mongoose.disconnect();
  console.log('🎉 Seed complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
