// Memória dos Habitats - PSEC Games (Versão Simplificada)

document.addEventListener("DOMContentLoaded", () => {
  // --- Configurações e Dados ---
  const config = {
    pairsPerDifficulty: { easy: 4, medium: 6, hard: 8 },
    flipBackDelay: 1000, // ms
    localStorageKey: "memoriaHabitatsHighScores_v1",
  };

  // Dados dos animais e habitats (usando SVGs simples para visualização rápida)
  const habitatData = {
    // Animais
    monkey: {
      name: "Macaco",
      img: createSVGDataURL(
        "M14,17H12V9H10V7H12V3H14V7H16V9H14V17M6,11A2,2 0 0,1 4,9A2,2 0 0,1 6,7A2,2 0 0,1 8,9A2,2 0 0,1 6,11M6,5A4,4 0 0,0 2,9A4,4 0 0,0 6,13A4,4 0 0,0 10,9A4,4 0 0,0 6,5M18,11A2,2 0 0,1 16,9A2,2 0 0,1 18,7A2,2 0 0,1 20,9A2,2 0 0,1 18,11M18,5A4,4 0 0,0 14,9A4,4 0 0,0 18,13A4,4 0 0,0 22,9A4,4 0 0,0 18,5Z",
        "#795548"
      ),
    },
    fish: {
      name: "Peixe",
      img: createSVGDataURL(
        "M12,20L12.76,17C9.5,16.79 6.59,15.4 5.75,13.58C5.66,14.06 5.53,14.5 5.33,14.83C4.67,16 3.33,16 2,16C3.1,16 3.5,14.43 3.5,12.5C3.5,10.57 3.1,9 2,9C3.33,9 4.67,9 5.33,10.17C5.53,10.5 5.66,10.94 5.75,11.42C6.4,10 8.32,8.85 10.66,8.32L9,5C11,5 13,5 14.33,5.67C15.46,6.23 16.11,7.27 16.69,8.38C19.61,9.08 22,10.66 22,12.5C22,14.38 19.5,16 16.5,16.66C15.67,17.76 14.86,18.78 14.17,19.33C13.33,20 12.67,20 12,20M17,11A1,1 0 0,0 16,12A1,1 0 0,0 17,13A1,1 0 0,0 18,12A1,1 0 0,0 17,11Z",
        "#2196F3"
      ),
    },
    camel: {
      name: "Camelo",
      img: createSVGDataURL(
        "M19.5,4.5V6.5H18V4.5H19.5M9,4.5V6.5H7.5V4.5H9M3,4.5H4.5V6.5H3V4.5M3,9H4.5V11H3V9M3,13.5H4.5V15.5H3V13.5M3,18H4.5V20H3V18M7.5,9H9V11H7.5V9M7.5,13.5H9V15.5H7.5V13.5M7.5,18H9V20H7.5V18M12,9H13.5V11H12V9M12,13.5H13.5V15.5H12V13.5M12,18H13.5V20H12V18M16.5,9H18V11H16.5V9M16.5,13.5H18V15.5H16.5V13.5M16.5,18H18V20H16.5V18M21,9H22.5V11H21V9M21,13.5H22.5V15.5H21V13.5M21,18H22.5V20H21V18Z",
        "#795548"
      ),
    },
    penguin: {
      name: "Pinguim",
      img: createSVGDataURL(
        "M19,16C19,17.72 18.37,19.3 17.34,20.5C17.75,20.89 18,21.41 18,22H6C6,21.41 6.25,20.89 6.66,20.5C5.63,19.3 5,17.72 5,16H3C3,14.75 3.57,13.64 4.46,12.91L4.47,12.89C5,12.5 5.6,12 6.21,11.5C6.41,11.34 6.65,11.14 6.89,10.92L7.08,10.75C8.25,9.74 9.42,8.5 9.58,6.95C8.29,6.84 7.29,5.71 7.29,4.37C7.29,4.24 7.3,4.11 7.32,4H7.33C7.41,3.38 7.67,2.8 8.07,2.33C8.5,1.82 9.12,1.46 9.83,1.33C11.34,1.03 12.75,2.28 12.75,3.83C12.75,5.33 11.5,6.58 9.92,6.58C9.86,6.58 9.79,6.58 9.73,6.57C9.68,6.56 9.63,6.56 9.58,6.55C9.39,8.55 10.97,9.82 11.96,10.66L12.31,10.96C12.5,11.11 12.66,11.25 12.76,11.34C13.32,11.81 13.85,12.25 14.31,12.58C14.36,12.62 14.42,12.66 14.47,12.69L14.47,12.89C15.37,13.64 16,14.75 16,16H14C14,16.39 13.92,16.77 13.79,17.14C13.6,17.1 13.41,17.07 13.2,17.07C11.77,17.07 10.5,17.53 9.5,18.33C8.5,17.53 7.23,17.07 5.8,17.07C5.59,17.07 5.4,17.1 5.21,17.14C5.08,16.77 5,16.39 5,16C5,14.14 5.86,12.5 7.23,11.65C7.23,11.65 7.23,11.65 7.23,11.65C6.64,12.04 6.07,12.47 5.68,12.76L5.46,12.92C4.59,13.56 4,14.38 4,16C4,16.06 4,16.12 4,16.18C4,16.18 4,16.18 4,16.18C4,16.18 4,16.18 4,16.18C4,16.41 4.06,16.67 4.16,16.94C4.64,18.92 6.5,20.5 8.5,20.5L10,20.5L11.5,20.5C13.5,20.5 15.36,18.92 15.84,16.94C15.94,16.67 16,16.41 16,16.18C16,16.18 16,16.18 16,16.18C16,16.18 16,16.18 16,16.18C16,16.12 16,16.06 16,16C16,14.38 15.41,13.56 14.54,12.92L14.32,12.76C13.93,12.47 13.36,12.04 12.77,11.65C12.77,11.65 12.77,11.65 12.77,11.65C14.14,12.5 15,14.14 15,16H19M9.25,4C9.25,4.28 9.47,4.5 9.75,4.5C10.03,4.5 10.25,4.28 10.25,4C10.25,3.72 10.03,3.5 9.75,3.5C9.47,3.5 9.25,3.72 9.25,4Z",
        "#607D8B"
      ),
    },
    lion: {
      name: "Leão",
      img: createSVGDataURL(
        "M12,3C13.74,3 15.36,3.5 16.74,4.35C17.38,3.53 18.38,3 19.5,3A3.5,3.5 0 0,1 23,6.5C23,8 22.05,9.28 20.72,9.78C20.9,10.5 21,11.23 21,12A9,9 0 0,1 12,21A9,9 0 0,1 3,12C3,11.23 3.1,10.5 3.28,9.78C1.95,9.28 1,8 1,6.5A3.5,3.5 0 0,1 4.5,3C5.62,3 6.62,3.53 7.26,4.35C8.64,3.5 10.26,3 12,3M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5M16.19,10.3C16.55,11.63 16.08,12.91 15.15,13.16C14.22,13.42 13.03,12.54 12.67,11.21C12.31,9.87 12.79,8.59 13.71,8.34C14.64,8.09 15.83,8.96 16.19,10.3M7.81,10.3C8.17,8.96 9.36,8.09 10.29,8.34C11.21,8.59 11.69,9.87 11.33,11.21C10.97,12.54 9.78,13.42 8.85,13.16C7.93,12.91 7.46,11.63 7.81,10.3M12,14C12.6,14 13.13,14.19 13.5,14.5L12.5,16.5H11.5L10.5,14.5C10.87,14.19 11.4,14 12,14Z",
        "#FF9800"
      ),
    },
    eagle: {
      name: "Águia",
      img: createSVGDataURL(
        "M22,9C22,10.1 21.1,11 20,11H19.74C19.9,11.54 20,12.12 20,12.72C20,13.33 19.9,13.93 19.73,14.5H20C21.1,14.5 22,15.4 22,16.5C22,17.6 21.1,18.5 20,18.5H13.5V19.92C14.96,20.58 16,22.12 16,23.9C16,24.4 15.04,24.7 14.5,24.4C13.7,23.97 12.75,23.75 11.75,23.75C10.75,23.75 9.8,23.97 9,24.4C8.5,24.7 7.5,24.4 7.5,23.9C7.5,22.12 8.54,20.58 10,19.92V18.5H3.5C2.4,18.5 1.5,17.6 1.5,16.5C1.5,15.4 2.4,14.5 3.5,14.5H3.77C3.6,13.93 3.5,13.33 3.5,12.72C3.5,12.12 3.6,11.54 3.76,11H3.5C2.4,11 1.5,10.1 1.5,9C1.5,7.9 2.4,7 3.5,7H9.25L12.5,2.75L15.75,7H20C21.1,7 22,7.9 22,9Z",
        "#795548"
      ),
    },
    turtle: {
      name: "Tartaruga",
      img: createSVGDataURL(
        "M19.5,5.5V1.5H18V5.5H19.5M10.5,2V5.5H13.5V2H10.5M4.5,2V5.5H7.5V2H4.5M2,22H22V19.5H2V22M2,16H22V13.5H2V16M2,9.5H22V7H2V9.5Z",
        "#4CAF50"
      ),
    },
    snake: {
      name: "Serpente",
      img: createSVGDataURL(
        "M19.5,4.5V6.5H18V4.5H19.5M9,4.5V6.5H7.5V4.5H9M3,4.5H4.5V6.5H3V4.5M3,9H4.5V11H3V9M3,13.5H4.5V15.5H3V13.5M3,18H4.5V20H3V18M7.5,9H9V11H7.5V9M7.5,13.5H9V15.5H7.5V13.5M7.5,18H9V20H7.5V18M12,9H13.5V11H12V9M12,13.5H13.5V15.5H12V13.5M12,18H13.5V20H12V18M16.5,9H18V11H16.5V9M16.5,13.5H18V15.5H16.5V13.5M16.5,18H18V20H16.5V18M21,9H22.5V11H21V9M21,13.5H22.5V15.5H21V13.5M21,18H22.5V20H21V18Z",
        "#4CAF50"
      ),
    },

    // Habitats
    forest: {
      name: "Floresta",
      img: createSVGDataURL(
        "M12,3L1,9L12,15L21,10.09V17H23V9M5,13.18V17.18L12,21L19,17.18V13.18L12,17L5,13.18Z",
        "#4CAF50"
      ),
    },
    ocean: {
      name: "Oceano",
      img: createSVGDataURL(
        "M8.67,5.84L7.22,4.39C8.96,3.5 10.97,3 13,3A11,11 0 0,1 24,14H22A9,9 0 0,0 13,5C11.4,5 9.83,5.39 8.67,5.84M13,7A7,7 0 0,0 6,14H4A9,9 0 0,1 13,5V7M13,9A5,5 0 0,0 8,14H6A7,7 0 0,1 13,7V9M13,11A3,3 0 0,0 10,14H8A5,5 0 0,1 13,9V11M13,13A1,1 0 0,0 12,14H10A3,3 0 0,1 13,11V13M1.5,13V14H2.5V20H3.5V14H4.5V13H1.5Z",
        "#2196F3"
      ),
    },
    desert: {
      name: "Deserto",
      img: createSVGDataURL(
        "M2,3H22V13H18V21H16V13H8V21H6V13H2V3M4,5V11H20V5H4Z",
        "#FFC107"
      ),
    },
    arctic: {
      name: "Ártico",
      img: createSVGDataURL(
        "M22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2A10,10 0 0,1 22,12M17,12A5,5 0 0,0 12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12Z",
        "#B3E5FC"
      ),
    },
    savanna: {
      name: "Savana",
      img: createSVGDataURL(
        "M3,13A9,9 0 0,0 12,22A9,9 0 0,0 21,13A9,9 0 0,0 12,4C7,4 3,7.03 3,13M12,8A3.5,3.5 0 0,1 15.5,11.5A3.5,3.5 0 0,1 12,15A3.5,3.5 0 0,1 8.5,11.5A3.5,3.5 0 0,1 12,8Z",
        "#FFA000"
      ),
    },
    mountain: {
      name: "Montanha",
      img: createSVGDataURL(
        "M14,10H19.5L14,4.5V10M5,3H15L21,9V19A2,2 0 0,1 19,21H5C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3M5,5V19H19V12H12V5H5Z",
        "#795548"
      ),
    },
    jungle: {
      name: "Selva",
      img: createSVGDataURL(
        "M12,3L1,9L12,15L21,10.09V17H23V9M5,13.18V17.18L12,21L19,17.18V13.18L12,17L5,13.18Z",
        "#2E7D32"
      ),
    },
    cave: {
      name: "Caverna",
      img: createSVGDataURL(
        "M10,2V4.26L12,5L14,4.26V2H10M6,7.8V4H8V7.27L6,7.8M16,7.8L14,7.27V4H16V7.8M16.5,13.06C17,13.28 17.17,13.04 17.16,12.67C17.15,12.29 16.97,12 16.5,11.79C16.03,11.57 15.33,11.79 15.33,11.79C15.33,11.79 16,12.85 16.5,13.06M8.33,11.79C8.33,11.79 7.63,11.57 7.16,11.79C6.69,12 6.51,12.29 6.5,12.67C6.5,13.04 6.66,13.28 7.16,13.06C7.66,12.85 8.33,11.79 8.33,11.79M15.17,9.79C15.17,9.79 14.47,9.6 14,9.82C13.53,10.04 13.34,10.33 13.34,10.71C13.33,11.08 13.5,11.29 14,11.07C14.5,10.85 15.17,9.79 15.17,9.79M9.83,9.79C9.83,9.79 10.5,10.85 11,11.07C11.5,11.29 11.67,11.08 11.66,10.71C11.66,10.33 11.47,10.04 11,9.82C10.53,9.6 9.83,9.79 9.83,9.79M11,7.29C11,7.29 10.33,8.35 10.67,8.56C11,8.78 11.17,8.73 11.16,8.36C11.16,7.98 11,7.57 11,7.29M13,7.29C13,7.57 12.84,7.98 12.84,8.36C12.83,8.73 13,8.78 13.33,8.56C13.67,8.35 13,7.29 13,7.29M16,21H8A2,2 0 0,1 6,19V16H18V19A2,2 0 0,1 16,21Z",
        "#607D8B"
      ),
    },
  };

  // Pares Animal-Habitat
  const animalHabitatPairs = [
    { animal: "monkey", habitat: "jungle" },
    { animal: "fish", habitat: "ocean" },
    { animal: "camel", habitat: "desert" },
    { animal: "penguin", habitat: "arctic" },
    { animal: "lion", habitat: "savanna" },
    { animal: "eagle", habitat: "mountain" },
    { animal: "turtle", habitat: "ocean" },
    { animal: "snake", habitat: "cave" },
  ];

  // --- Estado do Jogo ---
  let state = {
    difficulty: "medium",
    cards: [], // Array de objetos representando as cartas no tabuleiro
    flippedCards: [], // Cartas atualmente viradas (máx 2)
    matchedPairs: 0,
    totalPairs: 0,
    moves: 0,
    timer: 0,
    timerInterval: null,
    isGameActive: false,
    highScores: loadHighScores(),
  };

  // --- Elementos DOM ---
  const screens = {
    start: document.getElementById("start-screen"),
    game: document.getElementById("game-screen"),
    pause: document.getElementById("pause-screen"),
    gameOver: document.getElementById("game-over-screen"),
  };
  const difficultyButtons = document.querySelectorAll(".difficulty-btn");
  const startGameBtn = document.getElementById("start-game-btn");
  const memoryBoard = document.getElementById("memory-board");
  const timerDisplay = document.getElementById("timer");
  const movesDisplay = document.getElementById("moves-count");
  const pairsFoundDisplay = document.getElementById("pairs-found");
  const totalPairsDisplay = document.getElementById("total-pairs");
  const pauseBtn = document.getElementById("pause-btn");
  const resumeBtn = document.getElementById("resume-btn");
  const restartPauseBtn = document.getElementById("restart-pause-btn");
  const exitPauseBtn = document.getElementById("exit-pause-btn");
  const gameOverMsg = document.getElementById("game-over-message");
  const finalTime = document.getElementById("final-time");
  const finalMoves = document.getElementById("final-moves");
  const finalDifficulty = document.getElementById("final-difficulty");
  const highscoreDifficulty = document.getElementById("highscore-difficulty");
  const highScoresTableBody = document.querySelector(
    "#high-scores-table tbody"
  );
  const playAgainBtn = document.getElementById("play-again-btn");
  const changeSettingsBtn = document.getElementById("change-settings-btn");
  const exitGameOverBtn = document.getElementById("exit-game-over-btn");
  const boardContainer = document.getElementById("memory-board-container");

  // --- Funções Auxiliares ---
  function createSVGDataURL(pathData, fillColor) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${fillColor}" d="${pathData}" /></svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function showScreen(screenId) {
    Object.values(screens).forEach((screen) =>
      screen.classList.remove("active")
    );
    screens[screenId].classList.add("active");
  }

  // --- Lógica do Jogo ---
  function selectDifficulty(event) {
    difficultyButtons.forEach((btn) => btn.classList.remove("selected"));
    event.target.classList.add("selected");
    state.difficulty = event.target.dataset.difficulty;
  }

  function startGame() {
    resetGameState();
    state.totalPairs = config.pairsPerDifficulty[state.difficulty];

    // Selecionar pares para o jogo
    const availablePairs = [...animalHabitatPairs];
    if (availablePairs.length < state.totalPairs) {
      console.error(
        `Pares insuficientes para a dificuldade ${state.difficulty}`
      );
      state.totalPairs = availablePairs.length;
      if (state.totalPairs === 0) return; // Não pode iniciar
    }
    const selectedPairs = shuffleArray([...availablePairs]).slice(
      0,
      state.totalPairs
    );

    // Criar dados das cartas
    state.cards = [];
    selectedPairs.forEach((pair, index) => {
      if (habitatData[pair.animal] && habitatData[pair.habitat]) {
        state.cards.push({
          id: `animal-${index}`,
          key: pair.animal,
          pairId: index,
          type: "animal",
        });
        state.cards.push({
          id: `habitat-${index}`,
          key: pair.habitat,
          pairId: index,
          type: "habitat",
        });
      } else {
        console.warn(
          `Dados não encontrados para o par ${pair.animal}-${pair.habitat}`
        );
        // Reduzir o total de pares se um animal ou habitat não for encontrado
        state.totalPairs = Math.max(0, state.totalPairs - 1);
      }
    });

    // Se não houver pares válidos suficientes após a verificação
    if (state.cards.length !== state.totalPairs * 2 && state.totalPairs > 0) {
      console.warn(
        `Ajustando total de pares para ${
          state.cards.length / 2
        } devido a dados ausentes.`
      );
      state.totalPairs = state.cards.length / 2;
    }

    if (state.totalPairs === 0) {
      memoryBoard.innerHTML = `<p style="color: red; text-align: center; grid-column: 1 / -1;">
                 Erro: Não foi possível carregar o jogo para estas configurações.
                 </p>`;
      showScreen("game");
      return;
    }

    state.cards = shuffleArray(state.cards);
    renderBoard();
    updateGameStats();
    showScreen("game");
    startTimer();
    state.isGameActive = true;
  }

  function resetGameState() {
    state.cards = [];
    state.flippedCards = [];
    state.matchedPairs = 0;
    state.moves = 0;
    state.timer = 0;
    state.isGameActive = false;
    stopTimer();
    memoryBoard.innerHTML = ""; // Limpa tabuleiro
  }

  function renderBoard() {
    memoryBoard.innerHTML = ""; // Limpa antes de renderizar
    memoryBoard.className = `difficulty-${state.difficulty}`; // Aplica classe de dificuldade
    state.cards.forEach((cardData) => {
      const cardElement = document.createElement("div");
      cardElement.classList.add("memory-card");
      cardElement.dataset.id = cardData.id;
      cardElement.dataset.pairId = cardData.pairId;
      cardElement.dataset.key = cardData.key;

      const cardInner = document.createElement("div");
      cardInner.classList.add("card-inner");

      const cardBack = document.createElement("div");
      cardBack.classList.add("card-back");

      const cardFront = document.createElement("div");
      cardFront.classList.add("card-front");
      const data = habitatData[cardData.key];
      if (data) {
        const img = document.createElement("div");
        img.classList.add("card-image");
        img.style.backgroundImage = `url("${data.img}")`;
        const title = document.createElement("span");
        title.classList.add("card-title");
        title.textContent = data.name;
        cardFront.appendChild(img);
        cardFront.appendChild(title);
      } else {
        cardFront.textContent = cardData.key; // Fallback
      }

      cardInner.appendChild(cardBack);
      cardInner.appendChild(cardFront);
      cardElement.appendChild(cardInner);

      cardElement.addEventListener("click", handleCardClick);
      memoryBoard.appendChild(cardElement);
    });
  }

  function handleCardClick(event) {
    if (!state.isGameActive || state.flippedCards.length >= 2) return;

    const clickedCard = event.currentTarget;
    if (
      clickedCard.classList.contains("flipped") ||
      clickedCard.classList.contains("matched")
    )
      return;

    flipCard(clickedCard);
    state.flippedCards.push(clickedCard);

    if (state.flippedCards.length === 2) {
      state.moves++;
      updateGameStats();
      checkForMatch();
    }
  }

  function flipCard(cardElement) {
    cardElement.classList.add("flipped");
  }

  function checkForMatch() {
    const [card1, card2] = state.flippedCards;
    const pairId1 = card1.dataset.pairId;
    const pairId2 = card2.dataset.pairId;

    if (pairId1 === pairId2) {
      // Match!
      card1.classList.add("matched");
      card2.classList.add("matched");
      state.matchedPairs++;
      state.flippedCards = [];
      updateGameStats();

      if (state.matchedPairs === state.totalPairs) {
        endGame(true); // Ganhou
      }
    } else {
      // No match
      setTimeout(() => {
        card1.classList.remove("flipped");
        card2.classList.remove("flipped");
        state.flippedCards = [];
      }, config.flipBackDelay);
    }
  }

  function updateGameStats() {
    timerDisplay.textContent = formatTime(state.timer);
    movesDisplay.textContent = state.moves;
    pairsFoundDisplay.textContent = state.matchedPairs;
    totalPairsDisplay.textContent = state.totalPairs;
  }

  function startTimer() {
    stopTimer(); // Garante que não haja timers duplicados
    state.timerInterval = setInterval(() => {
      if (state.isGameActive) {
        state.timer++;
        updateGameStats();
      }
    }, 1000);
  }

  function stopTimer() {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }

  function pauseGame() {
    if (!state.isGameActive) return;
    state.isGameActive = false;
    // Não para o timer aqui, apenas a flag
    showScreen("pause");
  }

  function resumeGame() {
    if (state.isGameActive) return;
    state.isGameActive = true;
    showScreen("game");
    // Timer continua de onde parou
  }

  function restartGame() {
    stopTimer();
    startGame(); // Reinicia com as mesmas configurações
  }

  function exitGame() {
    resetGameState();
    showScreen("start");
  }

  function endGame(isWin) {
    state.isGameActive = false;
    stopTimer();
    if (isWin) {
      gameOverMsg.textContent = "Você encontrou todos os pares!";
      saveHighScore();
    } else {
      gameOverMsg.textContent = "Jogo encerrado.";
    }
    displayFinalStats();
    displayHighScores();
    showScreen("gameOver");
  }

  function displayFinalStats() {
    finalTime.textContent = formatTime(state.timer);
    finalMoves.textContent = state.moves;
    finalDifficulty.textContent =
      state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1);
  }

  // --- High Scores ---
  function loadHighScores() {
    try {
      const scores = localStorage.getItem(config.localStorageKey);
      return scores ? JSON.parse(scores) : { easy: [], medium: [], hard: [] };
    } catch (e) {
      console.error("Erro ao carregar high scores:", e);
      return { easy: [], medium: [], hard: [] };
    }
  }

  function saveHighScore() {
    const scoreData = {
      moves: state.moves,
      time: state.timer,
      timestamp: Date.now(),
    };
    const difficultyScores = state.highScores[state.difficulty] || [];
    difficultyScores.push(scoreData);
    // Ordena: menos jogadas primeiro, depois menos tempo
    difficultyScores.sort((a, b) => {
      if (a.moves !== b.moves) return a.moves - b.moves;
      return a.time - b.time;
    });
    // Mantém apenas os top 5
    state.highScores[state.difficulty] = difficultyScores.slice(0, 5);

    try {
      localStorage.setItem(
        config.localStorageKey,
        JSON.stringify(state.highScores)
      );
    } catch (e) {
      console.error("Erro ao salvar high scores:", e);
    }
  }

  function displayHighScores() {
    highscoreDifficulty.textContent =
      state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1);
    highScoresTableBody.innerHTML = ""; // Limpa tabela
    const scores = state.highScores[state.difficulty] || [];
    if (scores.length === 0) {
      highScoresTableBody.innerHTML = `<tr><td colspan="3">Nenhum recorde ainda!</td></tr>`;
      return;
    }
    scores.forEach((score, index) => {
      const row = highScoresTableBody.insertRow();
      row.insertCell().textContent = index + 1;
      row.insertCell().textContent = score.moves;
      row.insertCell().textContent = formatTime(score.time);
    });
  }

  // --- Event Listeners ---
  difficultyButtons.forEach((btn) =>
    btn.addEventListener("click", selectDifficulty)
  );
  startGameBtn.addEventListener("click", startGame);
  pauseBtn.addEventListener("click", pauseGame);
  resumeBtn.addEventListener("click", resumeGame);
  restartPauseBtn.addEventListener("click", restartGame);
  exitPauseBtn.addEventListener("click", exitGame);
  playAgainBtn.addEventListener("click", restartGame); // Joga de novo com mesmas configs
  changeSettingsBtn.addEventListener("click", exitGame); // Volta para tela inicial
  exitGameOverBtn.addEventListener("click", () => {
    window.location.href = "biologia.html";
  }); // Volta para biologia

  // --- Inicialização ---
  showScreen("start"); // Mostra tela inicial ao carregar
});
