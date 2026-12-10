import { Helmet } from 'react-helmet-async';
import { usePortfolio } from '../../context/PortfolioContext';
import { FALLBACK_PORTRAIT } from '../../utils/format';

export default function Seo({ title, description, image, path = '', type = 'website', noindex = false }) {
  const { data } = usePortfolio();
  const s = data?.settings;
  const base = (s?.canonicalUrl || window.location.origin).replace(/\/$/, '');
  const fullTitle = title ? `${title} | ${data?.profile?.fullName || 'Portfolio'}` : s?.siteTitle || 'Portfolio';
  const desc = description || s?.siteDescription || '';
  const img = image || s?.ogImage?.url || data?.profile?.profileImage?.url || `${base}${FALLBACK_PORTRAIT}`;
  const favicon = s?.favicon?.url || data?.profile?.profileImage?.url;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      {s?.keywords && <meta name="keywords" content={s.keywords} />}
      <link rel="canonical" href={`${base}${path}`} />
      {favicon && <link rel="icon" href={favicon} />}
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={`${base}${path}`} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img} />
    </Helmet>
  );
}
