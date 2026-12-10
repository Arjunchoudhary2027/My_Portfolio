import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';
import { formatDate } from '../../utils/format';
import Modal from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';

export default function Messages() {
  const [state, setState] = useState({ loading: true, error: '', items: [], unread: 0 });
  const [open, setOpen] = useState(null);

  const load = useCallback(() => {
    adminApi.contacts().then((r) => setState({ loading: false, error: '', items: r.data, unread: r.meta?.unread || 0 })).catch((e) => setState({ loading: false, error: errorMessage(e), items: [], unread: 0 }));
  }, []);
  useEffect(load, [load]);

  const view = async (m) => {
    setOpen(m);
    if (!m.read) { try { await adminApi.markContact(m._id, true); load(); } catch { /* non-critical */ } }
  };
  const toggle = async (m) => { try { await adminApi.markContact(m._id, !m.read); load(); } catch (e) { toast.error(errorMessage(e)); } };
  const remove = async (m) => {
    if (!window.confirm('Delete this message? This cannot be undone.')) return;
    try { await adminApi.deleteContact(m._id); toast.success('Message deleted'); setOpen(null); load(); } catch (e) { toast.error(errorMessage(e)); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Messages</h1>
      <p className="mt-1 text-sm text-muted">{state.unread} unread. Messages are also emailed to you when SMTP is configured.</p>
      <div className="mt-6">
        {state.loading ? <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
          : state.error ? <ErrorState message={state.error} onRetry={load} />
          : state.items.length === 0 ? <EmptyState title="No messages yet">Messages from your contact form will appear here.</EmptyState>
          : (
            <ul className="space-y-3">
              {state.items.map((m) => (
                <li key={m._id} className={`card flex items-start gap-3 p-4 ${m.read ? '' : 'border-cyan/40'}`}>
                  <button className="min-w-0 flex-1 text-left" onClick={() => view(m)}>
                    <p className="flex items-center gap-2 font-medium">{!m.read && <span className="h-2 w-2 rounded-full bg-cyan" aria-label="Unread" />}{m.name}<span className="truncate text-sm font-normal text-muted">{m.email}</span></p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{m.message}</p>
                    <p className="mt-2 text-xs text-muted">{formatDate(m.createdAt)}{!m.emailSent && ' · email notification not sent'}</p>
                  </button>
                  <button className="btn-ghost btn-sm" onClick={() => toggle(m)} aria-label={m.read ? 'Mark as unread' : 'Mark as read'}>{m.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}</button>
                  <button className="btn-ghost btn-sm hover:!text-red-400" onClick={() => remove(m)} aria-label="Delete message"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
      </div>
      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={open ? `Message from ${open.name}` : ''}>
        {open && (<>
          <p className="text-sm text-muted">{open.email} · {formatDate(open.createdAt)}</p>
          <p className="mt-4 whitespace-pre-wrap rounded-xl bg-raised p-4 text-sm leading-relaxed">{open.message}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button className="btn-danger" onClick={() => remove(open)}><Trash2 className="h-4 w-4" /> Delete</button>
            <a className="btn-primary" href={`mailto:${open.email}?subject=${encodeURIComponent('Re: your message')}`}><Reply className="h-4 w-4" /> Reply by email</a>
          </div>
        </>)}
      </Modal>
    </div>
  );
}
