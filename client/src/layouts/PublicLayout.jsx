import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ScrollProgress from '../components/layout/ScrollProgress';
import BackToTop from '../components/layout/BackToTop';
import { usePortfolio } from '../context/PortfolioContext';
import { publicApi } from '../services/endpoints';
import { loadGoogleAnalytics } from '../utils/analytics';

export default function PublicLayout() {
  const { pathname, hash } = useLocation();
  const { data } = usePortfolio();

  // Scroll to a #section after navigation, otherwise to the top
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 100);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash, data ? 1 : 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // First-party, cookie-free page view tracking (skipped when Do Not Track is on)
  useEffect(() => {
    if (navigator.doNotTrack === '1') return;
    publicApi.track({ path: pathname, referrer: document.referrer });
  }, [pathname]);

  useEffect(() => { loadGoogleAnalytics(data?.settings?.googleAnalyticsId); }, [data?.settings?.googleAnalyticsId]);

  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded-lg bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <ScrollProgress />
      <Navbar />
      <main id="main"><Outlet /></main>
      <Footer />
      <BackToTop />
    </>
  );
}
