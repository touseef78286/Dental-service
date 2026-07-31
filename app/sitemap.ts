export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://anasdentalservices.com';

  // Static lastModified so builds are deterministic (sitemap.ts runs at build time).
  const lastModified = '2026-07-31';

  const routes = ['', '/about', '/services', '/gallery', '/doctors', '/contact', '/book'].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified,
      changeFrequency: route === '' || route === '/services' ? 'weekly' : 'monthly',
      priority: route === '' ? 1 : route === '/book' ? 0.9 : 0.8,
    }),
  );

  return routes;
}
