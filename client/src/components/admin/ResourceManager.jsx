import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';
import { useDebounce } from '../../hooks';
import Modal from '../ui/Modal';
import FormField from './FormField';
import { toFormValues, toPayload } from './fieldUtils';
import { Skeleton } from '../ui/Skeleton';
import ErrorState from '../ui/ErrorState';
import EmptyState from '../ui/EmptyState';

export default function ResourceManager({ resource, title, singular, description, fields, columns }) {
  const [items, setItems] = useState([]);
  const [state, setState] = useState({ loading: true, error: '' });
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const [editing, setEditing] = useState(null); // null | 'new' | document

  const load = useCallback(async () => {
    setState({ loading: true, error: '' });
    try {
      const res = await adminApi.list(resource, { limit: 200, ...(dq && { q: dq }) });
      setItems(res.data);
      setState({ loading: false, error: '' });
    } catch (err) {
      setState({ loading: false, error: errorMessage(err) });
    }
  }, [resource, dq]);

  useEffect(() => { load(); }, [load]);

  const remove = async (doc) => {
    if (!window.confirm(`Delete this ${singular.toLowerCase()}? This cannot be undone.`)) return;
    try { await adminApi.remove(resource, doc._id); toast.success(`${singular} deleted`); load(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl font-bold">{title}</h1>{description && <p className="mt-1 max-w-xl text-sm text-muted">{description}</p>}</div>
        <button className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add {singular.toLowerCase()}</button>
      </div>

      <label className="relative mt-6 block max-w-sm">
        <span className="sr-only">Search {title}</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input className="input pl-10" placeholder={`Search ${title.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} />
      </label>

      <div className="mt-6">
        {state.loading ? <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          : state.error ? <ErrorState message={state.error} onRetry={load} />
          : items.length === 0 ? <EmptyState title={dq ? 'No matches' : `No ${title.toLowerCase()} yet`} action={!dq && <button className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add {singular.toLowerCase()}</button>}>{dq ? 'Try a different search.' : `Add your first ${singular.toLowerCase()} and it will show up on the site.`}</EmptyState>
          : (
            <div className="card overflow-x-auto scrollbar-thin">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-xs text-muted"><tr>{columns.map((c) => <th key={c.label} scope="col" className="px-4 py-3 font-medium">{c.label}</th>)}<th scope="col" className="px-4 py-3 text-right font-medium">Actions</th></tr></thead>
                <tbody>
                  {items.map((d) => (
                    <tr key={d._id} className="border-b border-line/60 last:border-0 hover:bg-raised/50">
                      {columns.map((c) => <td key={c.label} className="max-w-[18rem] truncate px-4 py-3">{c.render ? c.render(d) : d[c.key]}</td>)}
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button className="btn-ghost btn-sm" onClick={() => setEditing(d)} aria-label={`Edit ${d[columns[0].key] || singular}`}><Pencil className="h-4 w-4" /></button>
                        <button className="btn-ghost btn-sm hover:!text-red-400" onClick={() => remove(d)} aria-label={`Delete ${d[columns[0].key] || singular}`}><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? `Add ${singular.toLowerCase()}` : `Edit ${singular.toLowerCase()}`} wide>
        {editing && <EditForm key={editing === 'new' ? 'new' : editing._id} resource={resource} singular={singular} fields={fields} doc={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      </Modal>
    </div>
  );
}

function EditForm({ resource, singular, fields, doc, onClose, onSaved }) {
  const defaults = useMemo(() => toFormValues(fields, doc || {}), [fields, doc]);
  const form = useForm({ defaultValues: defaults });
  const { handleSubmit, formState: { isSubmitting } } = form;

  const submit = async (values) => {
    try {
      const body = toPayload(fields, values);
      if (doc) await adminApi.update(resource, doc._id, body); else await adminApi.create(resource, body);
      toast.success(`${singular} ${doc ? 'updated' : 'created'}`);
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <div className="grid gap-5 md:grid-cols-2">{fields.map((f) => <FormField key={f.name || f.label} field={f} form={form} idPrefix={resource} />)}</div>
      <div className="mt-8 flex justify-end gap-3 border-t border-line pt-5">
        <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving</> : 'Save changes'}</button>
      </div>
    </form>
  );
}
