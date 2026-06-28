import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'

const LS_CAT = 'agnidoot.catalogue.v1'
const MAX = 40

function lsLoad() {
  try {
    return JSON.parse(localStorage.getItem(LS_CAT) || '[]')
  } catch {
    return []
  }
}
function lsSave(list) {
  try {
    localStorage.setItem(LS_CAT, JSON.stringify(list.slice(0, MAX)))
  } catch {
    /* ignore quota */
  }
}

/** Load the most recent flare entries (cloud if signed in, else local). */
export async function loadCatalogue(uid) {
  if (isFirebaseConfigured && uid) {
    try {
      const q = query(
        collection(db, 'users', uid, 'flares'),
        orderBy('ts', 'desc'),
        limit(MAX)
      )
      const snap = await getDocs(q)
      return snap.docs.map((d) => d.data())
    } catch (e) {
      console.warn('Firestore read failed, using local cache', e)
      return lsLoad()
    }
  }
  return lsLoad()
}

/** Persist one flare entry. Returns true if written to cloud. */
export async function addFlare(uid, entry) {
  if (isFirebaseConfigured && uid) {
    try {
      await addDoc(collection(db, 'users', uid, 'flares'), entry)
      return true
    } catch (e) {
      console.warn('Firestore write failed, falling back to local', e)
    }
  }
  const list = lsLoad()
  list.unshift(entry)
  lsSave(list)
  return false
}
