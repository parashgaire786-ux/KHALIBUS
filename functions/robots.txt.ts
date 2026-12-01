export async function onRequestGet(): Promise<Response> {
  const body = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: https://khalibus.pages.dev/sitemap.xml\n`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
