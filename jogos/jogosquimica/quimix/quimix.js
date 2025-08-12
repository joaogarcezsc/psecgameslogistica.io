// Quimix: Laboratório Explosivo - Lógica do Jogo

// Elementos disponíveis para o jogo
const elements = {
  H: { name: "Hidrogênio", color: "#53a8b6" },
  O: { name: "Oxigênio", color: "#e94560" },
  C: { name: "Carbono", color: "#333333" },
  N: { name: "Nitrogênio", color: "#4caf50" },
  Na: { name: "Sódio", color: "#ff9800" },
  Cl: { name: "Cloro", color: "#8bc34a" },
  Ca: { name: "Cálcio", color: "#9c27b0" },
  Mg: { name: "Magnésio", color: "#2196f3" },
  Fe: { name: "Ferro", color: "#795548" },
  S: { name: "Enxofre", color: "#ffeb3b" },
  P: { name: "Fósforo", color: "#ff5722" },
  K: { name: "Potássio", color: "#673ab7" },
  Al: { name: "Alumínio", color: "#607d8b" },
};

// Fases do jogo por dificuldade
const gameLevels = {
  easy: [
    { target: "H₂O", name: "Água", elements: ["H", "O"] },
    { target: "CO₂", name: "Dióxido de Carbono", elements: ["C", "O"] },
    { target: "NaCl", name: "Cloreto de Sódio", elements: ["Na", "Cl"] },
    { target: "NH₃", name: "Amônia", elements: ["N", "H"] },
    { target: "O₂", name: "Oxigênio", elements: ["O"] },
  ],
  medium: [
    { target: "H₂SO₄", name: "Ácido Sulfúrico", elements: ["H", "S", "O"] },
    {
      target: "CaCO₃",
      name: "Carbonato de Cálcio",
      elements: ["Ca", "C", "O"],
    },
    { target: "CH₄", name: "Metano", elements: ["C", "H"] },
    { target: "MgO", name: "Óxido de Magnésio", elements: ["Mg", "O"] },
    { target: "Fe₂O₃", name: "Óxido de Ferro", elements: ["Fe", "O"] },
  ],
  hard: [
    { target: "C₆H₁₂O₆", name: "Glicose", elements: ["C", "H", "O"] },
    { target: "KNO₃", name: "Nitrato de Potássio", elements: ["K", "N", "O"] },
    {
      target: "Al₂(SO₄)₃",
      name: "Sulfato de Alumínio",
      elements: ["Al", "S", "O"],
    },
    { target: "C₂H₅OH", name: "Etanol", elements: ["C", "H", "O"] },
    { target: "H₃PO₄", name: "Ácido Fosfórico", elements: ["H", "P", "O"] },
  ],
};

// Mapeamento de fórmulas para composição correta
const formulaCompositions = {
  "H₂O": { H: 2, O: 1 },
  "CO₂": { C: 1, O: 2 },
  NaCl: { Na: 1, Cl: 1 },
  "NH₃": { N: 1, H: 3 },
  "O₂": { O: 2 },
  "H₂SO₄": { H: 2, S: 1, O: 4 },
  "CaCO₃": { Ca: 1, C: 1, O: 3 },
  "CH₄": { C: 1, H: 4 },
  MgO: { Mg: 1, O: 1 },
  "Fe₂O₃": { Fe: 2, O: 3 },
  "C₆H₁₂O₆": { C: 6, H: 12, O: 6 },
  "KNO₃": { K: 1, N: 1, O: 3 },
  "Al₂(SO₄)₃": { Al: 2, S: 3, O: 12 },
  "C₂H₅OH": { C: 2, H: 6, O: 1 },
  "H₃PO₄": { H: 3, P: 1, O: 4 },
};

// Variáveis globais do jogo
let currentDifficulty = "easy";
let currentLevelIndex = 0;
let currentCombination = {};
let gameTimer = null;
let gameTime = 0;
let gameStarted = false;

// Elementos DOM
document.addEventListener("DOMContentLoaded", function () {
  // Botões de dificuldade
  document
    .getElementById("start-easy-btn")
    .addEventListener("click", () => startGame("easy"));
  document
    .getElementById("start-medium-btn")
    .addEventListener("click", () => startGame("medium"));
  document
    .getElementById("start-hard-btn")
    .addEventListener("click", () => startGame("hard"));

  // Botões de controle do jogo
  document
    .getElementById("check-btn")
    .addEventListener("click", checkCombination);
  document
    .getElementById("clear-btn")
    .addEventListener("click", clearCombination);
  document.getElementById("quit-game-btn").addEventListener("click", quitGame);

  // Botões da tela final
  document
    .getElementById("play-again-quimix-btn")
    .addEventListener("click", () => showScreen("start-screen"));
  document
    .getElementById("back-to-chemistry-btn")
    .addEventListener("click", () => (window.location.href = "../quimica.html"));

  // Botão para salvar pontuação (se implementarmos ranking)
  if (document.getElementById("save-score-btn")) {
    document
      .getElementById("save-score-btn")
      .addEventListener("click", saveScore);
  }
});

// Iniciar o jogo com a dificuldade selecionada
function startGame(difficulty) {
  currentDifficulty = difficulty;
  currentLevelIndex = 0;
  currentCombination = {};
  gameTime = 0;
  gameStarted = true;

  // Mostrar tela do jogo
  showScreen("game-screen");

  // Iniciar o cronômetro
  startTimer();

  // Atualizar barra de progresso inicial
  updateProgressBar();

  // Carregar o primeiro nível
  loadLevel();
}

// Carregar um nível
function loadLevel() {
  // Atualizar barra de progresso para o nível atual
  updateProgressBar();

  // Verificar se ainda há níveis
  if (currentLevelIndex >= gameLevels[currentDifficulty].length) {
    endGame();
    return;
  }

  const level = gameLevels[currentDifficulty][currentLevelIndex];

  // Atualizar o alvo
  document.getElementById("target-molecule").textContent = level.target;

  // Limpar combinação atual
  clearCombination();

  // Gerar botões de elementos
  generateElementButtons(level.elements);

  // Mostrar nome da substância apenas no modo fácil
  if (currentDifficulty === "easy") {
    document
      .getElementById("target-molecule")
      .setAttribute("title", level.name);
  } else {
    document.getElementById("target-molecule").removeAttribute("title");
  }
}

// Gerar botões de elementos
function generateElementButtons(elementsList) {
  const container = document.getElementById("element-buttons");
  container.innerHTML = "";

  // Adicionar elementos disponíveis para o nível
  elementsList.forEach((symbol) => {
    const button = document.createElement("button");
    button.className = "element-btn";
    button.textContent = symbol;
    button.style.borderColor = elements[symbol].color;

    // Adicionar tooltip com nome do elemento apenas no modo fácil e médio
    if (currentDifficulty !== "hard") {
      button.setAttribute("title", elements[symbol].name);
    }

    button.addEventListener("click", () => addElement(symbol));
    container.appendChild(button);
  });
}

// Adicionar elemento à combinação atual
function addElement(symbol) {
  // Atualizar objeto de combinação
  if (currentCombination[symbol]) {
    currentCombination[symbol]++;
  } else {
    currentCombination[symbol] = 1;
  }

  // Atualizar visualização
  updateCombinationDisplay();
}

// Atualizar a exibição da combinação atual
function updateCombinationDisplay() {
  const container = document.getElementById("current-combination");
  container.innerHTML = "";

  // Criar elementos visuais para cada elemento na combinação
  Object.keys(currentCombination).forEach((symbol) => {
    const count = currentCombination[symbol];

    // Adicionar cada instância do elemento
    for (let i = 0; i < count; i++) {
      const elementDiv = document.createElement("div");
      elementDiv.className = "element-btn added";
      elementDiv.textContent = symbol;
      elementDiv.style.backgroundColor = elements[symbol].color;
      container.appendChild(elementDiv);
    }
  });
}

// Verificar se a combinação está correta
function checkCombination() {
  const level = gameLevels[currentDifficulty][currentLevelIndex];
  const targetFormula = level.target;
  const correctComposition = formulaCompositions[targetFormula];

  // Comparar a combinação atual com a composição correta
  let isCorrect = true;

  // Verificar se todos os elementos necessários estão presentes nas quantidades corretas
  Object.keys(correctComposition).forEach((element) => {
    if (
      !currentCombination[element] ||
      currentCombination[element] !== correctComposition[element]
    ) {
      isCorrect = false;
    }
  });

  // Verificar se não há elementos extras
  Object.keys(currentCombination).forEach((element) => {
    if (!correctComposition[element]) {
      isCorrect = false;
    }
  });

  // Mostrar feedback
  const feedbackElement = document.getElementById("feedback-message");

  if (isCorrect) {
    feedbackElement.textContent = "Reação Completa!";
    feedbackElement.className = "feedback success";

    // Avançar para o próximo nível após um breve delay
    setTimeout(() => {
      currentLevelIndex++;
      loadLevel(); // loadLevel agora chama updateProgressBar
    }, 1500);
  } else {
    feedbackElement.textContent = "Reação Instável! Tente de novo.";
    feedbackElement.className = "feedback error";

    // Limpar o feedback após um tempo
    setTimeout(() => {
      feedbackElement.textContent = "";
      feedbackElement.className = "feedback";
    }, 2000);
  }
}

// Limpar a combinação atual
function clearCombination() {
  currentCombination = {};
  updateCombinationDisplay();

  // Limpar feedback
  const feedbackElement = document.getElementById("feedback-message");
  feedbackElement.textContent = "";
  feedbackElement.className = "feedback";
}

// Iniciar o cronômetro
function startTimer() {
  // Limpar timer anterior se existir
  if (gameTimer) {
    clearInterval(gameTimer);
  }

  gameTime = 0;
  updateTimerDisplay();

  // Atualizar a cada segundo
  gameTimer = setInterval(() => {
    gameTime++;
    updateTimerDisplay();
  }, 1000);
}

// Atualizar exibição do cronômetro
function updateTimerDisplay() {
  document.getElementById("timer-display").textContent = `${gameTime}s`;
}

// **NOVA FUNÇÃO:** Atualizar a barra de progresso
function updateProgressBar() {
  const totalLevels = gameLevels[currentDifficulty].length;
  const levelsSolved = currentLevelIndex; // Index começa em 0, representa níveis concluídos
  const progressPercentage =
    totalLevels > 0 ? (levelsSolved / totalLevels) * 100 : 0;

  const progressBarFill = document.querySelector(".progress-fill");
  const levelsSolvedSpan = document.getElementById("levels-solved");
  const totalLevelsSpan = document.getElementById("total-levels");
  const difficultyDisplay = document.getElementById("difficulty-display");

  if (progressBarFill) {
    progressBarFill.style.width = `${progressPercentage}%`;
  }
  if (levelsSolvedSpan) {
    levelsSolvedSpan.textContent = levelsSolved;
  }
  if (totalLevelsSpan) {
    totalLevelsSpan.textContent = totalLevels;
  }
  if (difficultyDisplay) {
    // Capitaliza a primeira letra da dificuldade (ex: Easy, Medium, Hard)
    difficultyDisplay.textContent =
      currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1);
  }
}

// Finalizar o jogo
function endGame() {
  // Parar o cronômetro
  clearInterval(gameTimer);

  // Atualizar tempo final e dificuldade final
  document.getElementById("final-game-time").textContent = `${gameTime}s`;
  document.getElementById("final-difficulty").textContent =
    currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1);

  // Mostrar tela final
  showScreen("end-screen");
  // Poderia adicionar lógica de ranking aqui
}

// Desistir do jogo
function quitGame() {
  // Parar o cronômetro
  clearInterval(gameTimer);

  // Voltar para a tela inicial
  showScreen("start-screen");
}

// Alternar entre telas
function showScreen(screenId) {
  // Esconder todas as telas
  document.querySelectorAll(".game-screen").forEach((screen) => {
    screen.classList.remove("active");
  });

  // Mostrar a tela desejada
  document.getElementById(screenId).classList.add("active");

  // Se voltando para a tela inicial, parar o cronômetro
  if (screenId === "start-screen" && gameTimer) {
    clearInterval(gameTimer);
  }
}

// Função para salvar pontuação (se implementarmos ranking)
function saveScore() {
  // Implementação futura se necessário
  console.log("Pontuação salva!");
}
