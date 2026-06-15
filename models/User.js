import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true, maxlength: 60 },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    avatar:       { type: String, default: '' },
    bio:          { type: String, maxlength: 300, default: '' },
    role:         { type: String, enum: ['user', 'admin'], default: 'user' },
    bookmarks:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
    // NextAuth adapter fields
    emailVerified: { type: Date, default: null },
    image:         { type: String, default: '' },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 });

// Prevent re-compilation in dev hot-reload
export default mongoose.models.User || mongoose.model('User', UserSchema);
