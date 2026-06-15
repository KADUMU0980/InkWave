export default function robots() {
  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  return {
    rules: [
      {
        userAgent: '*',
        allow:  '/',
        disallow: ['/admin', '/api/', '/write'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
