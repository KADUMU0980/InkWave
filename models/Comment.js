import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema(
  {
    postId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    authorId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parentId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
    content:   { type: String, required: true, maxlength: 2000 },
    likes:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

CommentSchema.index({ postId: 1, createdAt: 1 });
CommentSchema.index({ authorId: 1 });
CommentSchema.index({ parentId: 1 });

export default mongoose.models.Comment || mongoose.model('Comment', CommentSchema);
