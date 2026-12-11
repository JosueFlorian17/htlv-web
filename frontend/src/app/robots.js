export const dynamic = 'force-static';

export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://htlvnetwork.org';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/login', '/register', '/api/', '/qr'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
