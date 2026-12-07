import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, SUPER_ADMIN_EMAIL } from './lib/firebase';
import type { ColorSchemePreference, UserAccountDoc } from './types/ipas';
import { ensureUserAccountDoc, subscribeUserAccount } from './utils/cloudSync';
import { applyColorScheme, getStoredColorScheme } from './utils/storage';
import { AuthView } from './views/AuthView';

const AuthenticatedApp = lazy(() => import('./AuthenticatedApp'));

const GUEST_ACCOUNT: UserAccountDoc = {
  uid: 'guest',
  email: '免帳密體驗',
  displayName: '遊客體驗',
  role: 'student',
  status: 'approved',
  applicationNote: '',
  createdAt: '',
  updatedAt: ''
};

export function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [account, setAccount] = useState<UserAccountDoc | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authTick, setAuthTick] = useState(0);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'apply'>('login');
  const [colorScheme, setColorScheme] = useState<ColorSchemePreference>(() => getStoredColorScheme());

  const syncUserSession = useCallback(async (user: User): Promise<UserAccountDoc | null> => {
    const emailLower = (user.email ?? '').trim().toLowerCase();
    if (emailLower === SUPER_ADMIN_EMAIL && !user.emailVerified) {
      setAccount(null);
      setAuthLoading(false);
      return null;
    }

    try {
      const acc = await ensureUserAccountDoc(user);
      setAccount(acc);
      return acc;
    } catch {
      setAccount(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setAccount(null);
        setAuthLoading(false);
        return;
      }

      setIsGuest(false);
      setAuthLoading(true);
      setFirebaseUser(user);
      await syncUserSession(user);
    });
    return () => unsubAuth();
  }, [syncUserSession]);

  // Live subscription on current user's approval doc
  useEffect(() => {
    if (!firebaseUser) return;
    const emailLower = (firebaseUser.email ?? '').trim().toLowerCase();
    if (emailLower === SUPER_ADMIN_EMAIL && !firebaseUser.emailVerified) return;

    const unsub = subscribeUserAccount(firebaseUser.uid, (acc) => {
      if (acc) {
        setAccount(acc);
      }
    });
    return () => unsub();
  }, [firebaseUser, firebaseUser?.emailVerified, authTick]);

  // Sync color scheme override across tabs via window storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'ipas_l2_color_scheme') {
        const next = getStoredColorScheme();
        setColorScheme(next);
        applyColorScheme(next);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleChangeColorScheme = (pref: ColorSchemePreference) => {
    setColorScheme(pref);
    applyColorScheme(pref);
  };

  const handleLogout = async () => {
    setIsGuest(false);
    setAuthInitialTab('login');
    await signOut(auth);
  };

  const handleEnterGuest = () => {
    setIsGuest(true);
  };

  const handleExitGuest = (targetTab: 'login' | 'apply' = 'login') => {
    setAuthInitialTab(targetTab);
    setIsGuest(false);
  };

  const handleRefreshGate = async (): Promise<string | null> => {
    if (!firebaseUser) return null;
    await firebaseUser.reload();
    await firebaseUser.getIdToken(true);
    const refreshed = auth.currentUser;
    setAuthTick((t) => t + 1);
    if (refreshed) {
      setFirebaseUser(refreshed);
      const em = (refreshed.email ?? '').trim().toLowerCase();
      if (em === SUPER_ADMIN_EMAIL && !refreshed.emailVerified) {
        return '尚未偵測到信箱驗證完成，請確認已點擊 Gmail 驗證信中的連結，稍候 2 秒再點擊一次。';
      }
      const acc = await syncUserSession(refreshed);
      if (acc && acc.status === 'pending') {
        return '已重新檢查：您的帳號目前仍在等待管理員審核中。';
      }
    }
    return null;
  };

  // Gate rendering before entering main study app
  const emailLower = (firebaseUser?.email ?? '').trim().toLowerCase();
  const isUnverifiedSuperAdmin = Boolean(
    firebaseUser && emailLower === SUPER_ADMIN_EMAIL && !firebaseUser.emailVerified
  );

  if (authLoading) {
    return (
      <AuthView
        currentUser={firebaseUser}
        account={account}
        gateMode="loading"
        initialTab={authInitialTab}
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
        onEnterGuest={handleEnterGuest}
      />
    );
  }

  if (!firebaseUser && isGuest) {
    return (
      <Suspense
        fallback={
          <div className="auth-shell">
            <main className="auth-card-wrap">
              <div className="card" style={{ textAlign: 'center', padding: '42px 24px' }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
                <h2 style={{ margin: '0 0 6px' }}>正在載入遊客體驗工作區...</h2>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  按需載入公開題庫與互動學習模組
                </p>
              </div>
            </main>
          </div>
        }
      >
        <AuthenticatedApp
          isGuest
          firebaseUser={null}
          account={GUEST_ACCOUNT}
          colorScheme={colorScheme}
          onChangeColorScheme={handleChangeColorScheme}
          onExitGuest={handleExitGuest}
        />
      </Suspense>
    );
  }

  if (!firebaseUser) {
    return (
      <AuthView
        currentUser={null}
        account={null}
        gateMode="auth-form"
        initialTab={authInitialTab}
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
        onEnterGuest={handleEnterGuest}
      />
    );
  }

  if (isUnverifiedSuperAdmin) {
    return (
      <AuthView
        currentUser={firebaseUser}
        account={account}
        gateMode="admin-verify"
        initialTab={authInitialTab}
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
        onEnterGuest={handleEnterGuest}
      />
    );
  }

  if (!account || account.status !== 'approved') {
    const mode =
      account?.status === 'rejected'
        ? 'rejected'
        : account?.status === 'disabled'
          ? 'disabled'
          : 'pending';
    return (
      <AuthView
        currentUser={firebaseUser}
        account={account}
        gateMode={mode}
        initialTab={authInitialTab}
        onRefreshGate={handleRefreshGate}
        onLogout={handleLogout}
        onAppliedAccountReady={(acc) => setAccount(acc)}
        onEnterGuest={handleEnterGuest}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <div className="auth-shell">
          <main className="auth-card-wrap">
            <div className="card" style={{ textAlign: 'center', padding: '42px 24px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
              <h2 style={{ margin: '0 0 6px' }}>正在載入備考工作區...</h2>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                按需載入題庫與互動學習模組
              </p>
            </div>
          </main>
        </div>
      }
    >
      <AuthenticatedApp
        firebaseUser={firebaseUser}
        account={account}
        colorScheme={colorScheme}
        onChangeColorScheme={handleChangeColorScheme}
      />
    </Suspense>
  );
}

export default App;
