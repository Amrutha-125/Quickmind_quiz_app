// js/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDr9VhdQQWv1dT61R0AtIUad20Ih6tvrKs",
  authDomain: "quizapp-edce0.firebaseapp.com",
  projectId: "quizapp-edce0",
  storageBucket: "quizapp-edce0.firebasestorage.app",
  messagingSenderId: "1074183847745",
  appId: "1:1074183847745:web:3f70415ae6c37bdd1eebc0",
  measurementId: "G-591SJJ8R7S"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
