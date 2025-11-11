import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
  type AuthError,
  getRedirectResult,
} from 'firebase/auth';
import { firebaseAuth } from '../firebase';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onAuthStateChanged(firebaseAuth, (nextUser) => {
      if (cancelled) return;
      setUser(nextUser);
      setStatus(nextUser ? 'authenticated' : 'unauthenticated');
    });

    getRedirectResult(firebaseAuth).catch((err) => {
      console.error('getRedirectResult failed', err);
      if (!cancelled) {
        setError('Unable to authenticate. Please try again.');
        setStatus('unauthenticated');
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const signIn = async () => {
      setError(null);
      try {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        await signInWithPopup(firebaseAuth, provider);
      } catch (err) {
        const authError = err as AuthError;
        console.error('signInWithPopup failed', authError);

        const fallbackCodes: Array<AuthError['code']> = [
          'auth/popup-blocked',
          'auth/popup-closed-by-user',
          'auth/cancelled-popup-request',
          'auth/internal-error',
          'auth/operation-not-supported-in-this-environment',
        ];

        if (fallbackCodes.includes(authError.code)) {
          try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            await signInWithRedirect(firebaseAuth, provider);
          } catch (redirectError) {
            console.error('signInWithRedirect failed', redirectError);
            setError('Unable to authenticate. Please try again.');
          }
        } else {
          setError('Unable to authenticate. Please try again.');
        }
      }
    };

    const signOutUser = async () => {
      setError(null);
      try {
        await signOut(firebaseAuth);
      } catch (err) {
        console.error('signOut failed', err);
        setError('Unable to sign out. Please try again.');
      }
    };

    return {
      user,
      status,
      signIn,
      signOut: signOutUser,
      error,
    };
  }, [error, status, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
