import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { connectSocket, disconnectSocket } from '../services/socketService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const initAuth = async () => {
      const token = localStorage.getItem('cf_token');
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }
      try {
        const currentUser = await authService.getMe();
        if (isMounted) {
          setUser(currentUser);
          connectSocket();
        }
      } catch {
        localStorage.removeItem('cf_token');
        disconnectSocket();
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    initAuth();

    const handleUnauthorized = () => {
      localStorage.removeItem('cf_token');
      disconnectSocket();
      if (isMounted) {
        setUser((prev) => {
          if (prev) {
            toast.error('Your session expired. Please sign in again.', {
              id: 'cf-session-expired',
            });
          }
          return null;
        });
      }
    };

    window.addEventListener('cf:unauthorized', handleUnauthorized);

    return () => {
      isMounted = false;
      window.removeEventListener('cf:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (credentials) => {
    const { user: loggedInUser, token } = await authService.login(credentials);
    localStorage.setItem('cf_token', token);
    setUser(loggedInUser);
    connectSocket();
    return loggedInUser;
  };

  const register = async (payload) => {
    const { user: registeredUser, token } = await authService.register(payload);
    localStorage.setItem('cf_token', token);
    setUser(registeredUser);
    connectSocket();
    return registeredUser;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if request fails
    } finally {
      disconnectSocket();
      localStorage.removeItem('cf_token');
      setUser(null);
    }
  };

  const googleLogin = async ({ credential }) => {
    const { user: loggedInUser, token } = await authService.googleAuth({ credential });
    localStorage.setItem('cf_token', token);
    setUser(loggedInUser);
    connectSocket();
    return loggedInUser;
  };

  const forgotPassword = async (email) => {
    await authService.forgotPassword(email);
  };

  const resetPassword = async ({ token, password, confirmPassword }) => {
    await authService.resetPassword({ token, password, confirmPassword });
  };

  const changePassword = async ({ currentPassword, newPassword, confirmNewPassword }) => {
    const { data } = await authService.changePassword({ currentPassword, newPassword, confirmNewPassword });
    return data;
  };

  const refreshUser = async () => {
    const currentUser = await authService.getMe();
    setUser(currentUser);
    return currentUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        isLoading,
        login,
        register,
        googleLogin,
        forgotPassword,
        resetPassword,
        changePassword,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
