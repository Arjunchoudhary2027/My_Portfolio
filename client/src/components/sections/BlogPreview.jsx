import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import SectionHeading from '../ui/SectionHeading';
import PostCard from '../ui/PostCard';

export default function BlogPreview() {
  const { data } = usePortfolio();
  if (data.settings?.showBlog === false || !data.latestPosts.length) return null;
  return (
    <section id="blog" className="section" aria-labelledby="blog-title">
      <div className="container-x">
        <SectionHeading id="blog-title" title="Latest articles" subtitle="Notes on what I am building and learning."
          action={<Link to="/blog" className="btn-outline">All articles <ArrowRight className="h-4 w-4" /></Link>} />
        <div className="grid gap-6 md:grid-cols-3">{data.latestPosts.map((p) => <PostCard key={p._id} post={p} />)}</div>
      </div>
    </section>
  );
}
