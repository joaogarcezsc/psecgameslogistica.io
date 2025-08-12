// Pseckart - Jogo educativo sobre MU e MUV (Versão Top-Down - Canvas Nativo)
// Desenvolvido para PSEC Games

// --- Variáveis Globais do Jogo ---
let gameState = "start"; // start, playing, paused, gameover
let currentScreen = "start"; // start, instructions, ranking, game, pause, gameover

// Canvas e Contexto
let canvas = null;
let ctx = null;
let canvasWidth = 0;
let canvasHeight = 0;

// Loop de Animação
let animationFrameId = null;
let lastTimestamp = 0;

// Estado do Jogo
let gameStartTime;
let gameTime = 0;
let gameTimeInterval = null; // ID do intervalo para o cronômetro (para UI)
let collisionCount = 0;
let bestTime = null;

// Variáveis do carrinho
let car = {
  x: 0,
  y: 0,
  width: 35,
  height: 60,
  speed: 0,
  baseSpeed: 4,
  maxSpeed: 30,
  acceleration: 0.06,
  lateralSpeed: 6,
  movingLeft: false,
  movingRight: false,
  mode: "mu",
  color: "#3498db",
  muvColor: "#e74c3c",
};

// Variáveis da pista
let track = {
  widthRatio: 0.8,
  edgeWidth: 15,
  scroll: 0,
  obstacles: [],
  totalLength: 10000,
  segmentLength: 600,
  finishLine: 0,
  trackColor: "#505050",
  grassColor: "#228B22",
  borderColor1: "#FFFFFF",
  borderColor2: "#FF0000",
};

// Variáveis de ranking
let rankings = [];

// --- Funções de Gerenciamento de Dados (LocalStorage - Globais) ---
function loadGameData() {
  try {
    const storedBestTime = localStorage.getItem("pseckartBestTime");
    if (storedBestTime !== null) {
      bestTime = parseInt(storedBestTime);
    }
    const storedRankings = localStorage.getItem("pseckartRankings");
    if (storedRankings) {
      rankings = JSON.parse(storedRankings) || [];
    }
  } catch (e) {
    console.error("Erro ao carregar dados do jogo:", e);
    bestTime = null;
    rankings = [];
  }
  updateBestTimeDisplay();
  updateRankingTable();
}

function saveBestTime(time) {
  try {
    localStorage.setItem("pseckartBestTime", time);
    bestTime = time;
  } catch (e) {
    console.error("Erro ao salvar melhor tempo:", e);
  }
}

function saveToRanking(name, time) {
  try {
    rankings.push({ name: name, time: time });
    rankings.sort((a, b) => a.time - b.time);
    if (rankings.length > 5) {
      rankings = rankings.slice(0, 5);
    }
    localStorage.setItem("pseckartRankings", JSON.stringify(rankings));
    updateRankingTable();
  } catch (e) {
    console.error("Erro ao salvar no ranking:", e);
  }
}

// --- Funções de Atualização da Interface (UI - Globais) ---
function updateBestTimeDisplay() {
  const bestTimeDisplay = document.getElementById("best-time-display");
  if (bestTimeDisplay) {
    bestTimeDisplay.textContent =
      bestTime !== null ? formatTime(bestTime) : "--:--:--";
  }
}

function updateRankingTable() {
  const tableBody = document.getElementById("ranking-table-body");
  if (!tableBody) return;
  tableBody.innerHTML = "";
  if (rankings.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="3">Nenhum recorde ainda!</td></tr>`;
    return;
  }
  rankings.forEach((record, index) => {
    const row = tableBody.insertRow();
    row.innerHTML = `<td>${index + 1}</td><td>${
      record.name || "Anônimo"
    }</td><td>${formatTime(record.time)}</td>`;
  });
}

function formatTime(milliseconds) {
  if (typeof milliseconds !== "number" || milliseconds < 0) return "00:00:00";
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const ms = Math.floor((milliseconds % 1000) / 10);
  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}:${ms.toString().padStart(2, "0")}`;
}

function updateModeDisplay() {
  // Seleciona TODOS os botões MU e MUV (pode haver mais de um no DOM devido à estrutura)
  const muBtns = document.querySelectorAll("#mu-btn");
  const muvBtns = document.querySelectorAll("#muv-btn");

  if (muBtns.length > 0 && muvBtns.length > 0) {
    if (car.mode === "mu") {
      muBtns.forEach((btn) => btn.classList.add("active"));
      muvBtns.forEach((btn) => btn.classList.remove("active"));
    } else {
      muBtns.forEach((btn) => btn.classList.remove("active"));
      muvBtns.forEach((btn) => btn.classList.add("active"));
    }
  }
}

function showScreen(screenId) {
  document.querySelectorAll(".game-screen").forEach((screen) => {
    screen.classList.remove("active");
  });
  const screenToShow = document.getElementById(screenId);
  if (screenToShow) {
    screenToShow.classList.add("active");
  }
  currentScreen = screenId;

  // Controla a visibilidade dos controles do cabeçalho
  const headerControls = document.querySelectorAll(".header-controls");
  if (screenId === "game-screen" || screenId === "pause-screen") {
    headerControls.forEach(
      (controls) => (controls.style.visibility = "visible")
    );
  } else {
    headerControls.forEach(
      (controls) => (controls.style.visibility = "hidden")
    );
  }

  if (screenId === "game-screen" && gameState === "playing") {
    startGameLoop();
  } else {
    stopGameLoop();
  }
}

// --- Funções Principais do Jogo (Canvas Nativo) ---

function setupCanvas() {
  canvas = document.getElementById("gameCanvas");
  const container = document.getElementById("game-canvas-container");
  if (!canvas || !container) {
    console.error("Canvas ou container não encontrado!");
    return false;
  }
  if (!canvas.getContext) {
    console.error("Canvas getContext não é suportado!");
    return false;
  }
  ctx = canvas.getContext("2d");
  if (!ctx) {
    console.error("Contexto 2D não pôde ser criado!");
    return false;
  }

  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;
  canvasWidth = canvas.width;
  canvasHeight = canvas.height;

  if (canvasWidth <= 0 || canvasHeight <= 0) {
    console.error(
      `Dimensões inválidas do canvas: ${canvasWidth}x${canvasHeight}`
    );
    if (canvasWidth === 0 || canvasHeight === 0) {
      setTimeout(() => {
        console.log("Tentando redimensionar o canvas após atraso...");
        handleWindowResize();
      }, 100);
    }
    if (container.clientWidth <= 0 || container.clientHeight <= 0) return false;
  }

  console.log(`Canvas configurado: ${canvasWidth}x${canvasHeight}`);
  return true;
}

function initGame() {
  console.log("Initializing game (Native Canvas)...");
  if (!setupCanvas()) {
    setTimeout(() => {
      if (!setupCanvas()) {
        alert(
          "Erro crítico ao inicializar a área do jogo. Verifique o console e tente recarregar."
        );
        return;
      }
      continueInitGame();
    }, 200);
    return;
  }
  continueInitGame();
}

function continueInitGame() {
  gameState = "playing";
  gameStartTime = Date.now();
  gameTime = 0;
  collisionCount = 0;

  car.x = canvasWidth / 2;
  car.y = canvasHeight - car.height - 30;
  car.speed = car.baseSpeed;
  car.mode = "mu";
  car.movingLeft = false;
  car.movingRight = false;

  track.scroll = 0;
  track.finishLine = track.totalLength;
  generateTrack();

  updateModeDisplay(); // Garante que o botão MU esteja ativo no início
  startTimeUpdate();

  console.log("Game initialized. Starting loop...");
  startGameLoop();
}

// Função para verificar se um espaço está livre para um novo obstáculo
function isSpaceFree(newObstacle, existingObstacles, minGapX, minGapY) {
  for (const existing of existingObstacles) {
    const dx = Math.abs(
      newObstacle.x + newObstacle.width / 2 - (existing.x + existing.width / 2)
    );
    const dy = Math.abs(newObstacle.y - existing.y);
    const combinedHalfWidths = (newObstacle.width + existing.width) / 2;
    // const combinedHalfHeights = (newObstacle.height + existing.height) / 2; // Y gap é mais importante

    // Verifica sobreposição X com margem E sobreposição Y com margem
    if (
      dx < combinedHalfWidths + minGapX &&
      dy < newObstacle.height + minGapY
    ) {
      return false; // Muito perto
    }
  }
  return true; // Espaço livre
}

function generateTrack() {
  track.obstacles = [];
  if (canvasWidth <= 0) {
    console.error(
      "generateTrack chamado com canvasWidth inválido:",
      canvasWidth
    );
    return;
  }
  const trackPixelWidth = canvasWidth * track.widthRatio;
  const trackStartX = (canvasWidth - trackPixelWidth) / 2;
  const trackEndX = trackStartX + trackPixelWidth;
  const safeLaneWidth = car.width * 1.8; // Largura mínima segura (pouco maior que o carro)
  const minObstacleGapY = car.height * 1.7; // Reduzido para aumentar desafio
  const minObstacleGapX = car.width * 0.5; // Espaço horizontal mínimo

  const numSegments = Math.ceil(track.totalLength / track.segmentLength);

  for (let i = 0; i < numSegments; i++) {
    const segmentStartY = i * track.segmentLength;
    const segmentEndY = segmentStartY + track.segmentLength;
    const hasObstacles = i > 0 && i < numSegments - 1 && i % 2 === 1; // Gera obstáculos em segmentos ímpares

    if (hasObstacles) {
      const numObstaclesToTry = Math.floor(Math.random() * 3) + 2; // Tenta gerar 2 a 4 obstáculos
      let currentSegmentObstacles = [];
      let attempts = 0;

      while (
        currentSegmentObstacles.length < numObstaclesToTry &&
        attempts < 20
      ) {
        attempts++;
        const type = Math.random() < 0.6 ? "barrier" : "hole";
        let obstacleWidth, obstacleHeight;
        if (type === "barrier") {
          obstacleWidth = Math.random() * 40 + 40; // Barreiras um pouco menores (40-80)
          obstacleHeight = 20;
        } else {
          obstacleWidth = Math.random() * 20 + 30; // Buracos menores (30-50)
          obstacleHeight = obstacleWidth;
        }

        if (trackEndX <= trackStartX + obstacleWidth + 2 * minObstacleGapX) {
          console.warn("Largura da pista insuficiente para gerar obstáculo.");
          continue; // Pula esta tentativa
        }

        const obstacleX =
          Math.random() *
            (trackEndX - trackStartX - obstacleWidth - 2 * minObstacleGapX) +
          trackStartX +
          minObstacleGapX;
        const obstacleY =
          segmentStartY +
          Math.random() * (track.segmentLength * 0.8) +
          track.segmentLength * 0.1;

        const newObstacle = {
          x: obstacleX,
          y: obstacleY,
          width: obstacleWidth,
          height: obstacleHeight,
          type: type,
        };

        // Verifica espaçamento com obstáculos já adicionados NESTE segmento
        if (
          isSpaceFree(
            newObstacle,
            currentSegmentObstacles,
            minObstacleGapX,
            minObstacleGapY
          )
        ) {
          currentSegmentObstacles.push(newObstacle);
        }
      }

      // Verificação de Bloqueio Total: Garante uma passagem segura
      currentSegmentObstacles.sort((a, b) => a.x - b.x); // Ordena por X
      let maxGap = 0;
      let currentGapStart = trackStartX;
      for (const obs of currentSegmentObstacles) {
        maxGap = Math.max(maxGap, obs.x - currentGapStart);
        currentGapStart = obs.x + obs.width;
      }
      maxGap = Math.max(maxGap, trackEndX - currentGapStart); // Verifica gap final

      // Se o maior espaço não for seguro, remove um obstáculo aleatório
      if (maxGap < safeLaneWidth && currentSegmentObstacles.length > 0) {
        console.warn(
          `Segmento ${i} potencialmente bloqueado (maxGap: ${maxGap.toFixed(
            1
          )}). Removendo um obstáculo.`
        );
        const randomIndex = Math.floor(
          Math.random() * currentSegmentObstacles.length
        );
        currentSegmentObstacles.splice(randomIndex, 1);
      }

      // Adiciona os obstáculos validados do segmento à lista geral
      track.obstacles.push(...currentSegmentObstacles);
    }
  }
  console.log(`Track generated with ${track.obstacles.length} obstacles.`);
}

function startTimeUpdate() {
  if (gameTimeInterval) {
    clearInterval(gameTimeInterval);
  }
  gameTimeInterval = setInterval(() => {
    if (gameState === "playing") {
      gameTime = Date.now() - gameStartTime;
      const timeDisplay = document.getElementById("time-display");
      if (timeDisplay) {
        timeDisplay.textContent = formatTime(gameTime);
      }
    }
  }, 10);
}

function toggleMode(mode) {
  if (gameState !== "playing") return;
  car.mode = mode;
  if (mode === "mu") {
    car.speed = car.baseSpeed;
  }
  updateModeDisplay();
}

function togglePause() {
  if (gameState === "playing") {
    gameState = "paused";
    stopGameLoop();
    if (gameTimeInterval) clearInterval(gameTimeInterval);
    showScreen("pause-screen");
  } else if (gameState === "paused") {
    gameState = "playing";
    gameStartTime = Date.now() - gameTime;
    startTimeUpdate();
    startGameLoop();
    showScreen("game-screen");
  }
}

function checkCollisions() {
  if (track.scroll >= track.finishLine) {
    finishGame();
    return true;
  }

  if (canvasWidth <= 0) return false;

  const trackPixelWidth = canvasWidth * track.widthRatio;
  const trackStartX = (canvasWidth - trackPixelWidth) / 2;
  const trackEndX = trackStartX + trackPixelWidth;

  // Colisão com bordas laterais
  if (
    car.x - car.width / 2 < trackStartX ||
    car.x + car.width / 2 > trackEndX
  ) {
    handleCollision();
    return true;
  }

  // Colisão com obstáculos
  for (const obstacle of track.obstacles) {
    const screenY = canvasHeight - (obstacle.y - track.scroll);
    // Otimização: só checa obstáculos visíveis ou próximos
    if (screenY < -obstacle.height || screenY > canvasHeight + obstacle.height)
      continue;

    const obsLeft = obstacle.x;
    const obsRight = obstacle.x + obstacle.width;
    const obsTop = screenY - obstacle.height / 2;
    const obsBottom = screenY + obstacle.height / 2;

    const carLeft = car.x - car.width / 2;
    const carRight = car.x + car.width / 2;
    const carTop = car.y - car.height / 2;
    const carBottom = car.y + car.height / 2;

    // Verificação AABB (Axis-Aligned Bounding Box)
    if (
      carLeft < obsRight &&
      carRight > obsLeft &&
      carTop < obsBottom &&
      carBottom > obsTop
    ) {
      handleCollision();
      return true;
    }
  }
  return false;
}

function handleCollision() {
  console.log("Collision detected!");
  collisionCount++;
  track.scroll = 0; // Reinicia o progresso na pista
  // Poderia adicionar um efeito visual/sonoro aqui
}

function finishGame() {
  console.log("Game finished!");
  gameState = "gameover";
  stopGameLoop();
  if (gameTimeInterval) {
    clearInterval(gameTimeInterval);
    gameTimeInterval = null;
  }

  const finalTimeDisplay = document.getElementById("final-time");
  const collisionCountDisplay = document.getElementById("collision-count");
  const newRecordDiv = document.getElementById("new-record");
  const saveBtn = document.getElementById("save-score-btn");

  if (finalTimeDisplay) finalTimeDisplay.textContent = formatTime(gameTime);
  if (collisionCountDisplay) collisionCountDisplay.textContent = collisionCount;

  const isNewRecord = bestTime === null || gameTime < bestTime;
  if (isNewRecord && newRecordDiv) {
    newRecordDiv.style.display = "block";
    if (saveBtn) saveBtn.disabled = false;
    saveBestTime(gameTime);
    updateBestTimeDisplay();
  } else {
    if (newRecordDiv) newRecordDiv.style.display = "none";
    if (saveBtn) saveBtn.disabled = true;
  }

  showScreen("game-over-screen");
}

// --- Loop Principal do Jogo (requestAnimationFrame) ---

function startGameLoop() {
  if (!animationFrameId) {
    console.log("Starting game loop");
    if (gameState !== "playing") {
      console.warn("Attempted to start loop when not in playing state.");
      return;
    }
    lastTimestamp = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
  }
}

function stopGameLoop() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

function gameLoop(timestamp) {
  if (!animationFrameId) return;

  animationFrameId = requestAnimationFrame(gameLoop);

  if (gameState === "playing") {
    updateGame();
  }

  if (gameState === "playing" || gameState === "paused") {
    drawGame();
  }
}

function updateGame() {
  if (car.mode === "muv") {
    car.speed = Math.min(car.speed + car.acceleration, car.maxSpeed);
  } else {
    car.speed = car.baseSpeed;
  }
  track.scroll += car.speed;

  if (canvasWidth <= 0) return;

  const trackPixelWidth = canvasWidth * track.widthRatio;
  const trackStartX = (canvasWidth - trackPixelWidth) / 2;
  const trackEndX = trackStartX + trackPixelWidth;
  const carMinX = trackStartX + car.width / 2;
  const carMaxX = trackEndX - car.width / 2;

  if (car.movingLeft) {
    car.x = Math.max(carMinX, car.x - car.lateralSpeed);
  }
  if (car.movingRight) {
    car.x = Math.min(carMaxX, car.x + car.lateralSpeed);
  }

  checkCollisions();

  const speedDisplay = document.getElementById("speed-display");
  if (speedDisplay) {
    speedDisplay.textContent = car.speed.toFixed(1) + " m/s";
  }
}

// --- Funções de Desenho (Canvas Nativo) ---

function drawGame() {
  if (!ctx || !canvas || canvasWidth <= 0 || canvasHeight <= 0) return;

  // Fundo de grama
  ctx.fillStyle = track.grassColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Desenha a pista e elementos
  drawTrack();
  drawCar();

  // Overlay de pausa
  if (gameState === "paused") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = "white";
    ctx.font = "bold 32px Orbitron, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PAUSADO", canvasWidth / 2, canvasHeight / 2);
  }
}

function drawTrack() {
  if (!ctx) return;
  ctx.save();

  const trackPixelWidth = canvasWidth * track.widthRatio;
  const trackStartX = (canvasWidth - trackPixelWidth) / 2;

  // Pista principal
  ctx.fillStyle = track.trackColor;
  ctx.fillRect(trackStartX, 0, trackPixelWidth, canvasHeight);

  // Bordas zebradas
  const borderSegmentHeight = 40;
  for (
    let y = -(track.scroll % (borderSegmentHeight * 2));
    y < canvasHeight;
    y += borderSegmentHeight
  ) {
    const segmentIndex = Math.floor((track.scroll + y) / borderSegmentHeight);
    ctx.fillStyle =
      segmentIndex % 2 === 0 ? track.borderColor1 : track.borderColor2;
    ctx.fillRect(
      trackStartX - track.edgeWidth,
      y,
      track.edgeWidth,
      borderSegmentHeight
    );
    ctx.fillRect(
      trackStartX + trackPixelWidth,
      y,
      track.edgeWidth,
      borderSegmentHeight
    );
  }

  // Linha central tracejada
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 4;
  ctx.setLineDash([30, 25]);
  const dashOffset = -(track.scroll % (30 + 25));
  ctx.lineDashOffset = dashOffset;
  ctx.beginPath();
  ctx.moveTo(canvasWidth / 2, 0);
  ctx.lineTo(canvasWidth / 2, canvasHeight);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;

  // Obstáculos
  for (const obstacle of track.obstacles) {
    const screenY = canvasHeight - (obstacle.y - track.scroll);
    if (
      screenY > -obstacle.height &&
      screenY < canvasHeight + obstacle.height
    ) {
      if (obstacle.type === "barrier") {
        ctx.fillStyle = "#FF6400";
        ctx.beginPath();
        ctx.fillRect(
          obstacle.x,
          screenY - obstacle.height / 2,
          obstacle.width,
          obstacle.height
        );
      } else {
        // Buraco
        ctx.fillStyle = "#282828";
        ctx.beginPath();
        ctx.ellipse(
          obstacle.x + obstacle.width / 2,
          screenY,
          obstacle.width / 2,
          obstacle.height / 2,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  // Linha de chegada
  const finishScreenY = canvasHeight - (track.finishLine - track.scroll);
  if (finishScreenY > -40 && finishScreenY < canvasHeight + 40) {
    const checkSize = 20;
    for (
      let x = trackStartX;
      x < trackStartX + trackPixelWidth;
      x += checkSize
    ) {
      for (let yOffset = 0; yOffset < 40; yOffset += checkSize) {
        const colIndex = Math.floor((x - trackStartX) / checkSize);
        const rowIndex = Math.floor(yOffset / checkSize);
        ctx.fillStyle = (colIndex + rowIndex) % 2 === 0 ? "#FFFFFF" : "#000000";
        ctx.fillRect(x, finishScreenY + yOffset, checkSize, checkSize);
      }
    }
  }
  ctx.restore();
}

function drawCar() {
  if (!ctx) return;
  ctx.save();
  ctx.translate(car.x, car.y);

  // Corpo do carro
  ctx.fillStyle = car.mode === "mu" ? car.color : car.muvColor;
  ctx.beginPath();
  ctx.fillRect(-car.width / 2, -car.height / 2, car.width, car.height);

  // Detalhe (ex: cockpit)
  ctx.fillStyle = "#1E1E1E";
  ctx.beginPath();
  ctx.fillRect(
    -car.width * 0.35,
    -car.height * 0.35,
    car.width * 0.7,
    car.height * 0.4
  );

  // Faróis
  ctx.fillStyle = "#FFFF00";
  ctx.fillRect(
    -car.width * 0.3,
    -car.height * 0.45,
    car.width * 0.15,
    car.height * 0.1
  );
  ctx.fillRect(
    car.width * 0.15,
    -car.height * 0.45,
    car.width * 0.15,
    car.height * 0.1
  );

  // Lanternas traseiras
  ctx.fillStyle = "#C80000";
  ctx.fillRect(
    -car.width * 0.35,
    car.height * 0.4,
    car.width * 0.15,
    car.height * 0.08
  );
  ctx.fillRect(
    car.width * 0.2,
    car.height * 0.4,
    car.width * 0.15,
    car.height * 0.08
  );

  ctx.restore();
}

// --- Eventos de Input (Globais) ---
function handleKeyDown(event) {
  // Previne scroll padrão para teclas usadas no jogo
  if (
    [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "1",
      "2",
      "p",
      "P",
    ].includes(event.key) &&
    (gameState === "playing" || gameState === "paused")
  ) {
    event.preventDefault();
  }

  if (gameState === "playing") {
    switch (event.key) {
      case "ArrowLeft":
        car.movingLeft = true;
        break;
      case "ArrowRight":
        car.movingRight = true;
        break;
      case "1": // Atalho numérico MU
      case "ArrowUp": // Novo atalho MU
        toggleMode("mu");
        break;
      case "2": // Atalho numérico MUV
      case "ArrowDown": // Novo atalho MUV
        toggleMode("muv");
        break;
      case "p":
      case "P":
        togglePause();
        break;
    }
  } else if (
    gameState === "paused" &&
    (event.key === "p" || event.key === "P")
  ) {
    togglePause(); // Permite resumir com P
  }
}

function handleKeyUp(event) {
  if (gameState !== "playing") return;
  switch (event.key) {
    case "ArrowLeft":
      car.movingLeft = false;
      break;
    case "ArrowRight":
      car.movingRight = false;
      break;
  }
}

function handleWindowResize() {
  clearTimeout(window.resizeTimeout);
  window.resizeTimeout = setTimeout(() => {
    console.log("Handling resize...");
    const container = document.getElementById("game-canvas-container");
    if (!canvas || !container) return;

    const oldWidth = canvasWidth;
    const oldHeight = canvasHeight;

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    canvasWidth = canvas.width;
    canvasHeight = canvas.height;

    if (canvasWidth <= 0 || canvasHeight <= 0) {
      console.warn(
        `Canvas dimensions invalid after resize: ${canvasWidth}x${canvasHeight}.`
      );
      return;
    }

    // Recalcula posição Y do carro e limites X
    car.y = canvasHeight - car.height - 30;
    const trackPixelWidth = canvasWidth * track.widthRatio;
    const trackStartX = (canvasWidth - trackPixelWidth) / 2;
    const trackEndX = trackStartX + trackPixelWidth;
    const carMinX = trackStartX + car.width / 2;
    const carMaxX = trackEndX - car.width / 2;
    car.x = Math.max(carMinX, Math.min(carMaxX, car.x)); // Garante que o carro fique na pista

    console.log(`Canvas resized: ${canvasWidth}x${canvasHeight}`);
    // Redesenha se o jogo estiver ativo ou pausado
    if (
      currentScreen === "game-screen" &&
      (gameState === "playing" || gameState === "paused")
    ) {
      drawGame();
    }
  }, 100);
}

// --- Inicialização e Event Listeners do DOM (Globais) ---
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM Loaded. Setting up listeners (Native Canvas)...");
  loadGameData();

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("resize", handleWindowResize);

  // Botões do Menu Principal
  document.getElementById("start-game-btn")?.addEventListener("click", () => {
    showScreen("game-screen");
    initGame();
  });
  document
    .getElementById("how-to-play-btn")
    ?.addEventListener("click", () => showScreen("instructions-screen"));
  document
    .getElementById("ranking-btn")
    ?.addEventListener("click", () => showScreen("ranking-screen"));

  // Botões de Voltar
  document
    .getElementById("back-to-menu-btn")
    ?.addEventListener("click", () => showScreen("start-screen"));
  document
    .getElementById("ranking-back-btn")
    ?.addEventListener("click", () => showScreen("start-screen"));

  // Botões do Cabeçalho (MU, MUV, Pausa) - Adiciona a todos os botões com esses IDs
  document
    .querySelectorAll("#mu-btn")
    .forEach((btn) => btn.addEventListener("click", () => toggleMode("mu")));
  document
    .querySelectorAll("#muv-btn")
    .forEach((btn) => btn.addEventListener("click", () => toggleMode("muv")));
  document
    .querySelectorAll("#pause-btn")
    .forEach((btn) => btn.addEventListener("click", togglePause));

  // Botões da Tela de Pausa
  document.getElementById("resume-btn")?.addEventListener("click", togglePause);
  document.getElementById("restart-btn")?.addEventListener("click", () => {
    stopGameLoop();
    showScreen("game-screen");
    initGame();
  });
  document.getElementById("quit-btn")?.addEventListener("click", () => {
    gameState = "start";
    stopGameLoop();
    if (gameTimeInterval) clearInterval(gameTimeInterval);
    gameTimeInterval = null;
    showScreen("start-screen");
  });

  // Botões da Tela de Fim de Jogo
  document.getElementById("save-score-btn")?.addEventListener("click", () => {
    const playerNameInput = document.getElementById("player-name");
    const playerName = playerNameInput?.value.trim() || "Jogador";
    saveToRanking(playerName, gameTime);
    const newRecordDiv = document.getElementById("new-record");
    if (newRecordDiv) newRecordDiv.style.display = "none";
    const saveBtn = document.getElementById("save-score-btn");
    if (saveBtn) saveBtn.disabled = true;
  });
  document.getElementById("play-again-btn")?.addEventListener("click", () => {
    stopGameLoop();
    showScreen("game-screen");
    initGame();
  });
  document.getElementById("menu-btn")?.addEventListener("click", () => {
    gameState = "start";
    stopGameLoop();
    showScreen("start-screen");
  });

  // Inicializa a tela e a visibilidade dos controles
  showScreen("start-screen");

  console.log("Listeners set up for native canvas.");
});
