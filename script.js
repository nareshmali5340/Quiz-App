const QUESTION_TIME = 15;
const BEST_SCORE_KEY = "quiz-best-score";

const baseQuestions = [
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Earth", "Mars", "Venus", "Jupiter"],
    answer: "Mars",
    explanation:
      "Mars looks red because iron oxide dust covers much of its surface.",
  },
  {
    question: "What is the capital of Japan?",
    options: ["Seoul", "Kyoto", "Tokyo", "Osaka"],
    answer: "Tokyo",
    explanation:
      "Tokyo is Japan's capital and one of the largest metropolitan areas in the world.",
  },
  {
    question: "Which language runs in the browser?",
    options: ["Python", "JavaScript", "C++", "Java"],
    answer: "JavaScript",
    explanation:
      "JavaScript is the standard language executed by browsers for interactive web pages.",
  },
  {
    question: "How many continents are there on Earth?",
    options: ["5", "6", "7", "8"],
    answer: "7",
    explanation:
      "There are seven continents: Africa, Antarctica, Asia, Europe, North America, Oceania, and South America.",
  },
  {
    question: "What does HTML stand for?",
    options: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "Hyper Transfer Markup Language",
      "Home Tool Markup Language",
    ],
    answer: "HyperText Markup Language",
    explanation:
      "HTML structures the content of web pages with elements such as headings, paragraphs, and links.",
  },
];

const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options");
const feedbackBox = document.getElementById("feedback");
const actionButton = document.getElementById("action-button");
const restartButton = document.getElementById("restart-button");
const currentStep = document.getElementById("current-step");
const totalSteps = document.getElementById("total-steps");
const liveScore = document.getElementById("live-score");
const bestScore = document.getElementById("best-score");
const timerValue = document.getElementById("timer-value");
const progressBar = document.getElementById("progress-bar");
const resultTitle = document.getElementById("result-title");
const resultCopy = document.getElementById("result-copy");
const resultStats = document.getElementById("result-stats");
const reviewList = document.getElementById("review-list");

let quizQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedOptionIndex = null;
let locked = false;
let timeLeft = QUESTION_TIME;
let timerId = null;
let answers = [];
let storedBestScore = Number(localStorage.getItem(BEST_SCORE_KEY) || 0);

function shuffleArray(values) {
  const shuffled = [...values];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function buildQuizQuestions() {
  return shuffleArray(baseQuestions).map((question) => {
    const shuffledOptions = shuffleArray(question.options);

    return {
      ...question,
      options: shuffledOptions,
      answerIndex: shuffledOptions.indexOf(question.answer),
    };
  });
}

function clearTimer() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function updateTopBar() {
  currentStep.textContent = String(currentQuestionIndex + 1);
  totalSteps.textContent = String(quizQuestions.length);
  liveScore.textContent = String(score);
  bestScore.textContent = String(storedBestScore);
  timerValue.textContent = String(timeLeft);
  timerValue.parentElement.classList.toggle("timer-warning", timeLeft <= 5);
  progressBar.style.width = `${(currentQuestionIndex / quizQuestions.length) * 100}%`;
}

function getFeedbackText(question) {
  const correctAnswer = question.options[question.answerIndex];

  if (!locked) {
    return "Pick an answer before the timer runs out.";
  }

  if (selectedOptionIndex === null) {
    return `Time's up. The correct answer was ${correctAnswer}. ${question.explanation}`;
  }

  if (selectedOptionIndex === question.answerIndex) {
    return `Correct. ${question.explanation}`;
  }

  return `Not quite. The correct answer was ${correctAnswer}. ${question.explanation}`;
}

function renderQuestion() {
  const question = quizQuestions[currentQuestionIndex];

  updateTopBar();
  questionText.textContent = question.question;
  actionButton.textContent =
    currentQuestionIndex === quizQuestions.length - 1 ? "Finish" : "Next";
  actionButton.disabled = !locked;
  feedbackBox.textContent = getFeedbackText(question);
  feedbackBox.dataset.state = locked
    ? selectedOptionIndex === null
      ? "timeout"
      : selectedOptionIndex === question.answerIndex
        ? "correct"
        : "incorrect"
    : "idle";

  optionsContainer.innerHTML = "";

  question.options.forEach((option, index) => {
    const optionButton = document.createElement("button");
    optionButton.type = "button";
    optionButton.className = "option-button";
    optionButton.setAttribute("role", "listitem");
    optionButton.setAttribute(
      "aria-pressed",
      String(selectedOptionIndex === index),
    );
    optionButton.disabled = locked;
    optionButton.innerHTML = `<span class="option-index">${String.fromCharCode(65 + index)}</span><span>${option}</span>`;

    if (selectedOptionIndex === index) {
      optionButton.classList.add("is-selected");
    }

    if (locked) {
      if (index === question.answerIndex) {
        optionButton.classList.add("is-correct");
      }

      if (
        selectedOptionIndex === index &&
        selectedOptionIndex !== question.answerIndex
      ) {
        optionButton.classList.add("is-wrong", "is-selected");
      }
    }

    optionButton.addEventListener("click", () => {
      if (locked) {
        return;
      }

      selectedOptionIndex = index;
      locked = true;
      clearTimer();

      const questionSnapshot = quizQuestions[currentQuestionIndex];
      const isCorrect = selectedOptionIndex === questionSnapshot.answerIndex;

      if (isCorrect) {
        score += 1;
      }

      answers[currentQuestionIndex] = {
        question: questionSnapshot.question,
        selectedIndex: selectedOptionIndex,
        correctIndex: questionSnapshot.answerIndex,
        options: [...questionSnapshot.options],
        explanation: questionSnapshot.explanation,
        timedOut: false,
        isCorrect,
      };

      renderQuestion();
    });

    optionsContainer.appendChild(optionButton);
  });
}

function recordTimeoutAnswer() {
  const question = quizQuestions[currentQuestionIndex];

  answers[currentQuestionIndex] = {
    question: question.question,
    selectedIndex: null,
    correctIndex: question.answerIndex,
    options: [...question.options],
    explanation: question.explanation,
    timedOut: true,
    isCorrect: false,
  };
}

function handleTimeout() {
  if (locked) {
    return;
  }

  locked = true;
  selectedOptionIndex = null;
  clearTimer();
  recordTimeoutAnswer();
  renderQuestion();
}

function startQuestion() {
  clearTimer();
  selectedOptionIndex = null;
  locked = false;
  timeLeft = QUESTION_TIME;
  renderQuestion();

  timerId = window.setInterval(() => {
    timeLeft -= 1;
    timerValue.textContent = String(timeLeft);

    if (timeLeft <= 5) {
      timerValue.parentElement.classList.add("timer-warning");
    } else {
      timerValue.parentElement.classList.remove("timer-warning");
    }

    if (timeLeft <= 0) {
      handleTimeout();
    }
  }, 1000);
}

function buildResultStats(total) {
  const percentage = Math.round((score / total) * 100);

  return `
    <article class="result-stat">
      <span class="result-stat-value">${score}</span>
      <span class="result-stat-label">Correct</span>
    </article>
    <article class="result-stat">
      <span class="result-stat-value">${percentage}%</span>
      <span class="result-stat-label">Accuracy</span>
    </article>
    <article class="result-stat">
      <span class="result-stat-value">${storedBestScore}</span>
      <span class="result-stat-label">Best score</span>
    </article>
  `;
}

function buildReviewItem(answer, index) {
  const statusLabel = answer.isCorrect
    ? "Correct"
    : answer.timedOut
      ? "Timed out"
      : "Missed";
  const statusClass = answer.isCorrect
    ? "review-item-correct"
    : "review-item-incorrect";
  const selectedAnswer =
    answer.selectedIndex === null
      ? "No answer selected"
      : answer.options[answer.selectedIndex];
  const correctAnswer = answer.options[answer.correctIndex];

  return `
    <article class="review-item ${statusClass}">
      <div class="review-item-top">
        <span>Q${index + 1}</span>
        <span class="review-badge">${statusLabel}</span>
      </div>
      <h5>${answer.question}</h5>
      <p><strong>Your answer:</strong> ${selectedAnswer}</p>
      <p><strong>Correct answer:</strong> ${correctAnswer}</p>
      <p class="review-explanation">${answer.explanation}</p>
    </article>
  `;
}

function showResult() {
  clearTimer();
  quizScreen.classList.add("screen-hidden");
  resultScreen.classList.remove("screen-hidden");

  const total = quizQuestions.length;
  const percentage = Math.round((score / total) * 100);

  if (score > storedBestScore) {
    storedBestScore = score;
    localStorage.setItem(BEST_SCORE_KEY, String(storedBestScore));
  }

  bestScore.textContent = String(storedBestScore);
  resultTitle.textContent = `You scored ${score} out of ${total}.`;
  resultCopy.textContent =
    percentage === 100
      ? "Perfect score. Every answer was correct."
      : percentage >= 75
        ? "Strong performance. You handled most of the quiz well."
        : percentage >= 50
          ? "Solid result. Review the missed questions and try again."
          : "This run was tough, but the review below shows exactly where to improve.";
  resultStats.innerHTML = buildResultStats(total);
  reviewList.innerHTML = answers
    .map((answer, index) => buildReviewItem(answer, index))
    .join("");
  progressBar.style.width = "100%";
}

function handleNext() {
  if (!locked) {
    return;
  }

  if (currentQuestionIndex === quizQuestions.length - 1) {
    showResult();
    return;
  }

  currentQuestionIndex += 1;
  startQuestion();
}

function restartQuiz() {
  quizQuestions = buildQuizQuestions();
  currentQuestionIndex = 0;
  score = 0;
  selectedOptionIndex = null;
  locked = false;
  timeLeft = QUESTION_TIME;
  answers = new Array(quizQuestions.length);

  resultScreen.classList.add("screen-hidden");
  quizScreen.classList.remove("screen-hidden");
  startQuestion();
}

actionButton.addEventListener("click", handleNext);
restartButton.addEventListener("click", restartQuiz);

quizQuestions = buildQuizQuestions();
answers = new Array(quizQuestions.length);
bestScore.textContent = String(storedBestScore);
startQuestion();
