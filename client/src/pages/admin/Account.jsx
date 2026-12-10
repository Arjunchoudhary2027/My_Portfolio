import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { authApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';

export default function Account() {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm();
  const submit = async ({ currentPassword, newPassword }) => {
    try { await authApi.password({ currentPassword, newPassword }); toast.success('Password updated'); reset(); }
    catch (e) { toast.error(errorMessage(e)); }
  };
  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold">Account</h1>
      <p className="mt-1 text-sm text-muted">Change your admin password.</p>
      <form onSubmit={handleSubmit(submit)} noValidate className="card mt-6 space-y-4 p-6">
        <div><label htmlFor="cp" className="label">Current password</label><input id="cp" type="password" autoComplete="current-password" className="input" {...register('currentPassword', { required: 'Enter your current password' })} />{errors.currentPassword && <p className="error-text" role="alert">{errors.currentPassword.message}</p>}</div>
        <div><label htmlFor="np" className="label">New password</label><input id="np" type="password" autoComplete="new-password" className="input" {...register('newPassword', { required: 'Enter a new password', minLength: { value: 10, message: 'Use at least 10 characters' }, pattern: { value: /^(?=.*[A-Za-z])(?=.*\d).+$/, message: 'Include at least one letter and one number' } })} />{errors.newPassword && <p className="error-text" role="alert">{errors.newPassword.message}</p>}</div>
        <div><label htmlFor="cf" className="label">Confirm new password</label><input id="cf" type="password" autoComplete="new-password" className="input" {...register('confirm', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })} />{errors.confirm && <p className="error-text" role="alert">{errors.confirm.message}</p>}</div>
        <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving</> : 'Update password'}</button>
      </form>
    </div>
  );
}
