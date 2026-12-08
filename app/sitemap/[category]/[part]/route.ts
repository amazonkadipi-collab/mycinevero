import { NextResponse } from 'next/server';
import { getCatalogSitemapRows, type CatalogCategory } from '@/lib/catalog-registry';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cinevero.vercel.app';
const VALID_CATEGORIES = new Set<CatalogCategory>(['movies', 'series', 'anime']);

function xml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&apos;');
}

export const runtime = 'nodejs';
export const revalidate = 3600;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ category: string; part: string }> },
) {
  const { category: rawCategory, part: rawPart } = await params;
  const category = rawCategory as CatalogCategory;
  const partValue = rawPart.endsWith('.xml') ? rawPart.slice(0, -4) : rawPart;
  const part = Number(partValue);

  if (!VALID_CATEGORIES.has(category) || !Number.isInteger(part) || part < 0 || part > 49999) {
    return new NextResponse('Not Found', { status: 404 });
  }

  let rows: Awaited<ReturnType<typeof getCatalogSitemapRows>>;
  try {
    rows = await getCatalogSitemapRows(category, part);
  } catch (error) {
    console.error('[sitemap:catalog] Could not load catalog sitemap shard', {
      category,
      part,
      error: error instanceof Error ? error.message : String(error),
    });
    return new NextResponse('Catalog sitemap temporarily unavailable. Please retry shortly.', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'Retry-After': '300',
      },
    });
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows.map(row => {
    const url = `${SITE_URL}/${row.media_type === 'tv' ? 'series' : 'movie'}/${xml(row.slug)}`;
    const lastmod = row.last_content_change_at || row.updated_at;
    return `  <url><loc>${xml(url)}</loc><lastmod>${xml(new Date(lastmod).toISOString())}</lastmod></url>`;
  }).join('\n')}
</urlset>`;

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
