import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_SITE_CONFIG } from '../config/site';
import { auth, db, googleProvider, testConnection } from '../lib/firebase';
import {
  ensureUserProfiles,
  fetchMyNotifications,
  fetchSiteConfig,
  isAdminEmail,
  toggleSavedOrFollowedPost,
} from '../lib/firestoreService';
import type { AppNotification, PrivateProfile, PublicProfile, SiteConfig } from '../types/retro';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  publicProfile: PublicProfile | null;
  privateProfile: PrivateProfile | null;
  notifications: AppNotification[];
  unreadCount: number;
  siteConfig: SiteConfig;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  refreshSiteConfig: () => Promise<void>;
  toggleSavePost: (postId: string) => Promise<void>;
  toggleFollowPost: (postId: string) => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [publicProfile, setPublicProfile] = useState<PublicProfile | null>(null);
  const [privateProfile, setPrivateProfile] = useState<PrivateProfile | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    const cfg = await fetchSiteConfig();
    setSiteConfig(cfg);
  }, []);

  const loadNotifications = useCallback(async (uid: string) => {
    try {
      const list = await fetchMyNotifications(uid);
      list.sort((a, b) => {
        const da =
          a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
            ? a.createdAt.toMillis()
            : 0;
        const dbMs =
          b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
            ? b.createdAt.toMillis()
            : 0;
        return dbMs - da;
      });
      setNotifications(list);
    } catch {
      setNotifications([]);
    }
  }, []);

  const syncUser = useCallback(
    async (firebaseUser: User | null) => {
      if (!firebaseUser) {
        setPublicProfile(null);
        setPrivateProfile(null);
        setNotifications([]);
        setIsAdmin(false);
        return;
      }

      const emailAdmin = isAdminEmail(firebaseUser.email, firebaseUser.emailVerified);
      let docAdmin = false;
      if (!emailAdmin && firebaseUser.emailVerified) {
        try {
          const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          docAdmin = snap.exists();
        } catch {
          docAdmin = false;
        }
      }
      setIsAdmin(emailAdmin || docAdmin);

      try {
        const { publicProfile: pub, privateProfile: priv } = await ensureUserProfiles(firebaseUser);
        setPublicProfile(pub);
        setPrivateProfile(priv);
      } catch {
        // Error already logged in structured format
      }

      if (firebaseUser.emailVerified) {
        await loadNotifications(firebaseUser.uid);
      }
    },
    [loadNotifications]
  );

  useEffect(() => {
    testConnection();
    loadConfig();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await syncUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadConfig, syncUser]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No se pudo iniciar sesión.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('No pudimos completar el inicio de sesión con Google. Intentalo nuevamente.');
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await syncUser(auth.currentUser);
    }
  }, [syncUser]);

  const refreshNotifications = useCallback(async () => {
    if (auth.currentUser && auth.currentUser.emailVerified) {
      await loadNotifications(auth.currentUser.uid);
    }
  }, [loadNotifications]);

  const toggleSavePost = useCallback(
    async (postId: string) => {
      if (!user || !privateProfile) return;
      const updated = await toggleSavedOrFollowedPost(
        user.uid,
        'savedPostIds',
        postId,
        privateProfile.savedPostIds || []
      );
      setPrivateProfile({ ...privateProfile, savedPostIds: updated });
    },
    [user, privateProfile]
  );

  const toggleFollowPost = useCallback(
    async (postId: string) => {
      if (!user || !privateProfile) return;
      const updated = await toggleSavedOrFollowedPost(
        user.uid,
        'followedPostIds',
        postId,
        privateProfile.followedPostIds || []
      );
      setPrivateProfile({ ...privateProfile, followedPostIds: updated });
    },
    [user, privateProfile]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        publicProfile,
        privateProfile,
        notifications,
        unreadCount,
        siteConfig,
        signIn,
        signOut,
        refreshProfile,
        refreshNotifications,
        refreshSiteConfig: loadConfig,
        toggleSavePost,
        toggleFollowPost,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
