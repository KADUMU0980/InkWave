import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, trim: true },
    slug:        { type: String, required: true, unique: true, lowercase: true },
    color:       { type: String, default: '#6366f1' },
    icon:        { type: String, default: '📝' },
    description: { type: String, default: '', maxlength: 200 },
    postCount:   { type: Number, default: 0 },
  },
  { timestamps: true }
);

CategorySchema.index({ slug: 1 });

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
