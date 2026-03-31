let vocab = [];
let index = 0;
let waitingForQuiz = false;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

export async function loadVocab() {
  const res = await fetch("data/vocab.json");
  vocab = await res.json();
  shuffle(vocab); // ← RANDOM ORDER
}

export function getCurrentWord() {
  return vocab[index] || null;
}

export function isQuizTurn() {
  return waitingForQuiz;
}

export function markQuizNeeded() {
  waitingForQuiz = true;
}

export function nextWord() {
  index++;
  waitingForQuiz = false;

  
  if (index >= vocab.length) {
    index = 0;
    shuffle(vocab);
  }
}
