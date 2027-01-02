function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeImageUrl(url) {
  const trimmed = String(url || '').trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export default async function handler(req, res) {
  const fallbackTitle = 'A Birthday Surprise For Pakhi | Laboni Ahmed';
  const fallbackDescription =
    'A beautiful, emotional, interactive birthday surprise experience.';

  let title = fallbackTitle;
  let description = fallbackDescription;
  let imageUrl = '';

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
  const supabaseAnonKey =
    process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const rpcUrl = `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/rpc/get_public_site_bundle`;
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: '{}',
      });

      if (response.ok) {
        const data = await response.json();
        const settings = data?.snapshot?.settings || {};

        const resolvedTitle = String(
          settings.seoTitle ||
            settings.seo_title ||
            settings.websiteTitle ||
            settings.website_title ||
            data?.websiteTitle ||
            ''
        ).trim();

        const resolvedDesc = String(
          settings.seoDescription ||
            settings.seo_description ||
            settings.websiteDescription ||
            settings.website_description ||
            ''
        ).trim();

        const resolvedImg = safeImageUrl(
          settings.ogImageUrl ||
            settings.og_image_url ||
            settings.socialImageUrl ||
            settings.social_image_url ||
            ''
        );

        if (resolvedTitle) title = resolvedTitle;
        if (resolvedDesc) description = resolvedDesc;
        if (resolvedImg) imageUrl = resolvedImg;
      }
    } catch {
      // Fallback to default meta tags if Supabase is temporarily unreachable
    }
  }

  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const canonicalUrl = host ? `${proto}://${host}${req.url || '/'}` : '';

  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeImg = escapeHtml(imageUrl);
  const safeUrl = escapeHtml(canonicalUrl);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:type" content="website" />${
      safeUrl ? `\n    <meta property="og:url" content="${safeUrl}" />` : ''
    }${
      safeImg ? `\n    <meta property="og:image" content="${safeImg}" />` : ''
    }
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />${
      safeImg ? `\n    <meta name="twitter:image" content="${safeImg}" />` : ''
    }
  </head>
  <body>
    <p>${safeTitle}</p>
  </body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.status(200).send(html);
}
