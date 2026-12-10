import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { adminApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';
import FormField from './FormField';
import { toFormValues, toPayload } from './fieldUtils';
import { Skeleton } from '../ui/Skeleton';
import ErrorState from '../ui/ErrorState';

export default function SingletonForm({ resource, title, description, fields, children }) {
  const [state, setState] = useState({ loading: true, error: '', doc: null });
  const load = () => {
    setState({ loading: true, error: '', doc: null });
    adminApi.singleton(resource).then((r) => setState({ loading: false, error: '', doc: r.data })).catch((e) => setState({ loading: false, error: errorMessage(e), doc: null }));
  };
  useEffect(load, [resource]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      {description && <p className="mt-1 max-w-xl text-sm text-muted">{description}</p>}
      <div className="mt-6">
        {state.loading ? <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          : state.error ? <ErrorState message={state.error} onRetry={load} />
          : <Inner resource={resource} fields={fields} doc={state.doc} onSaved={(d) => setState((s) => ({ ...s, doc: d }))}>{children}</Inner>}
      </div>
    </div>
  );
}

function Inner({ resource, fields, doc, onSaved, children }) {
  const defaults = useMemo(() => toFormValues(fields, doc), [fields, doc]);
  const form = useForm({ defaultValues: defaults });
  const { handleSubmit, reset, formState: { isSubmitting, isDirty } } = form;

  const submit = async (values) => {
    try {
      const res = await adminApi.saveSingleton(resource, toPayload(fields, values));
      toast.success(res.message || 'Saved');
      onSaved(res.data);
      reset(toFormValues(fields, res.data));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="card p-6">
      <div className="grid gap-5 md:grid-cols-2">{fields.map((f) => <FormField key={f.name || f.label} field={f} form={form} idPrefix={resource} />)}</div>
      {children}
      <div className="mt-8 flex items-center justify-end gap-3 border-t border-line pt-5">
        {isDirty && <span className="text-xs text-muted">You have unsaved changes</span>}
        <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving</> : 'Save changes'}</button>
      </div>
    </form>
  );
}
