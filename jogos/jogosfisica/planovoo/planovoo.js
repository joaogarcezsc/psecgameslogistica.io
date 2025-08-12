/**
 * Plano de Voo - Jogo educacional sobre vetores
 * PSEC Games - Física
 *
 * Este jogo ensina conceitos de vetores através de uma simulação de rotas de voo
 * onde o jogador precisa calcular e traçar vetores de deslocamento.
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Configurações e Constantes ---
  const config = {
    difficultyLevels: {
      easy: { levels: 5, showWind: false, windHint: true },
      medium: { levels: 7, showWind: true, windHint: true },
      hard: { levels: 10, showWind: true, windHint: false },
    },
    canvasUpdateInterval: 30, // ms
    planeAnimationDuration: 2000, // ms
    localStorageKey: "planoVooHighScores_v1",
  };

  // --- Estado do Jogo ---
  const state = {
    difficulty: "easy",
    gameMode: "practice", // "practice" ou "learning"
    currentLevel: 1,
    score: 0,
    timer: 0,
    timerInterval: null,
    isGameActive: false,
    isAnimating: false,
    pointA: { x: 0, y: 0 },
    pointB: { x: 0, y: 0 },
    windVector: { x: 0, y: 0 },
    userVector: { x: 0, y: 0 },
    resultVector: { x: 0, y: 0 },
    canvasContext: null,
    canvasWidth: 0,
    canvasHeight: 0,
    gridSize: 20,
    gridScale: 1,
    highScores: loadHighScores(),
  };

  // --- Elementos DOM ---
  const screens = {
    start: document.getElementById("start-screen"),
    tutorial: document.getElementById("tutorial-screen"),
    game: document.getElementById("game-screen"),
    pause: document.getElementById("pause-screen"),
    gameOver: document.getElementById("game-over-screen"),
    feedback: document.getElementById("feedback-screen"),
  };

  const difficultyButtons = document.querySelectorAll(".difficulty-btn");
  const modeButtons = document.querySelectorAll(".mode-btn");
  const startGameBtn = document.getElementById("start-game-btn");
  const tutorialBtn = document.getElementById("tutorial-btn");
  const backToMenuBtn = document.getElementById("back-to-menu-btn");
  const timerDisplay = document.getElementById("timer");
  const levelDisplay = document.getElementById("level-display");
  const scoreDisplay = document.getElementById("score-display");
  const pauseBtn = document.getElementById("pause-btn");
  const resumeBtn = document.getElementById("resume-btn");
  const restartPauseBtn = document.getElementById("restart-pause-btn");
  const tutorialPauseBtn = document.getElementById("tutorial-pause-btn");
  const exitPauseBtn = document.getElementById("exit-pause-btn");

  // Controles do modo prática
  const practiceControls = document.getElementById("practice-controls");
  const verifyBtn = document.getElementById("verify-btn");
  const resetBtn = document.getElementById("reset-btn");
  const vectorAngleInput = document.getElementById("vector-angle");
  const vectorMagnitudeInput = document.getElementById("vector-magnitude");
  const vectorAngleDisplay = document.getElementById("vector-angle-display");
  const vectorMagnitudeDisplay = document.getElementById(
    "vector-magnitude-display"
  );
  const vectorXDisplay = document.getElementById("vector-x-display");
  const vectorYDisplay = document.getElementById("vector-y-display");

  // Controles do modo aprendizado
  const learningControls = document.getElementById("learning-controls");
  const vectorXInput = document.getElementById("vector-x-input");
  const vectorYInput = document.getElementById("vector-y-input");
  const calculatedMagnitudeDisplay = document.getElementById(
    "calculated-magnitude-display"
  );
  const calculatedAngleDisplay = document.getElementById(
    "calculated-angle-display"
  );
  const verifyCalcBtn = document.getElementById("verify-calc-btn");
  const resetCalcBtn = document.getElementById("reset-calc-btn");

  const pointAElement = document.getElementById("point-a");
  const pointBElement = document.getElementById("point-b");
  const airplaneElement = document.getElementById("airplane");
  const canvas = document.getElementById("game-canvas");
  const pointACoordsDisplay = document.getElementById("point-a-coords");
  const pointBCoordsDisplay = document.getElementById("point-b-coords");
  const windInfoDisplay = document.getElementById("wind-info");
  const windVectorDisplay = document.getElementById("wind-vector");
  const levelDescriptionDisplay = document.getElementById("level-description");

  const feedbackSuccess = document.getElementById("feedback-success");
  const feedbackError = document.getElementById("feedback-error");
  const successExplanation = document.getElementById("success-explanation");
  const errorExplanation = document.getElementById("error-explanation");
  const nextLevelBtn = document.getElementById("next-level-btn");
  const tryAgainBtn = document.getElementById("try-again-btn");
  const finalTimeDisplay = document.getElementById("final-time");
  const finalScoreDisplay = document.getElementById("final-score");
  const finalDifficultyDisplay = document.getElementById("final-difficulty");
  const playAgainBtn = document.getElementById("play-again-btn");
  const changeSettingsBtn = document.getElementById("change-settings-btn");
  const exitGameOverBtn = document.getElementById("exit-game-over-btn");

  // --- Funções Auxiliares ---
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

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function degreesToRadians(degrees) {
    return (degrees * Math.PI) / 180;
  }

  function radiansToDegrees(radians) {
    return (radians * 180) / Math.PI;
  }

  function calculateVectorMagnitude(vector) {
    return Math.sqrt(vector.x * vector.x + vector.y * vector.y);
  }

  function calculateVectorAngle(vector) {
    let angle = Math.atan2(vector.y, vector.x);
    if (angle < 0) angle += 2 * Math.PI;
    return radiansToDegrees(angle);
  }

  function calculateVectorComponents(magnitude, angleDegrees) {
    const angleRadians = degreesToRadians(angleDegrees);
    return {
      x: magnitude * Math.cos(angleRadians),
      y: magnitude * Math.sin(angleRadians),
    };
  }

  function addVectors(v1, v2) {
    return {
      x: v1.x + v2.x,
      y: v1.y + v2.y,
    };
  }

  function subtractVectors(v1, v2) {
    return {
      x: v1.x - v2.x,
      y: v1.y - v2.y,
    };
  }

  function roundToDecimal(value, decimals) {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  function canvasToGridCoordinates(canvasX, canvasY) {
    const centerX = state.canvasWidth / 2;
    const centerY = state.canvasHeight / 2;

    const gridX = (canvasX - centerX) / state.gridSize;
    const gridY = (centerY - canvasY) / state.gridSize;

    return { x: gridX, y: gridY };
  }

  function gridToCanvasCoordinates(gridX, gridY) {
    const centerX = state.canvasWidth / 2;
    const centerY = state.canvasHeight / 2;

    const canvasX = centerX + gridX * state.gridSize;
    const canvasY = centerY - gridY * state.gridSize;

    return { x: canvasX, y: canvasY };
  }

  // --- Lógica do Jogo ---
  function selectDifficulty(event) {
    difficultyButtons.forEach((btn) => btn.classList.remove("selected"));
    event.target.classList.add("selected");
    state.difficulty = event.target.dataset.difficulty;
  }

  function selectGameMode(event) {
    modeButtons.forEach((btn) => btn.classList.remove("selected"));
    event.target.classList.add("selected");
    state.gameMode = event.target.dataset.mode;
  }

  function startGame() {
    resetGameState();
    state.isGameActive = true;
    showScreen("game");
    initCanvas();
    startTimer();
    loadLevel(1);

    // Mostrar controles apropriados com base no modo de jogo
    if (state.gameMode === "practice") {
      practiceControls.style.display = "block";
      learningControls.style.display = "none";
    } else {
      practiceControls.style.display = "none";
      learningControls.style.display = "block";
    }
  }

  function resetGameState() {
    state.currentLevel = 1;
    state.score = 0;
    state.timer = 0;
    state.isGameActive = false;
    state.isAnimating = false;
    stopTimer();
    updateGameStats();
  }

  function initCanvas() {
    state.canvasContext = canvas.getContext("2d");
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Iniciar loop de renderização
    setInterval(updateCanvas, config.canvasUpdateInterval);
  }

  function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    state.canvasWidth = canvas.width;
    state.canvasHeight = canvas.height;

    // Ajustar tamanho da grade com base no tamanho do canvas
    state.gridSize = Math.min(state.canvasWidth, state.canvasHeight) / 20;
  }

  function updateCanvas() {
    if (!state.canvasContext) return;

    const ctx = state.canvasContext;
    ctx.clearRect(0, 0, state.canvasWidth, state.canvasHeight);

    // Desenhar grade
    drawGrid(ctx);

    // Desenhar vetores
    const pointACanvas = gridToCanvasCoordinates(
      state.pointA.x,
      state.pointA.y
    );
    const pointBCanvas = gridToCanvasCoordinates(
      state.pointB.x,
      state.pointB.y
    );

    // Desenhar vetor do usuário
    if (state.userVector.x !== 0 || state.userVector.y !== 0) {
      const userVectorEnd = {
        x: pointACanvas.x + state.userVector.x * state.gridSize,
        y: pointACanvas.y - state.userVector.y * state.gridSize,
      };
      drawVector(
        ctx,
        pointACanvas.x,
        pointACanvas.y,
        userVectorEnd.x,
        userVectorEnd.y,
        "#FF9800",
        "Deslocamento"
      );
    }

    // Desenhar vetor do vento (se aplicável)
    const diffSettings = config.difficultyLevels[state.difficulty];
    if (diffSettings.showWind) {
      const windVectorEnd = {
        x: pointACanvas.x + state.windVector.x * state.gridSize,
        y: pointACanvas.y - state.windVector.y * state.gridSize,
      };
      drawVector(
        ctx,
        pointACanvas.x,
        pointACanvas.y,
        windVectorEnd.x,
        windVectorEnd.y,
        "#4CAF50",
        "Vento"
      );
    }

    // Desenhar vetor resultante (se aplicável)
    if (state.resultVector.x !== 0 || state.resultVector.y !== 0) {
      const resultVectorEnd = {
        x: pointACanvas.x + state.resultVector.x * state.gridSize,
        y: pointACanvas.y - state.resultVector.y * state.gridSize,
      };
      drawVector(
        ctx,
        pointACanvas.x,
        pointACanvas.y,
        resultVectorEnd.x,
        resultVectorEnd.y,
        "#E91E63",
        "Resultante"
      );
    }

    // Posicionar elementos HTML
    positionElements(pointACanvas, pointBCanvas);
  }

  function drawGrid(ctx) {
    const width = state.canvasWidth;
    const height = state.canvasHeight;
    const gridSize = state.gridSize;

    ctx.strokeStyle = "#DDDDDD";
    ctx.lineWidth = 0.5;

    // Linhas horizontais
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Linhas verticais
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Eixos principais
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);

    ctx.strokeStyle = "#999999";
    ctx.lineWidth = 1;

    // Eixo X
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    // Eixo Y
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // Marcações nos eixos
    ctx.fillStyle = "#666666";
    ctx.font = "10px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Marcações no eixo X
    for (let x = centerX + gridSize; x < width; x += gridSize) {
      const value = Math.round((x - centerX) / gridSize);
      ctx.fillText(value.toString(), x, centerY + 15);
    }

    for (let x = centerX - gridSize; x > 0; x -= gridSize) {
      const value = Math.round((x - centerX) / gridSize);
      ctx.fillText(value.toString(), x, centerY + 15);
    }

    // Marcações no eixo Y
    for (let y = centerY - gridSize; y > 0; y -= gridSize) {
      const value = Math.round((centerY - y) / gridSize);
      ctx.fillText(value.toString(), centerX - 15, y);
    }

    for (let y = centerY + gridSize; y < height; y += gridSize) {
      const value = Math.round((centerY - y) / gridSize);
      ctx.fillText(value.toString(), centerX - 15, y);
    }
  }

  function drawVector(ctx, startX, startY, endX, endY, color, label) {
    const headLength = 10;
    const angle = Math.atan2(endY - startY, endX - startX);

    // Linha principal
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Cabeça da seta
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - headLength * Math.cos(angle - Math.PI / 6),
      endY - headLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      endX - headLength * Math.cos(angle + Math.PI / 6),
      endY - headLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    // Rótulo
    if (label) {
      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2;
      const offsetX = 10 * Math.sin(angle);
      const offsetY = -10 * Math.cos(angle);

      ctx.font = "12px Arial";
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, midX + offsetX, midY + offsetY);
    }
  }

  function positionElements(pointACanvas, pointBCanvas) {
    // Posicionar pontos A e B
    pointAElement.style.left = pointACanvas.x - 15 + "px";
    pointAElement.style.top = pointACanvas.y - 15 + "px";

    pointBElement.style.left = pointBCanvas.x - 15 + "px";
    pointBElement.style.top = pointBCanvas.y - 15 + "px";

    // Posicionar avião (inicialmente no ponto A)
    if (!state.isAnimating) {
      airplaneElement.style.left = pointACanvas.x - 15 + "px";
      airplaneElement.style.top = pointACanvas.y - 15 + "px";

      // Rotacionar avião na direção do vetor do usuário
      if (state.userVector.x !== 0 || state.userVector.y !== 0) {
        const angle = calculateVectorAngle(state.userVector);
        airplaneElement.style.transform = `rotate(${angle}deg)`;
      }
    }
  }

  function loadLevel(levelNumber) {
    state.currentLevel = levelNumber;
    updateGameStats();

    // Gerar coordenadas para os pontos A e B
    generateLevelCoordinates();

    // Atualizar exibição das coordenadas
    pointACoordsDisplay.textContent = `${state.pointA.x}, ${state.pointA.y}`;
    pointBCoordsDisplay.textContent = `${state.pointB.x}, ${state.pointB.y}`;

    // Configurar vetor do vento com base na dificuldade
    const diffSettings = config.difficultyLevels[state.difficulty];

    if (diffSettings.showWind) {
      // Gerar vetor de vento aleatório
      const windAngle = randomInt(0, 359);
      const windMagnitude = randomInt(1, 3);
      state.windVector = calculateVectorComponents(windMagnitude, windAngle);

      // Arredondar para uma casa decimal
      state.windVector.x = roundToDecimal(state.windVector.x, 1);
      state.windVector.y = roundToDecimal(state.windVector.y, 1);

      // Exibir informações do vento
      windInfoDisplay.style.display = "block";

      if (diffSettings.windHint) {
        windVectorDisplay.textContent = `${state.windVector.x}, ${state.windVector.y}`;
      } else {
        // No nível difícil, não mostramos o vetor exato, apenas uma dica
        const windDirection = getWindDirectionDescription(windAngle);
        const windStrength = getWindStrengthDescription(windMagnitude);
        windVectorDisplay.textContent = `${windStrength} vindo do ${windDirection}`;
      }
    } else {
      // No nível fácil, não há vento
      state.windVector = { x: 0, y: 0 };
      windInfoDisplay.style.display = "none";
    }

    // Resetar vetor do usuário
    state.userVector = { x: 0, y: 0 };
    state.resultVector = { x: 0, y: 0 };

    // Resetar controles com base no modo de jogo
    if (state.gameMode === "practice") {
      vectorAngleInput.value = 0;
      vectorMagnitudeInput.value = 5;
      updateVectorControls();
    } else {
      vectorXInput.value = 0;
      vectorYInput.value = 0;
      updateVectorInputs();
    }

    // Atualizar descrição do nível
    updateLevelDescription();
  }

  function generateLevelCoordinates() {
    // Gerar coordenadas para os pontos A e B
    // Aumentar a distância entre os pontos conforme o nível aumenta
    const maxDistance = 3 + Math.floor(state.currentLevel / 2);

    // Ponto A sempre próximo à origem
    state.pointA.x = randomInt(-2, 2);
    state.pointA.y = randomInt(-2, 2);

    // Ponto B a uma distância específica
    let angle = randomInt(0, 359);
    let distance = randomInt(Math.max(3, maxDistance - 2), maxDistance);

    state.pointB.x =
      state.pointA.x + Math.round(distance * Math.cos(degreesToRadians(angle)));
    state.pointB.y =
      state.pointA.y + Math.round(distance * Math.sin(degreesToRadians(angle)));

    // Garantir que os pontos estejam dentro dos limites visíveis
    const maxCoord = 8;
    state.pointB.x = Math.max(-maxCoord, Math.min(maxCoord, state.pointB.x));
    state.pointB.y = Math.max(-maxCoord, Math.min(maxCoord, state.pointB.y));
  }

  function getWindDirectionDescription(angle) {
    const directions = [
      "leste",
      "sudeste",
      "sul",
      "sudoeste",
      "oeste",
      "noroeste",
      "norte",
      "nordeste",
    ];
    const index = Math.round(angle / 45) % 8;
    return directions[index];
  }

  function getWindStrengthDescription(magnitude) {
    if (magnitude <= 1) return "vento fraco";
    if (magnitude <= 2) return "vento moderado";
    return "vento forte";
  }

  function updateLevelDescription() {
    const diffSettings = config.difficultyLevels[state.difficulty];
    const totalLevels = diffSettings.levels;

    let description = `Nível ${state.currentLevel} de ${totalLevels}: `;

    if (state.difficulty === "easy") {
      description +=
        "Trace o vetor de deslocamento direto do ponto A até o ponto B.";
    } else if (state.difficulty === "medium") {
      description +=
        "Trace o vetor de deslocamento compensando o efeito do vento para chegar ao ponto B.";
    } else {
      description +=
        "Calcule o vetor de deslocamento necessário com base na descrição do vento para chegar ao ponto B.";
    }

    if (state.gameMode === "learning") {
      description += " Insira diretamente os componentes X e Y do vetor.";
    }

    levelDescriptionDisplay.textContent = description;
  }

  function updateVectorControls() {
    const angle = parseInt(vectorAngleInput.value);
    const magnitude = parseInt(vectorMagnitudeInput.value);

    vectorAngleDisplay.textContent = `${angle}°`;
    vectorMagnitudeDisplay.textContent = magnitude;

    // Calcular componentes do vetor
    state.userVector = calculateVectorComponents(magnitude, angle);

    // Arredondar para uma casa decimal
    state.userVector.x = roundToDecimal(state.userVector.x, 1);
    state.userVector.y = roundToDecimal(state.userVector.y, 1);

    // Atualizar exibição dos componentes
    vectorXDisplay.textContent = state.userVector.x;
    vectorYDisplay.textContent = state.userVector.y;

    // Calcular vetor resultante (usuário + vento)
    state.resultVector = addVectors(state.userVector, state.windVector);
  }

  function updateVectorInputs() {
    // Obter valores dos inputs
    const x = parseFloat(vectorXInput.value) || 0;
    const y = parseFloat(vectorYInput.value) || 0;

    // Atualizar vetor do usuário
    state.userVector = { x: roundToDecimal(x, 1), y: roundToDecimal(y, 1) };

    // Calcular e exibir magnitude e ângulo
    const magnitude = calculateVectorMagnitude(state.userVector);
    const angle = calculateVectorAngle(state.userVector);

    calculatedMagnitudeDisplay.textContent = roundToDecimal(magnitude, 1);
    calculatedAngleDisplay.textContent = `${roundToDecimal(angle, 1)}°`;

    // Calcular vetor resultante (usuário + vento)
    state.resultVector = addVectors(state.userVector, state.windVector);
  }

  function verifyVector() {
    if (state.isAnimating) return;

    // Calcular vetor necessário para ir de A a B
    const targetVector = {
      x: state.pointB.x - state.pointA.x,
      y: state.pointB.y - state.pointA.y,
    };

    // Calcular vetor que o avião seguirá (usuário + vento)
    const resultVector = state.resultVector;

    // Verificar se o vetor resultante leva ao ponto B (com margem de erro)
    const errorMargin = 0.5;
    const isCorrect =
      Math.abs(resultVector.x - targetVector.x) <= errorMargin &&
      Math.abs(resultVector.y - targetVector.y) <= errorMargin;

    // Animar o avião seguindo o vetor resultante
    animateAirplane(resultVector, isCorrect);
  }

  function animateAirplane(vector, isCorrect) {
    state.isAnimating = true;

    const pointACanvas = gridToCanvasCoordinates(
      state.pointA.x,
      state.pointA.y
    );
    const endX = vector.x * state.gridSize;
    const endY = -vector.y * state.gridSize; // Inverter Y para coordenadas de tela

    // Posicionar avião no ponto A
    airplaneElement.style.left = pointACanvas.x - 15 + "px";
    airplaneElement.style.top = pointACanvas.y - 15 + "px";

    // Calcular ângulo para rotação
    const angle = calculateVectorAngle(vector);
    airplaneElement.style.transform = `rotate(${angle}deg)`;

    // Configurar animação CSS
    airplaneElement.style.transition = `transform ${
      config.planeAnimationDuration / 1000
    }s ease, left ${config.planeAnimationDuration / 1000}s ease, top ${
      config.planeAnimationDuration / 1000
    }s ease`;

    // Iniciar animação
    setTimeout(() => {
      airplaneElement.style.left = pointACanvas.x + endX - 15 + "px";
      airplaneElement.style.top = pointACanvas.y + endY - 15 + "px";
    }, 50);

    // Após a animação, mostrar feedback
    setTimeout(() => {
      state.isAnimating = false;
      showFeedback(isCorrect, vector);
    }, config.planeAnimationDuration + 100);
  }

  function showFeedback(isCorrect, resultVector) {
    showScreen("feedback");

    // Calcular vetor necessário para ir de A a B
    const targetVector = {
      x: state.pointB.x - state.pointA.x,
      y: state.pointB.y - state.pointA.y,
    };

    // Calcular o vetor de deslocamento correto (subtraindo o vento do alvo)
    const correctDisplacementVector = subtractVectors(
      targetVector,
      state.windVector
    );

    // Calcular magnitude e ângulo dos vetores para a explicação
    const targetMagnitude = roundToDecimal(
      calculateVectorMagnitude(targetVector),
      1
    );
    const targetAngle = roundToDecimal(calculateVectorAngle(targetVector), 1);
    const windMagnitude = roundToDecimal(
      calculateVectorMagnitude(state.windVector),
      1
    );
    const windAngle = roundToDecimal(calculateVectorAngle(state.windVector), 1);
    const correctMagnitude = roundToDecimal(
      calculateVectorMagnitude(correctDisplacementVector),
      1
    );
    const correctAngle = roundToDecimal(
      calculateVectorAngle(correctDisplacementVector),
      1
    );

    if (isCorrect) {
      feedbackSuccess.style.display = "block";
      feedbackError.style.display = "none";

      // Explicação detalhada do cálculo correto
      let explanation = `<h4>Resolução Completa:</h4>`;

      // Dados do problema
      explanation += `<div class="calculation-step">
                <strong>Dados do problema:</strong><br>
                Ponto A: (${state.pointA.x}, ${state.pointA.y})<br>
                Ponto B: (${state.pointB.x}, ${state.pointB.y})
            </div>`;

      // Passo 1: Calcular o vetor alvo (de A para B)
      explanation += `<div class="calculation-step">
                <strong>Passo 1:</strong> Calcular o vetor alvo (de A para B)<br>
                Vetor AB = B - A = (${state.pointB.x}, ${state.pointB.y}) - (${state.pointA.x}, ${state.pointA.y}) = (${targetVector.x}, ${targetVector.y})<br>
                Magnitude = √(${targetVector.x}² + ${targetVector.y}²) = ${targetMagnitude}<br>
                Ângulo = ${targetAngle}°
            </div>`;

      if (state.windVector.x !== 0 || state.windVector.y !== 0) {
        // Passo 2: Identificar o vetor do vento
        explanation += `<div class="calculation-step">
                    <strong>Passo 2:</strong> Identificar o vetor do vento<br>
                    Vetor do vento = (${state.windVector.x}, ${state.windVector.y})<br>
                    Magnitude = √(${state.windVector.x}² + ${state.windVector.y}²) = ${windMagnitude}<br>
                    Ângulo = ${windAngle}°
                </div>`;

        // Passo 3: Calcular o vetor de deslocamento necessário
        explanation += `<div class="calculation-step">
                    <strong>Passo 3:</strong> Calcular o vetor de deslocamento necessário<br>
                    Deslocamento = Alvo - Vento = (${targetVector.x}, ${
          targetVector.y
        }) - (${state.windVector.x}, ${state.windVector.y}) = (${roundToDecimal(
          correctDisplacementVector.x,
          1
        )}, ${roundToDecimal(correctDisplacementVector.y, 1)})<br>
                    Magnitude = √(${roundToDecimal(
                      correctDisplacementVector.x,
                      1
                    )}² + ${roundToDecimal(
          correctDisplacementVector.y,
          1
        )}²) = ${correctMagnitude}<br>
                    Ângulo = ${correctAngle}°
                </div>`;

        // Passo 4: Verificar o resultado
        explanation += `<div class="calculation-step">
                    <strong>Passo 4:</strong> Verificar o resultado<br>
                    Resultante = Deslocamento + Vento = (${roundToDecimal(
                      correctDisplacementVector.x,
                      1
                    )}, ${roundToDecimal(correctDisplacementVector.y, 1)}) + (${
          state.windVector.x
        }, ${state.windVector.y}) = (${roundToDecimal(
          resultVector.x,
          1
        )}, ${roundToDecimal(resultVector.y, 1)})<br>
                    Este vetor resultante leva exatamente do ponto A ao ponto B!
                </div>`;
      } else {
        // Caso sem vento
        explanation += `<div class="calculation-step">
                    <strong>Passo 2:</strong> Como não há vento, o vetor de deslocamento é igual ao vetor alvo<br>
                    Deslocamento = Alvo = (${targetVector.x}, ${targetVector.y})<br>
                    Magnitude = ${targetMagnitude}<br>
                    Ângulo = ${targetAngle}°
                </div>`;
      }

      // Adicionar explicação específica para o modo de jogo
      if (state.gameMode === "practice") {
        explanation += `<div class="calculation-step">
                    <strong>No modo prática:</strong> Você configurou corretamente o ângulo e a magnitude para criar o vetor de deslocamento necessário.
                </div>`;
      } else {
        explanation += `<div class="calculation-step">
                    <strong>No modo aprendizado:</strong> Você calculou corretamente os componentes X e Y do vetor de deslocamento necessário.
                </div>`;
      }

      successExplanation.innerHTML = explanation;

      // Atualizar pontuação
      updateScore(isCorrect);
    } else {
      feedbackSuccess.style.display = "none";
      feedbackError.style.display = "block";

      // Dica detalhada para o cálculo correto
      let explanation = `<h4>Análise do Erro:</h4>`;

      // Dados do problema
      explanation += `<div class="calculation-step">
                <strong>Dados do problema:</strong><br>
                Ponto A: (${state.pointA.x}, ${state.pointA.y})<br>
                Ponto B: (${state.pointB.x}, ${state.pointB.y})
            </div>`;

      // Seu vetor resultante
      explanation += `<div class="calculation-step">
                <strong>Seu vetor resultante:</strong><br>
                (${roundToDecimal(resultVector.x, 1)}, ${roundToDecimal(
        resultVector.y,
        1
      )})<br>
                Levou o avião para: (${roundToDecimal(
                  state.pointA.x + resultVector.x,
                  1
                )}, ${roundToDecimal(state.pointA.y + resultVector.y, 1)})
            </div>`;

      // Vetor alvo correto
      explanation += `<div class="calculation-step">
                <strong>Vetor alvo correto (de A para B):</strong><br>
                (${targetVector.x}, ${targetVector.y})
            </div>`;

      if (state.windVector.x !== 0 || state.windVector.y !== 0) {
        // Dica para cálculo com vento
        explanation += `<div class="calculation-step">
                    <strong>Dica para o cálculo correto:</strong><br>
                    1. Calcule o vetor alvo: B - A = (${targetVector.x}, ${
          targetVector.y
        })<br>
                    2. Identifique o vetor do vento: (${state.windVector.x}, ${
          state.windVector.y
        })<br>
                    3. Calcule o vetor de deslocamento: Alvo - Vento = (${
                      targetVector.x
                    }, ${targetVector.y}) - (${state.windVector.x}, ${
          state.windVector.y
        }) = (${roundToDecimal(
          correctDisplacementVector.x,
          1
        )}, ${roundToDecimal(correctDisplacementVector.y, 1)})
                </div>`;
      } else {
        // Dica para cálculo sem vento
        explanation += `<div class="calculation-step">
                    <strong>Dica para o cálculo correto:</strong><br>
                    Como não há vento, o vetor de deslocamento deve ser igual ao vetor alvo: (${targetVector.x}, ${targetVector.y})
                </div>`;
      }

      // Adicionar dica específica para o modo de jogo
      if (state.gameMode === "practice") {
        explanation += `<div class="calculation-step">
                    <strong>No modo prática:</strong> Ajuste o ângulo e a magnitude para criar o vetor de deslocamento correto.
                </div>`;
      } else {
        explanation += `<div class="calculation-step">
                    <strong>No modo aprendizado:</strong> Insira os componentes X = ${roundToDecimal(
                      correctDisplacementVector.x,
                      1
                    )} e Y = ${roundToDecimal(
          correctDisplacementVector.y,
          1
        )} para o vetor de deslocamento correto.
                </div>`;
      }

      errorExplanation.innerHTML = explanation;
    }
  }

  function updateScore(isCorrect) {
    if (isCorrect) {
      // Pontuação base por nível
      let points = state.currentLevel * 10;

      // Bônus por dificuldade
      if (state.difficulty === "medium") points *= 1.5;
      if (state.difficulty === "hard") points *= 2;

      // Bônus por modo de aprendizado
      if (state.gameMode === "learning") points *= 1.2;

      state.score += Math.round(points);
      updateGameStats();
    }
  }

  function nextLevel() {
    const diffSettings = config.difficultyLevels[state.difficulty];
    const totalLevels = diffSettings.levels;

    if (state.currentLevel < totalLevels) {
      loadLevel(state.currentLevel + 1);
      showScreen("game");
    } else {
      // Jogo completo
      endGame(true);
    }
  }

  function tryAgain() {
    showScreen("game");
  }

  function resetLevel() {
    loadLevel(state.currentLevel);
  }

  function updateGameStats() {
    timerDisplay.textContent = formatTime(state.timer);
    levelDisplay.textContent = state.currentLevel;
    scoreDisplay.textContent = state.score;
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
    showScreen("pause");
  }

  function resumeGame() {
    if (state.isGameActive) return;
    state.isGameActive = true;
    showScreen("game");
  }

  function restartGame() {
    stopTimer();
    startGame(); // Reinicia com as mesmas configurações
  }

  function exitGame() {
    resetGameState();
    showScreen("start");
  }

  function showTutorial() {
    showScreen("tutorial");
  }

  function endGame(isCompleted) {
    state.isGameActive = false;
    stopTimer();

    if (isCompleted) {
      saveHighScore();
    }

    displayFinalStats();
    showScreen("gameOver");
  }

  function displayFinalStats() {
    finalTimeDisplay.textContent = formatTime(state.timer);
    finalScoreDisplay.textContent = state.score;
    finalDifficultyDisplay.textContent =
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
      score: state.score,
      time: state.timer,
      timestamp: Date.now(),
    };

    const difficultyScores = state.highScores[state.difficulty] || [];
    difficultyScores.push(scoreData);

    // Ordenar por pontuação (maior primeiro)
    difficultyScores.sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      return a.time - b.time; // Em caso de empate, menor tempo ganha
    });

    // Manter apenas os top 5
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

  // --- Event Listeners ---
  difficultyButtons.forEach((btn) =>
    btn.addEventListener("click", selectDifficulty)
  );
  modeButtons.forEach((btn) => btn.addEventListener("click", selectGameMode));
  startGameBtn.addEventListener("click", startGame);
  tutorialBtn.addEventListener("click", showTutorial);
  backToMenuBtn.addEventListener("click", exitGame);
  pauseBtn.addEventListener("click", pauseGame);
  resumeBtn.addEventListener("click", resumeGame);
  restartPauseBtn.addEventListener("click", restartGame);
  tutorialPauseBtn.addEventListener("click", showTutorial);
  exitPauseBtn.addEventListener("click", exitGame);

  // Controles do modo prática
  verifyBtn.addEventListener("click", verifyVector);
  resetBtn.addEventListener("click", resetLevel);
  vectorAngleInput.addEventListener("input", updateVectorControls);
  vectorMagnitudeInput.addEventListener("input", updateVectorControls);

  // Controles do modo aprendizado
  verifyCalcBtn.addEventListener("click", verifyVector);
  resetCalcBtn.addEventListener("click", resetLevel);
  vectorXInput.addEventListener("input", updateVectorInputs);
  vectorYInput.addEventListener("input", updateVectorInputs);

  nextLevelBtn.addEventListener("click", nextLevel);
  tryAgainBtn.addEventListener("click", tryAgain);
  playAgainBtn.addEventListener("click", restartGame);
  changeSettingsBtn.addEventListener("click", exitGame);
  exitGameOverBtn.addEventListener("click", () => {
    window.location.href = "fisica.html";
  });

  // --- Inicialização ---
  showScreen("start"); // Mostra tela inicial ao carregar
});
