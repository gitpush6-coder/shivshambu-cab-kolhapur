import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';

const AuthContext = createContext(null);

function mapAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled in Firebase Authentication.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many failed sign-in attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to authentication service. Check your connection.';
    case 'permission-denied':
      return 'Firestore permission denied while verifying admin profile.';
    default:
      return error?.message || 'Unable to sign in. Please try again.';
  }
}

export function AuthProvider({ children }) {
  const ready = Boolean(isFirebaseConfigured && auth && db);
  const [user, setUser] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(ready);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!ready) {
      return undefined;
    }

    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (cancelled) return;

      if (!firebaseUser) {
        setUser(null);
        setAdminProfile(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const snap = await getDoc(doc(db, 'adminUsers', firebaseUser.uid));
        if (cancelled) return;

        if (!snap.exists()) {
          await signOut(auth);
          setUser(null);
          setAdminProfile(null);
          setIsAdmin(false);
          setAuthError('Access denied. No admin profile found for this account.');
          setLoading(false);
          return;
        }

        const data = snap.data();
        if (data?.role !== 'admin' || data?.isActive !== true) {
          await signOut(auth);
          setUser(null);
          setAdminProfile(null);
          setIsAdmin(false);
          setAuthError('Access denied. This account is not an active administrator.');
          setLoading(false);
          return;
        }

        setUser(firebaseUser);
        setAdminProfile({ uid: firebaseUser.uid, ...data });
        setIsAdmin(true);
        setAuthError('');
      } catch (err) {
        if (cancelled) return;
        try {
          await signOut(auth);
        } catch {
          // Ignore sign-out cleanup errors
        }
        setUser(null);
        setAdminProfile(null);
        setIsAdmin(false);
        setAuthError(mapAuthError(err));
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [ready]);

  const login = useCallback(
    async (email, password) => {
      if (!ready) {
        const msg = 'Firebase is not configured yet. Add your project keys to .env first.';
        setAuthError(msg);
        throw new Error(msg);
      }

      setAuthError('');
      setLoading(true);
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const snap = await getDoc(doc(db, 'adminUsers', cred.user.uid));

        if (!snap.exists()) {
          await signOut(auth);
          const msg = 'Access denied. No admin profile found for this account.';
          setAuthError(msg);
          throw new Error(msg);
        }

        const data = snap.data();
        if (data?.role !== 'admin' || data?.isActive !== true) {
          await signOut(auth);
          const msg = 'Access denied. This account is not an active administrator.';
          setAuthError(msg);
          throw new Error(msg);
        }

        setUser(cred.user);
        setAdminProfile({ uid: cred.user.uid, ...data });
        setIsAdmin(true);
        return cred.user;
      } catch (err) {
        const friendly = err?.code ? mapAuthError(err) : err?.message || 'Unable to sign in.';
        setAuthError(friendly);
        throw new Error(friendly);
      } finally {
        setLoading(false);
      }
    },
    [ready]
  );

  const logout = useCallback(async () => {
    if (!auth) return;
    setAuthError('');
    await signOut(auth);
    setUser(null);
    setAdminProfile(null);
    setIsAdmin(false);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError('');
  }, []);

  const value = useMemo(
    () => ({
      user,
      adminProfile,
      isAdmin,
      loading,
      authError,
      isFirebaseConfigured: ready,
      login,
      logout,
      clearAuthError,
    }),
    [user, adminProfile, isAdmin, loading, authError, ready, login, logout, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
