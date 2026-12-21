import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ProfileSkeleton } from '../../components/skeletons';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { getApiErrorMessage, getInitials } from '../../utils/formatters';

export default function ProfilePage() {
  const { user, isLoading, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [studentIdNumber, setStudentIdNumber] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setStudentIdNumber(user.studentIdNumber || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const mutation = useMutation({
    mutationFn: (payload) => authService.updateProfile(payload),
    onSuccess: async () => {
      await refreshUser();
      toast.success('Profile updated');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (isLoading || !user) {
    return <ProfileSkeleton />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      fullName: fullName.trim(),
      studentIdNumber: studentIdNumber.trim() || null,
      phone: phone.trim() || null,
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-center gap-3 sm:gap-4 text-center sm:text-left">
        <div className="w-16 h-16 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-bold text-xl flex items-center justify-center shrink-0">
          {getInitials(user.fullName)}
        </div>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21] break-words">
            {user.fullName}
          </h1>
          <p className="text-sm text-[#65676B] break-all">{user.email}</p>
          <span className="inline-block mt-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#F0F2F5] text-[#1877F2]">
            {user.role} · {user.campus?.name || 'Campus'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold mb-1">Student ID Number</label>
            <input
              type="text"
              value={studentIdNumber}
              onChange={(e) => setStudentIdNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold disabled:opacity-60 transition"
        >
          {mutation.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <div className="bg-[#F0F2F5] rounded-xl p-5 border border-gray-200">
        <h2 className="text-sm font-bold text-[#1C1E21] mb-3 uppercase tracking-wide">Security</h2>
        <button
          type="button"
          onClick={() => navigate('/change-password', { replace: true })}
          className="w-full py-2.5 min-h-[44px] rounded-lg border border-gray-200 bg-white text-[#1C1E21] font-semibold text-sm hover:bg-gray-50 transition flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Change Password
        </button>
      </div>
    </div>
  );
}
