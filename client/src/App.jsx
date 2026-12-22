import { lazy } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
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
const AboutPage = lazy(() => import('./pages/About/AboutPage'));
const HelpPage = lazy(() => import('./pages/Help/HelpPage'));
const PrivacyPage = lazy(() => import('./pages/Privacy/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/Terms/TermsPage'));
const FeedbackPage = lazy(() => import('./pages/Feedback/FeedbackPage'));
const AdminFeedbackPage = lazy(() => import('./pages/Admin/AdminFeedbackPage'));

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

export default function App() {
  const router = (
    <BrowserRouter>
      <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/lost" element={<LostItemsPage />} />
            <Route path="/found" element={<FoundItemsPage />} />
            <Route path="/items/:id" element={<ItemDetailsPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/change-password"
              element={
                <ProtectedRoute>
                  <ChangePasswordPage />
                </ProtectedRoute>
              }
            />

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
    </BrowserRouter>
  );

  return (
    <ErrorBoundary>
      {googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>{router}</GoogleOAuthProvider>
      ) : (
        router
      )}
    </ErrorBoundary>
  );
}
