import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || '';

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let firebaseApp = null;
if (isFirebaseConfigured) {
  firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
}

export async function requestPushPermissionAndToken() {
  if (!firebaseApp || !vapidKey) {
    throw new Error('Firebase Messaging ou VAPID Key non configuré dans les variables d’environnement.');
  }
  const supported = await isSupported();
  if (!supported) {
    throw new Error('Les notifications push web ne sont pas prises en charge par ce navigateur.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Permission de notification refusée.');
  }

  const params = new URLSearchParams(firebaseConfig).toString();
  const registration = await navigator.serviceWorker.register(
    `/firebase-messaging-sw.js?${params}`
  );

  const messaging = getMessaging(firebaseApp);
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: registration,
  });

  return token;
}

export async function subscribeForegroundPush(callback) {
  if (!firebaseApp) return () => {};
  const supported = await isSupported();
  if (!supported) return () => {};

  const messaging = getMessaging(firebaseApp);
  return onMessage(messaging, (payload) => {
    callback(payload);
  });
}
