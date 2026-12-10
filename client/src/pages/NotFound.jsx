import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import Seo from '../components/ui/Seo';

export default function NotFound() {
  return (
    <div className="grid min-h-[80vh] place-items-center px-6 pt-20 text-center">
      <Seo title="Page not found" noindex />
      <div>
        <p className="font-display text-8xl font-extrabold text-gradient">404</p>
        <h1 className="mt-4 text-2xl font-bold">This page does not exist</h1>
        <p className="mt-2 text-muted">The link may be broken or the page may have moved.</p>
        <Link to="/" className="btn-primary mt-8"><Home className="h-4 w-4" /> Back to home</Link>
      </div>
    </div>
  );
}
