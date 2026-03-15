const STORAGE_KEY = "study-cards-v1";

const defaultCards = [
  {
    id: crypto.randomUUID(),
    topic: "Структуры данных",
    question: "Какая структура подходит для принципа LIFO и где её применяют?",
    answer: "Стек (stack): последнее добавленное значение извлекается первым. Применяют для undo, рекурсии, парсинга.",
  },
  {
    id: crypto.randomUUID(),
    topic: "Алгоритмы",
    question: "Что означает сложность O(log n) и какой алгоритм часто имеет такую сложность?",
    answer: "Время растёт логарифмически от размера входа. Классический пример — бинарный поиск.",
  },
];

const form = document.getElementById("card-form");
const cardsGrid = document.getElementById("cards-grid");
const clearAllButton = document.getElementById("clear-all");
const dialog = document.getElementById("card-dialog");
const dialogTopic = document.getElementById("dialog-topic");
const dialogQuestion = document.getElementById("dialog-question");
const dialogAnswer = document.getElementById("dialog-answer");
const showAnswerButton = document.getElementById("show-answer");
const closeDialogButton = document.getElementById("close-dialog");
const deleteCardButton = document.getElementById("delete-card");
const emptyStateTemplate = document.getElementById("empty-state-template");

let cards = loadCards();
let selectedCardId = null;

renderCards();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const topic = formData.get("topic").toString().trim();
  const question = formData.get("question").toString().trim();
  const answer = formData.get("answer").toString().trim();

  if (!topic || !question || !answer) {
    return;
  }

  cards.unshift({
    id: crypto.randomUUID(),
    topic,
    question,
    answer,
  });

  saveCards();
  renderCards();
  form.reset();
});

clearAllButton.addEventListener("click", () => {
  if (cards.length === 0) {
    return;
  }

  const shouldDelete = window.confirm("Удалить все карточки?");
  if (!shouldDelete) {
    return;
  }

  cards = [];
  saveCards();
  renderCards();
  if (dialog.open) {
    dialog.close();
  }
});

showAnswerButton.addEventListener("click", () => {
  dialogAnswer.hidden = false;
  showAnswerButton.hidden = true;
});

closeDialogButton.addEventListener("click", () => {
  dialog.close();
});

deleteCardButton.addEventListener("click", () => {
  if (!selectedCardId) {
    return;
  }

  cards = cards.filter((card) => card.id !== selectedCardId);
  saveCards();
  renderCards();
  dialog.close();
});

function renderCards() {
  cardsGrid.innerHTML = "";

  if (cards.length === 0) {
    cardsGrid.append(emptyStateTemplate.content.cloneNode(true));
    return;
  }

  for (const card of cards) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "topic-card";
    button.innerHTML = `
      <h3>${escapeHtml(card.topic)}</h3>
      <p>Нажмите, чтобы открыть вопрос и ответ</p>
    `;

    button.addEventListener("click", () => {
      openCard(card.id);
    });

    cardsGrid.append(button);
  }
}

function openCard(cardId) {
  const card = cards.find((item) => item.id === cardId);
  if (!card) {
    return;
  }

  selectedCardId = card.id;
  dialogTopic.textContent = card.topic;
  dialogQuestion.textContent = card.question;
  dialogAnswer.textContent = card.answer;
  dialogAnswer.hidden = true;
  showAnswerButton.hidden = false;

  dialog.showModal();
}

function loadCards() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return [...defaultCards];
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return [...defaultCards];
    }

    return parsed;
  } catch {
    return [...defaultCards];
  }
}

function saveCards() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
