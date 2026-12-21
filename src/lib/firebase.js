import {initializeApp, getApps} from 'firebase/app';
import {getAuth, onAuthStateChanged, signInAnonymously} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
let client;
let signIn;
export function getFirebaseClient() {
  if (client) return client;
  const env = import.meta.env;
  const config = {apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID};
  if (Object.values(config).some(value => !value)) throw new Error('firebase-config-missing');
  const app = getApps()[0] || initializeApp(config);
  client = {auth: getAuth(app), db: getFirestore(app)};
  return client;
}
export function observeAnonymousUser(auth, onUser, onError) {
  return onAuthStateChanged(auth, user => {
    if (user) return onUser(user);
    onUser(null);
    if (!signIn) signIn = signInAnonymously(auth).finally(() => { signIn = null; });
    signIn.catch(onError);
  }, onError);
}
