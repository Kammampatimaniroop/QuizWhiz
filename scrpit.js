// script.js
(function() {
  // ---------- QUIZ DATA ----------
  const questions = [
    {
      question: "What does PHP stand for?",
      options: ["Personal Home Page", "PHP: Hypertext Preprocessor", "Preprocessor Hypertext", "Public Hosting Protocol"],
      correct: 1
    },
    {
      question: "Which of these is NOT a JavaScript data type?",
      options: ["String", "Number", "Boolean", "Float"],
      correct: 3
    },
    {
      question: "What is the correct way to include a CSS file in HTML?",
      options: ['<link rel="stylesheet" href="style.css">', '<style src="style.css">', '<css import="style.css">', '<script href="style.css">'],
      correct: 0
    },
    {
      question: "Inside which HTML element do we put the JavaScript?",
      options: ["<js>", "<scripting>", "<script>", "<javascript>"],
      correct: 2
    },
    {
      question: "Which PHP function is used to start a session?",
      options: ["session_start()", "start_session()", "begin_session()", "session_begin()"],
      correct: 0
    }
  ];

  const TOTAL_QUESTIONS = questions.length;
  const TIME_PER_QUESTION = 30; // seconds

  // ---------- STATE ----------
  let currentIndex = 0;
  let userAnswers = new Array(TOTAL_QUESTIONS).fill(null);
  let score = 0;
  let timerInterval = null;
  let timeLeft = TIME_PER_QUESTION;
  let questionAnswered = false;
  let quizFinished = false;

  // Leaderboard (static example – in a real app would be server-side)
  let leaderboard = [
    { name: "Alex", score: 5 },
    { name: "Jordan", score: 4 },
    { name: "Taylor", score: 3 },
    { name: "Sam", score: 3 },
    { name: "Riley", score: 2 }
  ];

  // ---------- DOM ELEMENTS ----------
  const timerDisplay = document.getElementById('timerDisplay');
  const questionCounter = document.getElementById('questionCounter');
  const scoreLive = document.getElementById('scoreLive');
  const progressFill = document.getElementById('progressFill');
  const questionText = document.getElementById('questionText');
  const optionsGrid = document.getElementById('optionsGrid');
  const nextBtn = document.getElementById('nextBtn');
  const restartBtn = document.getElementById('restartBtn');
  const feedbackMsg = document.getElementById('feedbackMsg');
  const finalScoreEl = document.getElementById('finalScore');
  const leaderboardList = document.getElementById('leaderboardList');

  // ---------- HELPER FUNCTIONS ----------
  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimer() {
    stopTimer();
    timeLeft = TIME_PER_QUESTION;
    timerDisplay.textContent = timeLeft;
    timerDisplay.style.color = '#d4f2ff';

    timerInterval = setInterval(() => {
      timeLeft--;
      timerDisplay.textContent = timeLeft;

      if (timeLeft <= 5) {
        timerDisplay.style.color = '#ffb3b3';
      } else {
        timerDisplay.style.color = '#d4f2ff';
      }

      if (timeLeft <= 0) {
        stopTimer();
        if (!questionAnswered && !quizFinished) {
          handleTimeout();
        }
      }
    }, 1000);
  }

  function handleTimeout() {
    if (questionAnswered || quizFinished) return;
    questionAnswered = true;
    userAnswers[currentIndex] = null;
    highlightCorrectAnswer();
    disableOptions();
    nextBtn.disabled = false;
    feedbackMsg.textContent = '⏰ Time\'s up! Correct answer highlighted.';
    updateLiveScore();
  }

  function highlightCorrectAnswer() {
    const correctIdx = questions[currentIndex].correct;
    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach((btn, idx) => {
      if (idx === correctIdx) {
        btn.classList.add('correct');
      }
    });
  }

  function disableOptions() {
    document.querySelectorAll('.option-btn').forEach(btn => {
      btn.disabled = true;
    });
  }

  function enableOptions() {
    document.querySelectorAll('.option-btn').forEach(btn => {
      btn.disabled = false;
    });
  }

  function updateLiveScore() {
    scoreLive.textContent = `Score: ${score}`;
  }

  function computeScore() {
    let s = 0;
    userAnswers.forEach((ans, idx) => {
      if (ans !== null && ans === questions[idx].correct) {
        s++;
      }
    });
    return s;
  }

  function renderLeaderboard() {
    const sorted = [...leaderboard].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    leaderboardList.innerHTML = sorted.map((entry, i) => {
      const rank = i + 1;
      return `<li>
        <span class="rank">${rank}</span>
        <span class="player-name">${entry.name}</span>
        <span class="player-score">${entry.score}/${TOTAL_QUESTIONS}</span>
      </li>`;
    }).join('');
  }

  function updateLeaderboardWithUser() {
    if (score > 0) {
      leaderboard = leaderboard.filter(entry => entry.name !== "You");
      leaderboard.push({ name: "You", score: score });
      if (leaderboard.length > 8) {
        leaderboard.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
        leaderboard = leaderboard.slice(0, 8);
      }
      renderLeaderboard();
    } else {
      leaderboard = leaderboard.filter(entry => entry.name !== "You");
      renderLeaderboard();
    }
  }

  function finishQuiz() {
    quizFinished = true;
    stopTimer();
    score = computeScore();
    updateLiveScore();
    finalScoreEl.innerHTML = `${score}<span>/${TOTAL_QUESTIONS}</span>`;
    disableOptions();
    updateLeaderboardWithUser();
    feedbackMsg.textContent = '✅ Quiz completed! See your score and leaderboard.';
    nextBtn.disabled = true;
    progressFill.style.width = '100%';
    questionCounter.textContent = `Question ${TOTAL_QUESTIONS} of ${TOTAL_QUESTIONS}`;
  }

  function loadQuestion() {
    const q = questions[currentIndex];
    questionText.textContent = q.question;

    optionsGrid.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.classList.add('option-btn');
      btn.innerHTML = `<i class="fas fa-circle"></i> ${opt}`;
      btn.dataset.index = idx;
      btn.addEventListener('click', () => selectOption(idx));
      optionsGrid.appendChild(btn);
    });

    questionAnswered = false;
    enableOptions();

    questionCounter.textContent = `Question ${currentIndex + 1} of ${TOTAL_QUESTIONS}`;
    const progressPercent = (currentIndex / TOTAL_QUESTIONS) * 100;
    progressFill.style.width = `${progressPercent}%`;

    feedbackMsg.textContent = '';
    nextBtn.disabled = true;

    stopTimer();
    startTimer();
    updateLiveScore();
  }

  function selectOption(selectedIdx) {
    if (questionAnswered || quizFinished) return;

    questionAnswered = true;
    stopTimer();

    const correctIdx = questions[currentIndex].correct;
    const isCorrect = (selectedIdx === correctIdx);

    userAnswers[currentIndex] = selectedIdx;

    if (isCorrect) {
      score++;
      updateLiveScore();
    }

    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === selectedIdx) {
        btn.classList.add(isCorrect ? 'correct' : 'wrong');
      }
      if (idx === correctIdx) {
        btn.classList.add('correct');
      }
    });

    feedbackMsg.textContent = isCorrect ? '✅ Correct!' : '❌ Incorrect. The correct answer is highlighted.';
    nextBtn.disabled = false;
  }

  function onNext() {
    if (quizFinished) return;
    if (!questionAnswered) return;

    if (currentIndex === TOTAL_QUESTIONS - 1) {
      finishQuiz();
      return;
    }

    currentIndex++;
    loadQuestion();
  }

  function restartQuiz() {
    stopTimer();
    currentIndex = 0;
    userAnswers = new Array(TOTAL_QUESTIONS).fill(null);
    score = 0;
    questionAnswered = false;
    quizFinished = false;
    timeLeft = TIME_PER_QUESTION;

    updateLiveScore();
    finalScoreEl.innerHTML = `0<span>/${TOTAL_QUESTIONS}</span>`;
    feedbackMsg.textContent = '';
    nextBtn.disabled = true;

    leaderboard = leaderboard.filter(entry => entry.name !== "You");
    renderLeaderboard();

    progressFill.style.width = '0%';
    loadQuestion();
  }

  // Initial setup
  renderLeaderboard();
  loadQuestion();

  // Event listeners
  nextBtn.addEventListener('click', onNext);
  restartBtn.addEventListener('click', restartQuiz);

  window.addEventListener('beforeunload', () => {
    stopTimer();
  });
})();