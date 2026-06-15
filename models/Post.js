import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema(
  {
    title:         { type: String, required: true, trim: true, maxlength: 200 },
    slug:          { type: String, required: true, unique: true, lowercase: true },
    content:       { type: String, required: true },
    excerpt:       { type: String, maxlength: 300, default: '' },
    featuredImage: { type: String, default: '' },
    author:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category:      { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    tags:          [{ type: String, lowercase: true, trim: true }],
    status:        { type: String, enum: ['draft', 'published'], default: 'draft' },
    views:         { type: Number, default: 0 },
    likes:         [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    readTime:      { type: Number, default: 1 }, // minutes
  },
  { timestamps: true }
);

// Indexes for fast queries
PostSchema.index({ slug: 1 });
PostSchema.index({ author: 1 });
PostSchema.index({ category: 1 });
PostSchema.index({ status: 1, createdAt: -1 });
PostSchema.index({ tags: 1 });
PostSchema.index({ title: 'text', excerpt: 'text', tags: 'text' }); // full-text

export default mongoose.models.Post || mongoose.model('Post', PostSchema);
