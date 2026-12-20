import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useState } from 'react';
import toast from 'react-hot-toast';
import PasswordInput from '../../components/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/formatters';

const schema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(72, 'New password must be at most 72 characters'),
  confirmNewPassword: z.string().min(1, 'New password confirmation is required'),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Passwords don't match",
  path: ['confirmNewPassword'],
});

export default function ChangePasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [changed, setChanged] = useState(false);
  const { changePassword } = useAuth();
  const form = useForm({ resolver: zodResolver(schema) });

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmNewPassword: values.confirmNewPassword,
      });
      setChanged(true);
      form.reset();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (changed) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 text-center mt-10 sm:mt-20 w-full">
        <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-extrabold text-2xl flex items-center justify-center mx-auto mb-4">
          ✓
        </div>
        <h1 className="text-xl font-bold text-[#1C1E21] mb-2">Password Changed</h1>
        <p className="text-sm text-[#65676B] mb-6">
          Your password has been successfully updated.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-5 mt-10 sm:mt-20 w-full">
      <div className="text-center space-y-1">
        <div className="w-12 h-12 rounded-full bg-[#1877F2] text-white font-extrabold text-2xl flex items-center justify-center mx-auto">
          C
        </div>
        <h1 className="text-xl font-bold text-[#1C1E21]">Change Password</h1>
        <p className="text-sm text-[#65676B]">Update your account password</p>
      </div>

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3.5">
        <div>
          <label className="block text-sm font-semibold mb-1">Current Password</label>
          <PasswordInput
            {...form.register('currentPassword')}
            placeholder="Enter your current password"
            className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {form.formState.errors.currentPassword && (
            <p className="text-xs text-rose-600 mt-1">
              {form.formState.errors.currentPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">New Password</label>
          <PasswordInput
            {...form.register('newPassword')}
            placeholder="Minimum 8 characters"
            className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {form.formState.errors.newPassword && (
            <p className="text-xs text-rose-600 mt-1">
              {form.formState.errors.newPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Confirm New Password</label>
          <PasswordInput
            {...form.register('confirmNewPassword')}
            placeholder="Confirm your new password"
            className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {form.formState.errors.confirmNewPassword && (
            <p className="text-xs text-rose-600 mt-1">
              {form.formState.errors.confirmNewPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-sm disabled:opacity-60"
        >
          {isSubmitting ? 'Updating...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}
