// js/signup.js
import { auth } from "./firebase-config.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const form = document.getElementById('signup-form');
const errEl = document.getElementById('signupError');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errEl.textContent = '';
  const email = document.getElementById('su-email').value.trim();
  const pass = document.getElementById('su-password').value;
  try {
    await createUserWithEmailAndPassword(auth, email, pass);
    alert('Account created — please login');
    window.location.href = 'login.html';
  } catch (err) {
    errEl.textContent = err.message;
  }
});
