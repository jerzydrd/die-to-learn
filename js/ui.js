import { bgm, jumpSound, dieSound } from "./assets.js";
import { getCurrentWord } from "./vocab.js";

export const roundEl = document.getElementById("round");
export const heartsEl = document.getElementById("hearts");

const modal = document.getElementById("questionModal");
const qTitle = document.getElementById("qTitle");
const qPrompt = document.getElementById("qPrompt");
const qAnswer = document.getElementById("qAnswer");
const qSubmit = document.getElementById("qSubmit");
const qFeedback = document.getElementById("qFeedback");
const soundToggle = document.getElementById("soundToggle");

export let soundEnabled = true;

export function initUI() {
  const saved = localStorage.getItem("mute");
  soundEnabled = saved !== "1";

  applySound();
  updateSoundIcon();

  soundToggle.onclick = () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem("mute", soundEnabled ? "0" : "1");
    applySound();
    updateSoundIcon();
  };

  document.addEventListener(
    "click",
    () => {
      if (bgm.paused) bgm.play().catch(() => {});
    },
    { once: true }
  );
}

function updateSoundIcon() {
  soundToggle.src = soundEnabled
    ? "assets/sound_on.png"
    : "assets/sound_off.png";
}

function applySound() {
  const vol = soundEnabled ? 1 : 0;
  bgm.volume = vol;
  jumpSound.volume = vol;
  dieSound.volume = vol;
}

export function updateHud(round, deaths) {
  roundEl.textContent = `Round: ${round} / 10`;

  heartsEl.innerHTML = "";
  const heartsLeft = 3 - deaths;

  for (let i = 0; i < 3; i++) {
    const h = document.createElement("img");
    h.src = "assets/heart.png";
    h.style.width = "28px";
    h.style.marginRight = "4px";
    h.style.transition = "transform 0.3s, opacity 0.3s";

    if (i >= heartsLeft) {
      h.style.transform = "scale(0)";
      h.style.opacity = "0";
    }

    heartsEl.appendChild(h);
  }
}

export function isModalOpen() {
  return modal.style.visibility === "visible";
}

function showModal() {
  modal.style.visibility = "visible";
  modal.style.opacity = "1";
}

function hideModal() {
  modal.style.opacity = "0";
  setTimeout(() => (modal.style.visibility = "hidden"), 200);
}

export function showMemorize(onDone) {
  const pair = getCurrentWord();

  qTitle.textContent = "Memorize this word";
  qPrompt.textContent = `${pair.pl} — ${pair.en}`;
  qAnswer.style.display = "none";
  qSubmit.style.display = "none";
  qFeedback.textContent = "";

  showModal();

  setTimeout(() => {
    hideModal();
    onDone();
  }, 3000);
}

export function showQuiz(onCorrect) {
  const pair = getCurrentWord();

  qTitle.textContent = "Type the English word";
  qPrompt.textContent = `Word: "${pair.pl}"`;
  qAnswer.style.display = "block";
  qSubmit.style.display = "block";
  qAnswer.value = "";
  qFeedback.textContent = "";

  showModal();

  function submit() {
    if (qAnswer.value.trim().toLowerCase() === pair.en.toLowerCase()) {
      qFeedback.style.color = "lime";
      qFeedback.textContent = "Correct!";
      setTimeout(() => {
        hideModal();
        onCorrect();
      }, 500);
    } else {
      qFeedback.style.color = "red";
      qFeedback.textContent = "Incorrect!";
    }
  }

  qSubmit.onclick = submit;
  qAnswer.onkeydown = e => {
    if (e.key === "Enter") submit();
  };
}
