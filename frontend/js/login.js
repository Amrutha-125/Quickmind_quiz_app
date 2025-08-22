// js/login.js
import { auth } from "./firebase-config.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { db } from "./firebase-config.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.getElementById('login-form');
const errEl = document.getElementById('loginError');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errEl.textContent = '';
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    // Check admins collection for this email
    const adminsRef = collection(db, 'Admin');
    const q = query(adminsRef, where('email', '==', email));
    const snapshot = await getDocs(q);
    const isAdmin = !snapshot.empty;
    if (isAdmin) {
      window.location.href = 'dashboard.html';
    } else {
      window.location.href = 'index.html';
    }
  } catch (err) {
    errEl.textContent = err.message;
  }
});

