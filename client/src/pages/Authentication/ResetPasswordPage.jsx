import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { useState } from 'react';
import toast from 'react-hot-toast';
import PasswordInput from '../../components/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/formatters';

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password must be at most 72 characters'),
  confirmPassword: z.string().min(1, 'Password confirmation is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function ResetPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reset, setReset] = useState(false);
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const form = useForm({ resolver: zodResolver(schema) });

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    try {
      await resetPassword({ token, password: values.password, confirmPassword: values.confirmPassword });
      setReset(true);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 text-center mt-10 sm:mt-20 w-full">
        <h1 className="text-xl font-bold text-[#1C1E21] mb-2">Invalid Request</h1>
        <p className="text-sm text-[#65676B] mb-6">No reset token was provided.</p>
        <button
          onClick={() => navigate('/auth', { replace: true })}
          className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-semibold text-sm"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  if (reset) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 text-center mt-10 sm:mt-20 w-full">
        <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-extrabold text-2xl flex items-center justify-center mx-auto mb-4">
          ✓
        </div>
        <h1 className="text-xl font-bold text-[#1C1E21] mb-2">Password Reset</h1>
        <p className="text-sm text-[#65676B] mb-6">
          Your password has been reset successfully. You can now sign in with your new password.
        </p>
        <button
          onClick={() => navigate('/auth', { replace: true })}
          className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-semibold text-sm"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-5 mt-10 sm:mt-20 w-full">
      <div className="text-center space-y-1">
        <div className="w-12 h-12 rounded-full bg-[#1877F2] text-white font-extrabold text-2xl flex items-center justify-center mx-auto">
          C
        </div>
        <h1 className="text-xl font-bold text-[#1C1E21]">Reset Password</h1>
        <p className="text-sm text-[#65676B]">Enter your new password below</p>
      </div>

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3.5">
        <div>
          <label className="block text-sm font-semibold mb-1">New Password</label>
          <PasswordInput
            {...form.register('password')}
            placeholder="Minimum 8 characters"
            className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {form.formState.errors.password && (
            <p className="text-xs text-rose-600 mt-1">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Confirm New Password</label>
          <PasswordInput
            {...form.register('confirmPassword')}
            placeholder="Confirm your password"
            className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {form.formState.errors.confirmPassword && (
            <p className="text-xs text-rose-600 mt-1">
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-sm disabled:opacity-60"
        >
          {isSubmitting ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </div>
  );
}
