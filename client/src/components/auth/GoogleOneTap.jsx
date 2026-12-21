import { Component, useRef } from 'react';
import { useGoogleOneTapLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/formatters';

class SilentBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.warn('[GoogleOneTap] Disabled due to error:', error?.message || error);
    }
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function GoogleOneTapPrompt() {
  const { isAuthenticated, isLoading, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const inFlightRef = useRef(false);

  useGoogleOneTapLogin({
    disabled: isLoading || isAuthenticated,
    auto_select: true,
    cancel_on_tap_outside: true,
    use_fedcm_for_prompt: true,
    onSuccess: async (credentialResponse) => {
      if (!credentialResponse?.credential || inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        await googleLogin({ credential: credentialResponse.credential });
        toast.success('Signed in with Google!');
        if (location.pathname === '/auth') {
          const redirectTo = location.state?.from?.pathname || '/';
          navigate(redirectTo, { replace: true });
        }
      } catch (err) {
        toast.error(getApiErrorMessage(err));
      } finally {
        inFlightRef.current = false;
      }
    },
    onError: () => {
      // One Tap can be dismissed or unavailable when no Google session exists; fail silently.
    },
  });

  return null;
}

export default function GoogleOneTap() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  if (!googleClientId) return null;
  return (
    <SilentBoundary>
      <GoogleOneTapPrompt />
    </SilentBoundary>
  );
}

