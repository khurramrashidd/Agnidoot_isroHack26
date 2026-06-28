// ============================================================
//  FIREBASE CONFIG
//  Paste your own project's web config below (see README → "Set
//  up Firebase").  Until you do, AGNIDOOT runs in LOCAL DEMO MODE:
//  everything works, and your flare catalogue is saved in the
//  browser (localStorage) instead of Firestore.
//
//  You can also supply these via a .env file (see .env.example)
//  using the VITE_FB_* variables — those take priority if present.
// ============================================================

const fromEnv = {
  apiKey: "AIzaSyCFsyYfRwwOiIIGtvNcWq_ueIXqvm_FnTM",
  authDomain: "agnidoot.firebaseapp.com",
  projectId: "agnidoot",
  storageBucket: "agnidoot.firebasestorage.app",
  messagingSenderId: "780600815532",
  appId: "1:780600815532:web:3a63b1b18ff74292469409",
  measurementId: "G-K99VBDPRGW"
}

// --- OR hard-code here (replace the empty strings) ---
const hardCoded = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
}

export const firebaseConfig = {
  apiKey: fromEnv.apiKey || hardCoded.apiKey,
  authDomain: fromEnv.authDomain || hardCoded.authDomain,
  projectId: fromEnv.projectId || hardCoded.projectId,
  storageBucket: fromEnv.storageBucket || hardCoded.storageBucket,
  messagingSenderId: fromEnv.messagingSenderId || hardCoded.messagingSenderId,
  appId: fromEnv.appId || hardCoded.appId,
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
)
