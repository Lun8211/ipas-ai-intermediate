import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from 'firebase/app-check';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore
} from 'firebase/firestore';

export const SUPER_ADMIN_EMAIL = 'huangchilun641@gmail.com';

// Public Firebase Web client identifiers (never store secrets or passwords here)
const firebaseConfig = {
  apiKey: 'AIzaSyCIcS4fHwBM8a2zj13M5G2-raVTuK1mlWY',
  authDomain: 'ipas-ai-l2-lun8211.firebaseapp.com',
  projectId: 'ipas-ai-l2-lun8211',
  storageBucket: 'ipas-ai-l2-lun8211.firebasestorage.app',
  messagingSenderId: '553181857273',
  appId: '1:553181857273:web:c4777d7c0059e1f6632928'
};

const RECAPTCHA_V3_SITE_KEY = (import.meta.env.VITE_RECAPTCHA_SITE_KEY ?? '').trim();

export const isAppCheckConfigured = Boolean(RECAPTCHA_V3_SITE_KEY);

export const firebaseApp = initializeApp(firebaseConfig);

function createAppCheckInstance(): AppCheck | null {
  if (typeof window === 'undefined' || !RECAPTCHA_V3_SITE_KEY) {
    return null;
  }

  if (import.meta.env.DEV) {
    const debugToken = (import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN ?? '').trim();
    (
      self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string }
    ).FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken || true;
  }

  try {
    return initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaV3Provider(RECAPTCHA_V3_SITE_KEY),
      isTokenAutoRefreshEnabled: true
    });
  } catch {
    return null;
  }
}

function createFirestoreInstance(): Firestore {
  if (typeof window !== 'undefined') {
    try {
      return initializeFirestore(firebaseApp, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    } catch {
      return getFirestore(firebaseApp);
    }
  }
  return getFirestore(firebaseApp);
}

// Initialize App Check before Auth and Firestore so requests carry App Check tokens
export const appCheck: AppCheck | null = createAppCheckInstance();
export const auth = getAuth(firebaseApp);
export const db: Firestore = createFirestoreInstance();
