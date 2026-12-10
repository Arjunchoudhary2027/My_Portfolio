import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Download, Loader2, Send, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';
import { formatDate } from '../../utils/format';
import { Skeleton } from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';

export default function Subscribers() {
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = useCallback(() => {
    adminApi.subscribers().then((r) => setState({ loading: false, error: '', items: r.data })).catch((e) => setState({ loading: false, error: errorMessage(e), items: [] }));
  }, []);
  useEffect(load, [load]);

  const active = state.items.filter((s) => s.active).length;

  const exportCsv = async () => {
    try {
      const res = await adminApi.exportSubscribers();
      const url = URL.createObjectURL(res.data);
      const a = Object.assign(document.createElement('a'), { href: url, download: 'subscribers.csv' });
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast.error(errorMessage(e)); }
  };
  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.email}?`)) return;
    try { await adminApi.deleteSubscriber(s._id); toast.success('Subscriber removed'); load(); } catch (e) { toast.error(errorMessage(e)); }
  };
  const send = async (values) => {
    if (!window.confirm(`Send this newsletter to ${active} active subscriber${active === 1 ? '' : 's'}?`)) return;
    try { const r = await adminApi.newsletter(values); toast.success(r.message); reset(); } catch (e) { toast.error(errorMessage(e)); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Subscribers</h1><p className="mt-1 text-sm text-muted">{active} active of {state.items.length} total.</p></div>
        <button className="btn-outline" onClick={exportCsv} disabled={!active}><Download className="h-4 w-4" /> Export CSV</button>
      </div>

      <form onSubmit={handleSubmit(send)} noValidate className="card mt-6 space-y-4 p-5">
        <h2 className="font-display text-lg font-bold">Send a newsletter</h2>
        <div><label htmlFor="n-subject" className="label">Subject</label><input id="n-subject" className="input" {...register('subject', { required: 'Enter a subject', minLength: { value: 3, message: 'Subject must be at least 3 characters' } })} />{errors.subject && <p className="error-text" role="alert">{errors.subject.message}</p>}</div>
        <div><label htmlFor="n-body" className="label">Message</label><textarea id="n-body" rows={6} className="input resize-y" {...register('body', { required: 'Write a message', minLength: { value: 10, message: 'Message must be at least 10 characters' } })} />{errors.body && <p className="error-text" role="alert">{errors.body.message}</p>}<p className="hint">Plain text. Every email includes an unsubscribe link.</p></div>
        <button className="btn-primary" disabled={isSubmitting || !active}>{isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : <><Send className="h-4 w-4" /> Send to {active}</>}</button>
      </form>

      <div className="mt-6">
        {state.loading ? <Skeleton className="h-40" /> : state.error ? <ErrorState message={state.error} onRetry={load} />
          : state.items.length === 0 ? <EmptyState title="No subscribers yet">Visitors can subscribe from the footer of your site.</EmptyState>
          : (
            <div className="card overflow-x-auto scrollbar-thin"><table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted"><tr><th scope="col" className="px-4 py-3 font-medium">Email</th><th scope="col" className="px-4 py-3 font-medium">Status</th><th scope="col" className="px-4 py-3 font-medium">Joined</th><th scope="col" className="px-4 py-3 text-right font-medium">Actions</th></tr></thead>
              <tbody>{state.items.map((s) => (
                <tr key={s._id} className="border-b border-line/60 last:border-0"><td className="px-4 py-3">{s.email}</td><td className="px-4 py-3">{s.active ? 'Active' : 'Unsubscribed'}</td><td className="px-4 py-3 text-muted">{formatDate(s.createdAt)}</td>
                  <td className="px-4 py-3 text-right"><button className="btn-ghost btn-sm hover:!text-red-400" onClick={() => remove(s)} aria-label={`Remove ${s.email}`}><Trash2 className="h-4 w-4" /></button></td></tr>))}</tbody>
            </table></div>
          )}
      </div>
    </div>
  );
}
