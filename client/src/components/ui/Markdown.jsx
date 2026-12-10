import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// react-markdown does not render raw HTML, so author content cannot inject scripts.
const safeUrl = (u) => (/^(https?:|mailto:|\/|#)/i.test(u) ? u : '');

export default function Markdown({ children, className = '' }) {
  if (!children) return null;
  return (
    <div className={`prose max-w-none ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={safeUrl} components={{
        a: ({ node, ...p }) => <a {...p} target="_blank" rel="noopener noreferrer" />,
        img: ({ node, ...p }) => <img {...p} loading="lazy" alt={p.alt || ''} className="rounded-xl" />,
      }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
