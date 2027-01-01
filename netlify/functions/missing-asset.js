// Missing /assets/* files must not inherit the immutable hashed-asset cache
// or the HTML 404 document. Netlify header rules match the request path, so a
// static 404 under /assets/* would still be stored as public, max-age=31536000.
export default async () =>
  new Response('Not Found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
