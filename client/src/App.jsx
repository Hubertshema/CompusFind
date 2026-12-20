import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { FeedSkeleton } from './components/skeletons';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import NotFoundPage from './pages/NotFoundPage';

const HomePage = lazy(() => import('./pages/Home/HomePage'));
const LostItemsPage = lazy(() => import('./pages/LostItems/LostItemsPage'));
const FoundItemsPage = lazy(() => import('./pages/FoundItems/FoundItemsPage'));
const ItemDetailsPage = lazy(() => import('./pages/ItemDetails/ItemDetailsPage'));
const CreateItemPage = lazy(() => import('./pages/CreateItem/CreateItemPage'));
const MyReportsPage = lazy(() => import('./pages/MyReports/MyReportsPage'));
const ProfilePage = lazy(() => import('./pages/Profile/ProfilePage'));
const AuthPage = lazy(() => import('./pages/Authentication/AuthPage'));
const MessagesPage = lazy(() => import('./pages/Messages/MessagesPage'));
const NotificationsPage = lazy(() => import('./pages/Notifications/NotificationsPage'));
const AdminPage = lazy(() => import('./pages/Admin/AdminPage'));
const ForgotPasswordPage = lazy(() => import('./pages/Authentication/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/Authentication/ResetPasswordPage'));
const ChangePasswordPage = lazy(() => import('./pages/Profile/ChangePasswordPage'));
const HelpPage = lazy(() => import('./pages/Help/HelpPage'));
const PrivacyPage = lazy(() => import('./pages/Privacy/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/Terms/TermsPage'));
const FeedbackPage = lazy(() => import('./pages/Feedback/FeedbackPage'));
const AdminFeedbackPage = lazy(() => import('./pages/Admin/AdminFeedbackPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<FeedSkeleton count={2} />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/lost" element={<LostItemsPage />} />
            <Route path="/found" element={<FoundItemsPage />} />
            <Route path="/items/:id" element={<ItemDetailsPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />

            <Route
              path="/create"
              element={
                <ProtectedRoute>
                  <CreateItemPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/items/:id/edit"
              element={
                <ProtectedRoute>
                  <CreateItemPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-reports"
              element={
                <ProtectedRoute>
                  <MyReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <MessagesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/feedback"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminFeedbackPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
