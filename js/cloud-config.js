// Cloud sync switch and Firebase web config.
//
// Cloud sync is OFF by default. While `enabled` is false the app shows no cloud screens at all and
// never loads any Firebase code: it works exactly as a local-only app.
//
// To turn it on (see docs/CLOUD_SETUP.md): create a Firebase project, register a Web app, paste the
// values Firebase shows you below, and set enabled to true. A Firebase *web* config is public by
// design (it only names the project; access is controlled by firestore.rules and Auth), so it is
// safe to commit. Never put a service-account key or any other secret in this repo.
export const enabled = false; // flip to true once firestore.rules are published in the Firebase console

export const firebaseConfig = {
  apiKey: 'AIzaSyCTWghNPM9AL53U9AgpfxKQBpL4ABI0TzI',
  authDomain: 'kwibo-pals.firebaseapp.com',
  projectId: 'kwibo-pals',
  storageBucket: 'kwibo-pals.firebasestorage.app',
  messagingSenderId: '517995555153',
  appId: '1:517995555153:web:ccc1cc000560e4ffdbcb70',
};

// Bump when the consent wording on the "Create family account" screen changes.
export const CONSENT_VERSION = '2026-12';
export const MAX_KIDS = 8;
export const SDK_VERSION = '10.7.1';

export default { enabled, firebaseConfig, CONSENT_VERSION, MAX_KIDS, SDK_VERSION };
