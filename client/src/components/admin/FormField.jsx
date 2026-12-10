import { Controller } from 'react-hook-form';
import AssetUpload from './AssetUpload';
import { ICON_NAMES } from '../../utils/icons';

const HINTS = {
  tags: 'Separate with commas.',
  lines: 'One item per line.',
};

export default function FormField({ field: f, form, idPrefix = 'f' }) {
  const { register, control, formState: { errors } } = form;
  const id = `${idPrefix}-${f.name}`;
  const err = errors[f.name]?.message;
  const rules = {
    ...(f.required && { required: `${f.label} is required` }),
    ...(f.max && { maxLength: { value: f.max, message: `${f.label} must be under ${f.max} characters` } }),
    ...(f.type === 'number' && { min: { value: f.min ?? 0, message: `Minimum is ${f.min ?? 0}` }, ...(f.maxValue !== undefined && { max: { value: f.maxValue, message: `Maximum is ${f.maxValue}` } }) }),
    ...(f.type === 'url' && { pattern: { value: /^$|^https?:\/\/\S+\.\S+/i, message: 'Enter a full URL starting with http:// or https://' } }),
    ...(f.type === 'email' && { pattern: { value: /^$|^\S+@\S+\.\S+$/, message: 'Enter a valid email address' } }),
  };
  const hint = f.hint || HINTS[f.type] || (f.type === 'records' ? `One per line: ${f.keys.join(' | ')}` : null);
  const span = f.full || ['textarea', 'markdown', 'lines', 'records', 'image', 'images', 'file', 'tags'].includes(f.type) ? 'md:col-span-2' : '';

  if (f.type === 'heading') return <h3 className="mt-4 border-b border-line pb-2 font-display text-lg font-bold md:col-span-2">{f.label}</h3>;

  if (f.type === 'checkbox') {
    return (
      <div className={span}>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-violet" {...register(f.name)} /> <span className="font-medium">{f.label}</span>
        </label>
        {hint && <p className="hint -mt-1">{hint}</p>}
      </div>
    );
  }

  return (
    <div className={span}>
      <label htmlFor={id} className="label">{f.label}{f.required && <span className="text-red-400"> *</span>}</label>
      {f.type === 'select' ? (
        <select id={id} className="input" {...register(f.name, rules)}>{(f.name === 'icon' ? ICON_NAMES : f.options).map((o) => <option key={o} value={o}>{o}</option>)}</select>
      ) : f.type === 'textarea' || f.type === 'markdown' || f.type === 'lines' || f.type === 'records' ? (
        <textarea id={id} rows={f.rows || (f.type === 'markdown' ? 8 : 3)} className={`input resize-y ${f.type === 'markdown' || f.type === 'records' ? 'font-mono text-[13px]' : ''}`} aria-invalid={!!err} {...register(f.name, rules)} />
      ) : f.type === 'image' || f.type === 'file' ? (
        <Controller name={f.name} control={control} render={({ field }) => <AssetUpload id={id} value={field.value} onChange={field.onChange} kind={f.type === 'file' ? 'resume' : 'image'} />} />
      ) : f.type === 'images' ? (
        <Controller name={f.name} control={control} render={({ field }) => <AssetUpload id={id} multiple value={field.value} onChange={field.onChange} />} />
      ) : (
        <input id={id} className="input" aria-invalid={!!err}
          type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : 'text'}
          {...(f.type === 'number' && { step: f.step || 1, min: f.min ?? 0, max: f.maxValue })}
          {...register(f.name, rules)} />
      )}
      {hint && !err && <p className="hint">{hint}</p>}
      {err && <p className="error-text" role="alert">{err}</p>}
    </div>
  );
}
