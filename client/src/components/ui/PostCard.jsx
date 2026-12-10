import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { formatDate } from '../../utils/format';

export default function PostCard({ post }) {
  return (
    <article className="card group flex flex-col overflow-hidden transition hover:border-violet/50">
      <Link to={`/blog/${post.slug}`} className="block aspect-[16/9] overflow-hidden bg-raised" aria-label={post.title}>
        {post.featuredImage?.url
          ? <img src={post.featuredImage.url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          : <div className="grid h-full place-items-center bg-gradient-brand/10 font-display text-3xl font-bold text-gradient">{post.category}</div>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-3 text-xs text-muted"><span>{post.category}</span><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{post.readingTime} min read</span></p>
        <h3 className="mt-2 text-lg font-bold"><Link to={`/blog/${post.slug}`} className="hover:text-violet">{post.title}</Link></h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>}
        <time className="mt-auto pt-4 text-xs text-muted" dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      </div>
    </article>
  );
}
