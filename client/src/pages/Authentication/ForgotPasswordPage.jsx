import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/formatters';

const schema = z.object({
  email: z.string().email('Valid email is required'),
});

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();
  const form = useForm({ resolver: zodResolver(schema) });

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    try {
      await forgotPassword(values.email);
      setSent(true);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 text-center mt-10 sm:mt-20 w-full">
        <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-extrabold text-2xl flex items-center justify-center mx-auto mb-4">
          ✓
        </div>
        <h1 className="text-xl font-bold text-[#1C1E21] mb-2">Reset Email Sent</h1>
        <p className="text-sm text-[#65676B] mb-6">
          If an account exists with this email address, you will receive password reset instructions shortly.
        </p>
        <button
          onClick={() => navigate('/auth', { replace: true })}
          className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-semibold text-sm"
        >
          Back to Sign In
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
        <h1 className="text-xl font-bold text-[#1C1E21]">Forgot Password</h1>
        <p className="text-sm text-[#65676B]">Enter your email to reset your password</p>
      </div>

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3.5">
        <div>
          <label className="block text-sm font-semibold mb-1">Email Address</label>
          <input
            type="email"
            {...form.register('email')}
            placeholder="student@university.edu"
            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {form.formState.errors.email && (
            <p className="text-xs text-rose-600 mt-1">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-sm disabled:opacity-60"
        >
          {isSubmitting ? 'Sending...' : 'Send Reset Email'}
        </button>
      </form>

      <p className="text-center text-sm text-[#65676B]">
        Remember your password?{' '}
        <button
          onClick={() => navigate('/auth', { replace: true })}
          className="text-[#1877F2] hover:underline font-semibold"
        >
          Sign in
        </button>
      </p>
    </div>
  );
}
