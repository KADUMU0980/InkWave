import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import { uploadToCloudinary } from '@/lib/cloudinary';
import User from '@/models/User';
import Post from '@/models/Post';

// GET /api/users/[id]/profile
export async function GET(req, { params }) {
  try {
    await connectDB();
    const user = await User.findById(params.id)
      .select('-passwordHash -bookmarks')
      .lean();

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const posts = await Post.find({ author: params.id, status: 'published' })
      .sort({ createdAt: -1 })
      .limit(12)
      .populate('category', 'name slug color')
      .lean();

    return NextResponse.json({ user, posts });
  } catch (err) {
    console.error('[profile GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// PUT /api/users/[id]/profile
export async function PUT(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (session.user.id !== params.id && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectDB();

    const contentType = req.headers.get('content-type') || '';
    let updates = {};

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('avatar');
      if (file && typeof file !== 'string') {
        const bytes  = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const result = await uploadToCloudinary(buffer, { folder: 'blog/avatars' });
        updates.avatar = result.secure_url;
        updates.image  = result.secure_url; // NextAuth compat
      }
      if (formData.get('name')) updates.name = formData.get('name');
      if (formData.get('bio'))  updates.bio  = formData.get('bio');
    } else {
      const body = await req.json();
      if (body.name) updates.name = body.name;
      if (body.bio  !== undefined) updates.bio = body.bio;
    }

    const user = await User.findByIdAndUpdate(params.id, updates, { new: true })
      .select('-passwordHash');

    return NextResponse.json({ user });
  } catch (err) {
    console.error('[profile PUT]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
