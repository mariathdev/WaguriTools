import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

// Single-route product, but still gets its own SeoHead (rather than static
// tags in index.html) so title/description/canonical/OG/Twitter all reflect
// the hostname-resolved language (see src/i18n/index.ts) instead of
// index.html's build-time English fallback. Mirrors the institutional
// site's SeoHead.tsx pattern, minus the multi-route path handling since
// there's only one page here.
export function SeoHead() {
  const { t } = useTranslation();
  const url = new URL('/', window.location.origin).href;
  const title = t('meta.title');
  const description = t('meta.description');

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="Waguri" />

      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
}
