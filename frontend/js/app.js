// js/app.js
import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection, getDocs, addDoc, Timestamp, doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let QUESTIONS = [];

const intro = document.getElementById('intro');
const quiz = document.getElementById('quiz');
const result = document.getElementById('result');
const startBtn = document.getElementById('startBtn');
const submitBtn = document.getElementById('submitBtn');
const restartBtn = document.getElementById('restartBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');

function createQuestionCard(q, idx) {
  const wrap = document.createElement('div');
  wrap.className = 'quiz-card';

  const title = document.createElement('div');
  title.className = 'question';
  title.innerHTML = `<strong>${idx+1}. ${q.question}</strong>`;

  const opts = document.createElement('div');
  opts.className = 'options';

  (q.options || []).forEach((text, i) => {
    if (!text || text.trim() === '') return;
    const label = document.createElement('label');
    label.className = 'option';
    label.innerHTML = `<input type="radio" name="${q._id}" value="${i}"> ${text}`;
    opts.appendChild(label);
  });

  wrap.appendChild(title);
  wrap.appendChild(opts);
  return wrap;
}

function getSelectedAnswers() {
  const answers = {};
  document.querySelectorAll('.quiz-card').forEach(card => {
    const radios = card.querySelectorAll('input[type=radio]');
    const name = radios[0]?.name;
    if (!name) return;
    const checked = card.querySelector('input[type=radio]:checked');
    answers[name] = checked ? Number(checked.value) : null;
  });
  return answers;
}

async function loadQuestionsFromFirestore() {
  const qcol = collection(db, 'questions');
  const snapshot = await getDocs(qcol);
  QUESTIONS = [];
  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    QUESTIONS.push({ _id: docSnap.id, ...data });
  });
}

async function renderQuestions() {
  const container = document.getElementById('questionsContainer');
  container.innerHTML = '';
  QUESTIONS.forEach((q, idx) => container.appendChild(createQuestionCard(q, idx)));
  submitBtn.classList.remove('hidden'); // show submit only after render
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = 'login.html';
    return;
  }
  // user is logged in; pre-load questions so when they click Start quiz is ready
  await loadQuestionsFromFirestore();
});

startBtn.addEventListener('click', async () => {
  intro.classList.add('hidden');
  quiz.classList.remove('hidden');
  await renderQuestions();
});

// Restart just reloads the page to reset UI
restartBtn.addEventListener('click', () => location.reload());

submitBtn.addEventListener('click', async () => {
  const answers = getSelectedAnswers();
  const anyNull = Object.values(answers).some(v => v === null);
  if (anyNull) {
    if (!confirm('Some questions are unanswered. Submit anyway?')) return;
  }

  let score = 0;
  const details = [];

  for (const q of QUESTIONS) {
    const chosen = answers[q._id];
    const correctIdx = q.answer;
    const isCorrect = String(chosen) === String(correctIdx);
    if (isCorrect) score++;
    details.push({ id: q._id, chosen, correctIdx, isCorrect });
  }

  const attempt = {
    uid: auth.currentUser.uid,
    name: (userName.value.trim() || auth.currentUser.email),
    timestamp: Timestamp.now(),
    total: QUESTIONS.length,
    score,
    details
  };

  // Save attempt
  await addDoc(collection(db, 'attempts'), attempt);

  quiz.classList.add('hidden');
  result.classList.remove('hidden');
  document.getElementById('scoreText').innerText = `You scored ${score} out of ${QUESTIONS.length}`;
  const detailList = document.getElementById('detailList');
  detailList.innerHTML = '';
  details.forEach(d => {
    const el = document.createElement('div');
    el.style.padding = '8px 0';
    el.innerText = `${d.id} — ${d.isCorrect ? '✅ Correct' : '❌ Incorrect'} (your: ${d.chosen}, correct: ${d.correctIdx})`;
    detailList.appendChild(el);
  });
});

// play again -> reload
playAgainBtn.addEventListener('click', () => location.reload());

// logout button on result screen
logoutBtn.addEventListener('click', async () => {
  await signOut(auth);
  window.location.href = 'login.html';
});
