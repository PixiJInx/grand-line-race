import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc, addDoc, updateDoc, increment, onSnapshot, query, orderBy, limit, getDocs, getDoc, where } from 'firebase/firestore'

// ⚠️ Replace with your own Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "000000000000",
  appId: "YOUR_APP_ID"
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export { db, collection, doc, setDoc, addDoc, updateDoc, increment, onSnapshot, query, orderBy, limit, getDocs, getDoc, where }
