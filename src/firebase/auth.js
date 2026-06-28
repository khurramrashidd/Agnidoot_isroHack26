import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { auth, provider, isFirebaseConfigured } from './firebase'

export function watchAuth(callback) {
  if (!isFirebaseConfigured) {
    callback(null)
    return () => {}
  }
  return onAuthStateChanged(auth, callback)
}

export async function signInGoogle() {
  if (!isFirebaseConfigured) {
    throw new Error('firebase-not-configured')
  }
  const res = await signInWithPopup(auth, provider)
  return res.user
}

export async function signOutUser() {
  if (isFirebaseConfigured) await signOut(auth)
}
