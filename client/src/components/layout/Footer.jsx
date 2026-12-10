import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2, Send } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import SocialIcons, { buildSocials } from '../ui/SocialIcons';
import { publicApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';

export default function Footer() {
  const { data } = usePortfolio();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const p = data?.profile;
  const s = data?.settings;
  const socials = buildSocials(p, data?.social);

  const subscribe = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error('Enter a valid email address');
    setBusy(true);
    try { await publicApi.subscribe(email); toast.success('You are subscribed'); setEmail(''); }
    catch (err) { toast.error(errorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <footer className="border-t border-line bg-surface/40">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1.2fr]">
        <div>
          <p className="font-display text-xl font-bold">{p?.fullName || 'Portfolio'}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">{p?.title}{p?.location ? `, based in ${p.location}` : ''}.</p>
          <SocialIcons items={socials} className="mt-5" />
        </div>
        <nav aria-label="Footer">
          <p className="mb-3 text-sm font-semibold">Explore</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-fg" to="/#about">About</Link></li>
            <li><Link className="hover:text-fg" to="/projects">Projects</Link></li>
            {s?.showBlog !== false && <li><Link className="hover:text-fg" to="/blog">Blog</Link></li>}
            <li><Link className="hover:text-fg" to="/#contact">Contact</Link></li>
          </ul>
        </nav>
        <form onSubmit={subscribe} noValidate>
          <label htmlFor="newsletter" className="mb-3 block text-sm font-semibold">Get new articles by email</label>
          <div className="flex gap-2">
            <input id="newsletter" type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <button className="btn-primary shrink-0 !px-4" disabled={busy} aria-label="Subscribe">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</button>
          </div>
          <p className="hint">No spam. Unsubscribe from any email.</p>
        </form>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        {s?.footerText || `© ${new Date().getFullYear()} ${p?.fullName || ''}. All rights reserved.`}
      </div>
    </footer>
  );
}
