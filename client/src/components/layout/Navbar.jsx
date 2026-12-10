import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';
import { useActiveSection } from '../../hooks';
import { initials } from '../../utils/format';
import SearchPalette from './SearchPalette';

export default function Navbar() {
  const { data } = usePortfolio();
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const s = data?.settings;

  const links = [
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    ...(s?.showServices === false ? [] : [{ id: 'services', label: 'Services' }]),
    ...(s?.showBlog === false ? [] : [{ id: 'blog', label: 'Blog', to: '/blog' }]),
    { id: 'contact', label: 'Contact' },
  ];
  const active = useActiveSection(pathname === '/' ? links.map((l) => l.id) : []);
  const name = data?.profile?.fullName || 'Portfolio';

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const goTo = (e, link) => {
    setOpen(false);
    if (link.to) return; // normal router link
    e.preventDefault();
    if (pathname === '/') document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
    else { navigate('/'); setTimeout(() => document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' }), 120); }
  };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition ${scrolled || open ? 'border-b border-line/70 bg-bg/80 backdrop-blur-xl' : ''}`}>
        <nav className="container-x flex h-16 items-center justify-between" aria-label="Main">
          <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold" aria-label={`${name} home`}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-brand text-sm font-extrabold text-[#0c0d12]">{initials(name)}</span>
            <span className="hidden sm:inline">{name.split(' ')[0]}<span className="text-gradient">.</span></span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <li key={l.id}>
                <Link to={l.to || `/#${l.id}`} onClick={(e) => goTo(e, l)}
                  aria-current={active === l.id ? 'true' : undefined}
                  className={`relative rounded-lg px-3 py-2 text-sm transition ${active === l.id ? 'text-fg' : 'text-muted hover:text-fg'}`}>
                  {l.label}
                  {active === l.id && <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-gradient-brand" />}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <button className="btn-ghost btn-sm !min-h-[44px] !px-3" onClick={() => setSearchOpen(true)} aria-label="Search (Ctrl+K)"><Search className="h-[18px] w-[18px]" /></button>
            <button className="btn-ghost btn-sm !min-h-[44px] !px-3" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            <button className="btn-ghost btn-sm !min-h-[44px] !px-3 lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Toggle menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div id="mobile-menu" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden lg:hidden">
              <ul className="container-x space-y-1 pb-5">
                {links.map((l) => (
                  <li key={l.id}>
                    <Link to={l.to || `/#${l.id}`} onClick={(e) => goTo(e, l)} className="block rounded-xl px-4 py-3 text-base text-muted transition hover:bg-raised hover:text-fg">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
