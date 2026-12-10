import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  Award, BarChart3, BookOpen, Briefcase, FileText, FolderGit2, GraduationCap, Globe, KeyRound, LayoutDashboard, Link2,
  LogOut, Mail, Menu, MessageSquareQuote, Search, Settings, Sparkles, User, Users, Wrench, X, Sun, Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Seo from '../components/ui/Seo';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { group: 'Content' },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/skills', label: 'Skills', icon: Sparkles },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/blog', label: 'Blog', icon: BookOpen },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/social-links', label: 'Social links', icon: Link2 },
  { to: '/admin/resume', label: 'Resume', icon: FileText },
  { group: 'Audience' },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Users },
  { group: 'Site' },
  { to: '/admin/seo', label: 'SEO settings', icon: Search },
  { to: '/admin/settings', label: 'Website settings', icon: Globe },
  { to: '/admin/account', label: 'Account', icon: KeyRound },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const out = async () => { await logout(); navigate('/admin/login'); };

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col overflow-y-auto p-4 scrollbar-thin">
      <Link to="/admin" className="mb-4 flex items-center gap-2 px-2 font-display text-lg font-bold" onClick={() => setOpen(false)}><Settings className="h-5 w-5 text-violet" /> Admin</Link>
      {NAV.map((n, i) => n.group ? (
        <p key={n.group} className="mb-1 mt-5 px-3 text-xs font-medium text-muted">{n.group}</p>
      ) : (
        <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setOpen(false)}
          className={({ isActive }) => `flex min-h-[40px] items-center gap-3 rounded-xl px-3 text-sm transition ${isActive ? 'bg-raised font-medium text-fg' : 'text-muted hover:bg-raised/60 hover:text-fg'}`}>
          <n.icon className="h-4 w-4" aria-hidden="true" />{n.label}
        </NavLink>
      ))}
      <Link to="/" target="_blank" className="mt-6 flex min-h-[40px] items-center gap-3 rounded-xl px-3 text-sm text-muted hover:bg-raised/60 hover:text-fg"><Globe className="h-4 w-4" /> View site</Link>
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <Seo title="Admin" noindex />
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-surface/50 lg:block">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} /><aside className="absolute inset-y-0 left-0 w-64 border-r border-line bg-surface">{sidebar}</aside></div>}

      <div className="min-w-0">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-bg/85 px-4 backdrop-blur sm:px-8">
          <button className="btn-ghost btn-sm lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle navigation">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <p className="hidden text-sm text-muted lg:block">Signed in as <span className="text-fg">{admin?.name}</span> ({admin?.role})</p>
          <div className="flex items-center gap-1">
            <button className="btn-ghost btn-sm" onClick={toggle} aria-label="Toggle theme">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <button className="btn-outline btn-sm" onClick={out}><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </header>
        <main className="p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
