import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAqb1nqSVZiSq3RyJgT4jneiYBelCwUy7M",
  authDomain: "smartcook-proyecto.firebaseapp.com",
  projectId: "smartcook-proyecto",
  storageBucket: "smartcook-proyecto.firebasestorage.app",
  messagingSenderId: "1001161887044",
  appId: "1:1001161887044:web:e7f686337c7e0b137e1b11"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };