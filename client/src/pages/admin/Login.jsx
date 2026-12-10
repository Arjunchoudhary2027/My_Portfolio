import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/api';
import Seo from '../../components/ui/Seo';

export default function Login() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  if (admin) return <Navigate to="/admin" replace />;

  const submit = async (values) => {
    setServerError('');
    try { await login(values); navigate(location.state?.from || '/admin', { replace: true }); }
    catch (err) { setServerError(errorMessage(err, 'Could not sign in')); }
  };

  return (
    <div className="grid min-h-screen place-items-center px-5">
      <Seo title="Admin sign in" noindex />
      <form onSubmit={handleSubmit(submit)} noValidate className="card w-full max-w-sm p-7" aria-label="Admin sign in">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-brand text-[#0c0d12]"><Lock className="h-5 w-5" /></span>
        <h1 className="mt-5 text-2xl font-bold">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">Manage everything on your portfolio.</p>
        {serverError && <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">{serverError}</p>}
        <div className="mt-6">
          <label htmlFor="email" className="label">Email address</label>
          <input id="email" type="email" autoComplete="username" className="input" {...register('email', { required: 'Enter your email address', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' } })} />
          {errors.email && <p className="error-text" role="alert">{errors.email.message}</p>}
        </div>
        <div className="mt-4">
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" autoComplete="current-password" className="input" {...register('password', { required: 'Enter your password' })} />
          {errors.password && <p className="error-text" role="alert">{errors.password.message}</p>}
        </div>
        <button className="btn-primary mt-6 w-full" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in</> : 'Sign in'}</button>
      </form>
    </div>
  );
}
