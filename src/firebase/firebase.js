import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { firebaseConfig, isFirebaseConfigured } from './config'

let app = null
let auth = null
let db = null
let provider = null

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
  provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
}

export { app, auth, db, provider, isFirebaseConfigured }
