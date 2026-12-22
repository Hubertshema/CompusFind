import { Suspense, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Compass,
  FileText,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';
import useHideOnScroll from '../hooks/useHideOnScroll';
import SEOHead from '../components/SEOHead';
import { FeedSkeleton } from '../components/skeletons';
import { connectSocket } from '../services/socketService';
import { notificationService } from '../services/notificationService';
import { messageService } from '../services/messageService';

export default function MainLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const isMessagesRoute = location.pathname === '/messages';
  const isFeedbackRoute =
    location.pathname === '/feedback' || location.pathname === '/admin/feedback';
  const isItemDetailsRoute = /^\/items\/[^/]+\/?$/.test(location.pathname);
  const isKnownRoute =
    location.pathname === '/' ||
    /^\/(lost|found|auth|forgot-password|reset-password|change-password|about|help|privacy|terms|create|my-reports|profile|messages|notifications|feedback|admin)\/?$/.test(
      location.pathname
    ) ||
    /^\/admin\/feedback\/?$/.test(location.pathname) ||
    /^\/items\/[^/]+(?:\/edit)?\/?$/.test(location.pathname);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hide the header and bottom nav on mobile while scrolling down; keep visible when drawer is open.
  const navHidden = useHideOnScroll({
    threshold: 50,
    disabled: mobileMenuOpen,
  });

  // Unread counts for live badges (shared with NotificationsPage / MessagesPage query cache)
  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.list({ limit: 30 }),
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: messageService.listConversations,
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });

  const unreadNotifications = Number(notificationsData?.unreadCount || 0);
  const unreadMessages = Array.isArray(conversations)
    ? conversations.reduce((sum, conv) => sum + Number(conv.unreadCount || 0), 0)
    : 0;

  // Close mobile drawer whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Real-time badge invalidation for notifications and messages
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const socket = connectSocket();
    if (!socket) return undefined;

    const handleNewNotification = () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    };
    const handleNewMessage = () => {
      if (location.pathname !== '/messages') {
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }
    };

    socket.on('notification:new', handleNewNotification);
    socket.on('message:new', handleNewMessage);
    return () => {
      socket.off('notification:new', handleNewNotification);
      socket.off('message:new', handleNewMessage);
    };
  }, [isAuthenticated, location.pathname, queryClient]);

  // Prevent background scrolling and support Escape key when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = '';
      return undefined;
    }

    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/auth');
  };

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/lost', label: 'Lost Items', icon: Search },
    { to: '/found', label: 'Found Items', icon: Compass },
    { to: '/messages', label: 'Messages', icon: MessageCircle, badge: unreadMessages },
    { to: '/my-reports', label: 'My Reports', icon: FileText },
    { to: '/feedback', label: 'Feedback', icon: MessageSquare },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin', icon: ShieldCheck });
    navItems.push({ to: '/admin/feedback', label: 'Feedback Management', icon: MessageSquare });
  }

  // Keep mobile bottom navigation to 5 primary destinations for comfortable tap spacing
  const bottomNavItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/lost', label: 'Search', icon: Search },
    { to: '/messages', label: 'Messages', icon: MessageCircle, badge: unreadMessages },
    { to: '/my-reports', label: 'Reports', icon: FileText },
    {
      to: isAuthenticated ? '/profile' : '/auth',
      label: isAuthenticated ? 'Profile' : 'Sign In',
      icon: User,
    },
  ];

  const formatBadge = (count) => (count > 99 ? '99+' : String(count));

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#F0F2F5] text-[#1C1E21] flex flex-col">
      {isKnownRoute && !isItemDetailsRoute && <SEOHead />}
      {/* Top Navigation Bar */}
      <header
        className={`cf-autohide fixed top-0 inset-x-0 z-40 bg-white border-b border-gray-200 shadow-xs pt-safe ${
          navHidden ? '-translate-y-full md:translate-y-0' : 'translate-y-0'
        }`}
      >
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-6 h-12 sm:h-14 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand + Mobile Menu Button */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="tap-target md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#1C1E21] hover:bg-[#F0F2F5] transition shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
              <img src="/campusfind-icon.png" alt="" className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
              <span className="font-bold text-base sm:text-lg text-[#1877F2] tracking-tight whitespace-nowrap">
                CampusFind
              </span>
            </Link>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop/Tablet Report buttons */}
            <Link
              to="/create?type=LOST"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs sm:text-sm font-semibold transition whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>Report Lost</span>
            </Link>
            <Link
              to="/create?type=FOUND"
              className="tap-target inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold transition whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Report Found</span>
              <span className="sm:hidden">Post</span>
            </Link>

            {/* Notifications quick icon on mobile */}
            {isAuthenticated && (
              <Link
                to="/notifications"
                aria-label={
                  unreadNotifications > 0
                    ? `Notifications (${unreadNotifications} unread)`
                    : 'Notifications'
                }
                className="tap-target md:hidden relative inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21] transition shrink-0"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                    {formatBadge(unreadNotifications)}
                  </span>
                )}
              </Link>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-2 pl-0.5">
                <Link
                  to="/profile"
                  className="tap-target w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] font-bold text-xs flex items-center justify-center shrink-0"
                  title={user?.fullName}
                  aria-label="Profile"
                >
                  {getInitials(user?.fullName)}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 h-9 rounded-lg text-xs font-medium text-[#65676B] hover:bg-[#F0F2F5] transition"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="tap-target inline-flex items-center justify-center gap-1.5 min-w-8 px-2 sm:px-3 h-8 sm:h-9 rounded-lg bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21] text-xs sm:text-sm font-semibold transition whitespace-nowrap"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="md:hidden fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full shadow-xl flex flex-col pt-safe pb-safe">
            <div className="px-4 h-14 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="/campusfind-icon.png" alt="" className="w-8 h-8 shrink-0" />
                <span className="font-bold text-lg text-[#1877F2] tracking-tight">CampusFind</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#65676B] hover:bg-[#F0F2F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isAuthenticated && user && (
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(user.fullName)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#1C1E21] truncate">{user.fullName}</p>
                  <p className="text-xs text-[#65676B] truncate">{user.email}</p>
                </div>
              </div>
            )}

            <div className="p-3 grid grid-cols-2 gap-2 border-b border-gray-100">
              <Link
                to="/create?type=LOST"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                Report Lost
              </Link>
              <Link
                to="/create?type=FOUND"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg bg-[#1877F2] text-white text-xs font-semibold"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                Report Found
              </Link>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map(({ to, label, icon: Icon, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/' || to === '/admin'}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#1877F2]/10 text-[#1877F2]'
                        : 'text-[#1C1E21] hover:bg-[#F0F2F5]'
                    }`
                  }
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold leading-none shrink-0">
                      {formatBadge(badge)}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="p-3 border-t border-gray-100">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#F0F2F5] hover:bg-gray-200 text-sm font-semibold text-[#1C1E21]"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-semibold"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In / Register
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Responsive Shell */}
      <div className="flex-1 w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-6 pt-header pb-6 grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6">
        {/* Left Sidebar (Tablet & Desktop) */}
        <aside className="hidden md:block md:col-span-3 xl:col-span-3">
          <nav className="sticky top-[4.5rem] space-y-1">
            {navItems.map(({ to, label, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/' || to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#1877F2]/10 text-[#1877F2]'
                      : 'text-[#1C1E21] hover:bg-white'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold leading-none shrink-0">
                    {formatBadge(badge)}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Central Content Area */}
        <main
          className={`md:col-span-9 ${
            isMessagesRoute || isFeedbackRoute ? 'lg:col-span-9' : 'lg:col-span-6'
          } min-w-0 w-full`}
        >
          <Suspense fallback={<FeedSkeleton count={2} />}>
            <Outlet />
          </Suspense>
        </main>

        {/* Right Sidebar (Laptop / Desktop / Large Desktop) */}
        {!isMessagesRoute && !isFeedbackRoute && (
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-[4.5rem] space-y-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-2">
                <h2 className="font-bold text-sm text-[#1C1E21]">CampusFind Tips</h2>
                <p className="text-xs text-[#65676B] leading-relaxed">
                  Include clear photos, exact campus building names, and the date an item was lost
                  or found to help reunite belongings faster.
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
        )}
      </div>

      <footer className="w-full border-t border-gray-200 bg-white">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-6 py-4 pb-bottom-nav flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-[#65676B]">
            © {new Date().getFullYear()} CampusFind · Campus Lost &amp; Found
          </p>
          <nav aria-label="Help and policies" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link to="/about" className="text-[#65676B] hover:text-[#1877F2] hover:underline">
              About
            </Link>
            <Link to="/help" className="text-[#65676B] hover:text-[#1877F2] hover:underline">
              Help
            </Link>
            <Link to="/feedback" className="text-[#65676B] hover:text-[#1877F2] hover:underline">
              Feedback
            </Link>
            <Link to="/privacy" className="text-[#65676B] hover:text-[#1877F2] hover:underline">
              Privacy
            </Link>
            <Link to="/terms" className="text-[#65676B] hover:text-[#1877F2] hover:underline">
              Terms
            </Link>
          </nav>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation (5 primary destinations) */}
      <nav
        aria-label="Mobile bottom navigation"
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 px-1 pt-0.5 pb-safe-tight flex items-center justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.04)] cf-autohide ${
          navHidden ? 'translate-y-full' : 'translate-y-0'
        }`}
      >
        {bottomNavItems.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/' || to === '/admin'}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-1 px-2 min-h-[48px] rounded-lg text-[10px] sm:text-[11px] leading-none font-semibold min-w-[56px] flex-1 max-w-[84px] transition active:scale-95 ${
                isActive ? 'text-[#1877F2]' : 'text-[#65676B]'
              }`
            }
          >
            <span className="relative inline-flex">
              <Icon className="w-5 h-5 shrink-0" />
              {badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                  {formatBadge(badge)}
                </span>
              )}
            </span>
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
