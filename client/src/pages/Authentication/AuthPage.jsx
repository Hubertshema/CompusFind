import { zodResolver } from '@hookform/resolvers/zod';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../context/AuthContext';
import { campusService } from '../../services/campusService';
import { getApiErrorMessage } from '../../utils/formatters';

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@campusfind.edu', password: 'Admin@123456' },
  { role: 'Student 1', email: 'alice.uwimana@campusfind.edu', password: 'Student@123' },
  { role: 'Student 2', email: 'brian.mugisha@campusfind.edu', password: 'Student@123' },
  { role: 'Student 3', email: 'claire.niyonsenga@campusfind.edu', password: 'Student@123' },
];

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  studentIdNumber: z.string().trim().optional(),
  campusId: z.string().optional(),
});

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, register: registerUser, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const { data: campuses = [] } = useQuery({
    queryKey: ['campuses'],
    queryFn: campusService.list,
    enabled: mode === 'register',
  });

  const loginForm = useForm({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm({ resolver: zodResolver(registerSchema) });

  const handleLogin = async (values) => {
    setIsSubmitting(true);
    try {
      await login(values);
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (values) => {
    setIsSubmitting(true);
    try {
      const payload = { ...values };
      if (!payload.campusId && campuses[0]?.id) {
        payload.campusId = campuses[0].id;
      }
      await registerUser(payload);
      toast.success('Account created successfully!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    setIsSubmitting(true);
    try {
      await googleLogin({ credential: credentialResponse.credential });
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-5 mt-2 sm:mt-4 w-full">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-full bg-[#1877F2] text-white font-extrabold text-2xl flex items-center justify-center mx-auto">
            C
          </div>
          <h1 className="text-xl font-bold text-[#1C1E21]">
            {mode === 'login' ? 'Sign in to CampusFind' : 'Create a Student Account'}
          </h1>
          <p className="text-sm text-[#65676B]">
            Reconnect with lost belongings across your campus
          </p>
        </div>

        <div className="grid grid-cols-2 bg-[#F0F2F5] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'login' ? 'bg-white text-[#1877F2] shadow-xs' : 'text-[#65676B]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'register' ? 'bg-white text-[#1877F2] shadow-xs' : 'text-[#65676B]'
            }`}
          >
            Register
          </button>
        </div>

        <div className="space-y-3">
          {mode === 'login' ? (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold mb-1">Email</label>
                <input
                  type="email"
                  {...loginForm.register('email')}
                  placeholder="student@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
                />
                {loginForm.formState.errors.email && (
                  <p className="text-xs text-rose-600 mt-1">
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Password</label>
                <input
                  type="password"
                  {...loginForm.register('password')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
                />
                {loginForm.formState.errors.password && (
                  <p className="text-xs text-rose-600 mt-1">
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-sm disabled:opacity-60"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>

              <div className="pt-3 border-t border-gray-100 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wide text-[#65676B]">
                  Demo Accounts
                </p>
                <div className="space-y-1.5">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <div
                      key={acc.email}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#F0F2F5] text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1C1E21]">{acc.role}</p>
                        <p className="text-[#65676B] break-all">
                          {acc.email} · {acc.password}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          loginForm.setValue('email', acc.email, { shouldValidate: true });
                          loginForm.setValue('password', acc.password, { shouldValidate: true });
                        }}
                        className="w-full sm:w-auto px-3 py-1.5 min-h-[34px] rounded-md bg-white border border-gray-200 hover:border-[#1877F2] text-[#1877F2] font-semibold shrink-0 transition"
                      >
                        Use
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password', { replace: true })}
                  className="text-sm text-[#1877F2] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  {...registerForm.register('fullName')}
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
                />
                {registerForm.formState.errors.fullName && (
                  <p className="text-xs text-rose-600 mt-1">
                    {registerForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">University Email</label>
                <input
                  type="email"
                  {...registerForm.register('email')}
                  placeholder="jane.doe@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
                />
                {registerForm.formState.errors.email && (
                  <p className="text-xs text-rose-600 mt-1">
                    {registerForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Student ID (Optional)</label>
                <input
                  type="text"
                  {...registerForm.register('studentIdNumber')}
                  placeholder="STU-2026-001"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
                />
              </div>

              {campuses.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold mb-1">Campus</label>
                  <select
                    {...registerForm.register('campusId')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                  >
                    {campuses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold mb-1">Password</label>
                <input
                  type="password"
                  {...registerForm.register('password')}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
                />
                {registerForm.formState.errors.password && (
                  <p className="text-xs text-rose-600 mt-1">
                    {registerForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-sm disabled:opacity-60"
              >
                {isSubmitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>

        <div className="pt-4 border-t border-gray-100">
          <GoogleLogin
            onSuccess={handleGoogleLogin}
            onError={() => toast.error('Google sign-in failed')}
            text="continue_with"
            shape="rectangular"
            size="large"
            className="w-full py-2.5 rounded-lg border border-gray-200 text-[#1C1E21] font-semibold flex items-center justify-center gap-2 hover:bg-[#F0F2F5] transition"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.21 1.48-1.59 2.67-3.17 2.67-1.95 0-3.57-1.64-3.57-3.66 0-2.16 1.78-3.96 3.97-3.96 1.19 0 2.27.5 2.94 1.41l-1.91 1.91c-.58.19-1.21.29-1.83.29-1.84 0-3.35-1.48-3.35-3.33 0-1.42.92-2.68 2.29-3.15l-2.05-2.47C10.66 4.59 12.31 3 14.23 3c2.86 0 4.99 2.12 4.99 4.99 0 2.38-1.68 4.33-3.92 4.85v2.83c3.14-.31 5.54-2.84 5.54-5.92z" />
            </svg>
            Continue with Google
          </GoogleLogin>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
}
