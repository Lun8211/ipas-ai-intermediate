import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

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

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
