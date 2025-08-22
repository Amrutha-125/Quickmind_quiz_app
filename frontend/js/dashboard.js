// js/dashboard.js
import { auth, db } from "./firebase-config.js";
import {
  collection, getDocs, addDoc, doc, deleteDoc, updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const qForm = document.getElementById('questionForm');
const qId = document.getElementById('qId');
const qText = document.getElementById('qText');
const opt0 = document.getElementById('opt0');
const opt1 = document.getElementById('opt1');
const opt2 = document.getElementById('opt2');
const opt3 = document.getElementById('opt3');
const answerIdx = document.getElementById('answerIdx');
const questionsList = document.getElementById('questionsList');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const logoutBtn = document.getElementById('logoutBtn');
const searchQ = document.getElementById('searchQ');

let ALL_QUESTIONS = [];

async function isAdminEmail(email) {
  const adminsSnap = await getDocs(collection(db, 'Admin'));
  let found = false;
  adminsSnap.forEach(d => {
    if (d.data().email === email) found = true;
  });
  return found;
}

onAuthStateChanged(auth, async (user) => {
  if (!user) return window.location.href = 'login.html';
  const allowed = await isAdminEmail(user.email);
  if (!allowed) return alert('Not an admin') || (window.location.href = 'index.html');
  loadQuestions();
});

logoutBtn.addEventListener('click', async () => {
  await signOut(auth);
  window.location.href = 'login.html';
});

async function loadQuestions() {
  questionsList.innerHTML = 'Loading...';
  const snapshot = await getDocs(collection(db, 'questions'));
  ALL_QUESTIONS = [];
  snapshot.forEach(s => ALL_QUESTIONS.push({ id: s.id, ...s.data() }));
  renderList(ALL_QUESTIONS);
}

function renderList(list) {
  questionsList.innerHTML = '';
  if (!list.length) {
    questionsList.innerHTML = '<p>No questions yet.</p>';
    return;
  }
  list.forEach(q => {
    const node = document.createElement('div');
    node.className = 'quiz-card';
    node.innerHTML = `
      <strong>${q.question}</strong>
      <div style="margin-top:8px">
        <small>Options: ${q.options.map((o,i)=>`[${i}] ${o}`).join(' | ')}</small>
      </div>
      <div style="margin-top:8px;display:flex;gap:8px">
        <button class="btn" data-id="${q.id}" data-action="edit">Edit</button>
        <button class="btn ghost" data-id="${q.id}" data-action="delete">Delete</button>
      </div>
    `;
    questionsList.appendChild(node);
  });
  // attach handlers
  questionsList.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === 'edit') {
        const q = ALL_QUESTIONS.find(x => x.id === id);
        qId.value = q.id;
        qText.value = q.question;
        opt0.value = q.options[0] || '';
        opt1.value = q.options[1] || '';
        opt2.value = q.options[2] || '';
        opt3.value = q.options[3] || '';
        answerIdx.value = q.answer;
        window.scrollTo({top:0,behavior:'smooth'});
      } else {
        if (!confirm('Delete question?')) return;
        await deleteDoc(doc(db, 'questions', id));
        loadQuestions();
      }
    });
  });
}

qForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    question: qText.value.trim(),
    options: [opt0.value.trim(), opt1.value.trim(), opt2.value.trim(), opt3.value.trim()],
    answer: Number(answerIdx.value)
  };
  if (qId.value) {
    // update
    await updateDoc(doc(db, 'questions', qId.value), payload);
  } else {
    await addDoc(collection(db, 'questions'), payload);
  }
  qForm.reset();
  qId.value = '';
  loadQuestions();
});

clearBtn.addEventListener('click', () => {
  qForm.reset();
  qId.value = '';
});

searchQ.addEventListener('input', () => {
  const term = searchQ.value.trim().toLowerCase();
  renderList(ALL_QUESTIONS.filter(q => q.question.toLowerCase().includes(term)));
});
