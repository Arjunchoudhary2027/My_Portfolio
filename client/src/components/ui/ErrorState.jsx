import { AlertTriangle } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="card mx-auto max-w-md px-6 py-10 text-center">
      <AlertTriangle className="mx-auto h-8 w-8 text-amber-400" aria-hidden="true" />
      <p className="mt-3 font-display text-lg font-semibold">Could not load this content</p>
      <p className="mt-1 text-sm text-muted">{message}</p>
      {onRetry && <button className="btn-outline mt-5" onClick={onRetry}>Try again</button>}
    </div>
  );
}
