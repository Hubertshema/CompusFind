import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Compass,
  FileText,
  Home,
  LogIn,
  LogOut,
  MessageCircle,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export default function MainLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/lost', label: 'Lost Items', icon: Search },
    { to: '/found', label: 'Found Items', icon: Compass },
    { to: '/messages', label: 'Messages', icon: MessageCircle },
    { to: '/my-reports', label: 'My Reports', icon: FileText },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin', icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-[#1C1E21] pb-20 md:pb-6">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-full bg-[#1877F2] text-white font-extrabold flex items-center justify-center text-lg">
              C
            </div>
            <span className="font-bold text-lg text-[#1877F2] tracking-tight hidden sm:inline">
              CampusFind
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/create?type=LOST"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs sm:text-sm font-semibold transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Lost</span>
            </Link>
            <Link
              to="/create?type=FOUND"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Found</span>
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  to="/profile"
                  className="w-9 h-9 rounded-full bg-[#F0F2F5] hover:bg-gray-200 text-[#1877F2] font-bold text-xs flex items-center justify-center"
                  title={user?.fullName}
                >
                  {getInitials(user?.fullName)}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium text-[#65676B] hover:bg-[#F0F2F5]"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21] text-xs sm:text-sm font-semibold transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main 3-column desktop / 1-column mobile shell */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-4 grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left Sidebar (Desktop/Tablet) */}
        <aside className="hidden md:block md:col-span-3 lg:col-span-3">
          <nav className="sticky top-20 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#1877F2]/10 text-[#1877F2]'
                      : 'text-[#1C1E21] hover:bg-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Central Feed */}
        <main className="md:col-span-9 lg:col-span-6 min-w-0">
          <Outlet />
        </main>

        {/* Optional Right Sidebar (Large Desktop) */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-20 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-2">
              <h2 className="font-bold text-sm text-[#1C1E21]">CampusFind Tips</h2>
              <p className="text-xs text-[#65676B] leading-relaxed">
                Include clear photos, exact campus building names, and the date an item was lost or
                found to help reunite belongings faster.
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-2">
              <h2 className="font-bold text-sm text-[#1C1E21]">Safe Handover</h2>
              <p className="text-xs text-[#65676B] leading-relaxed">
                Always verify ownership details privately before meeting in a public campus area
                such as the library desk or student center.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Fixed Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 px-2 py-1.5 flex items-center justify-around">
        {[
          { to: '/', label: 'Home', icon: Home },
          { to: '/lost', label: 'Lost', icon: Search },
          { to: '/create', label: 'Post', icon: PlusCircle },
          { to: '/my-reports', label: 'Reports', icon: FileText },
          { to: isAuthenticated ? '/profile' : '/auth', label: isAuthenticated ? 'Profile' : 'Sign In', icon: User },
        ].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold min-w-[56px] ${
                isActive ? 'text-[#1877F2]' : 'text-[#65676B]'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
