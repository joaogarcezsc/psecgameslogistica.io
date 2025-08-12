// EquaScape - Jogo educativo estilo escape room com foco em matemática
// Desenvolvido para PSEC Games

// Configuração inicial
document.addEventListener("DOMContentLoaded", function () {
  // Inicialização das partículas de fundo
  particlesJS("particles-js", {
    particles: {
      number: {
        value: 80,
        density: {
          enable: true,
          value_area: 800,
        },
      },
      color: {
        value: ["#4CD964", "#5AC8FA", "#8E44AD", "#FF2D55"],
      },
      shape: {
        type: "circle",
        stroke: {
          width: 0,
          color: "#000000",
        },
      },
      opacity: {
        value: 0.5,
        random: true,
        anim: {
          enable: true,
          speed: 1,
          opacity_min: 0.1,
          sync: false,
        },
      },
      size: {
        value: 3,
        random: true,
        anim: {
          enable: true,
          speed: 2,
          size_min: 0.1,
          sync: false,
        },
      },
      line_linked: {
        enable: true,
        distance: 150,
        color: "#8E44AD",
        opacity: 0.2,
        width: 1,
      },
      move: {
        enable: true,
        speed: 1,
        direction: "none",
        random: true,
        straight: false,
        out_mode: "out",
        bounce: false,
        attract: {
          enable: false,
          rotateX: 600,
          rotateY: 1200,
        },
      },
    },
    interactivity: {
      detect_on: "canvas",
      events: {
        onhover: {
          enable: true,
          mode: "grab",
        },
        onclick: {
          enable: true,
          mode: "push",
        },
        resize: true,
      },
      modes: {
        grab: {
          distance: 140,
          line_linked: {
            opacity: 0.5,
          },
        },
        push: {
          particles_nb: 4,
        },
      },
    },
    retina_detect: true,
  });

  // Variáveis globais
  let gameState = {
    screen: "start", // 'start', 'game', 'pause', 'gameOver'
    difficulty: "medium", // 'easy', 'medium', 'hard'
    character: "1",
    timer: 0,
    timerInterval: null,
    challengesSolved: 0,
    totalChallenges: 5,
    attempts: 0,
    highScores: JSON.parse(localStorage.getItem("equascapeHighScores")) || {
      easy: [],
      medium: [],
      hard: [],
    },
  };

  // Elementos DOM
  const screens = {
    start: document.getElementById("game-start-screen"),
    game: document.getElementById("game-main-screen"),
    pause: document.getElementById("pause-screen"),
    gameOver: document.getElementById("game-over-screen"),
  };

  const difficultyButtons = document.querySelectorAll(".difficulty-btn");
  const characterOptions = document.querySelectorAll(".character-option");
  const startGameBtn = document.getElementById("start-game-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const resumeBtn = document.getElementById("resume-btn");
  const restartBtn = document.getElementById("restart-btn");
  const exitBtn = document.getElementById("exit-btn");
  const playAgainBtn = document.getElementById("play-again-btn");
  const changeDifficultyBtn = document.getElementById("change-difficulty-btn");
  const exitToMenuBtn = document.getElementById("exit-to-menu-btn");

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const challengeModal = document.getElementById("challenge-modal");
  const submitAnswerBtn = document.getElementById("submit-answer-btn");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const challengeAnswer = document.getElementById("challenge-answer");
  const challengeFeedback = document.getElementById("challenge-feedback");

  // Configuração do canvas
  function setupCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  // Redimensionar canvas quando a janela for redimensionada
  window.addEventListener("resize", setupCanvas);

  // Classe do Jogador
  class Player {
    constructor() {
      this.width = 40;
      this.height = 40;
      this.x = canvas.width / 2 - this.width / 2;
      this.y = canvas.height / 2 - this.height / 2;
      this.speed = 5;
      this.character = gameState.character;
      this.direction = "down"; // 'up', 'down', 'left', 'right'
      this.moving = false;
      this.frameX = 0;
      this.frameY = 0;
      this.maxFrame = 3;
      this.frameTimer = 0;
      this.frameInterval = 100; // ms

      // Carregar sprite do personagem
      this.sprite = new Image();
      this.sprite.src = this.getCharacterSprite();
    }

    getCharacterSprite() {
      // Aqui usaremos cores diferentes para representar personagens diferentes
      // Em uma implementação real, seriam sprites diferentes
      return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${this.getCharacterColor()}" d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z" /></svg>`;
    }

    getCharacterColor() {
      switch (this.character) {
        case "1":
          return "%238E44AD"; // Roxo
        case "2":
          return "%235AC8FA"; // Azul
        case "3":
          return "%23FF2D55"; // Rosa
        default:
          return "%238E44AD";
      }
    }

    update(keys) {
      // Movimentação
      this.moving = false;

      if (keys.ArrowUp || keys.w || keys.W) {
        this.y -= this.speed;
        this.direction = "up";
        this.moving = true;
      }
      if (keys.ArrowDown || keys.s || keys.S) {
        this.y += this.speed;
        this.direction = "down";
        this.moving = true;
      }
      if (keys.ArrowLeft || keys.a || keys.A) {
        this.x -= this.speed;
        this.direction = "left";
        this.moving = true;
      }
      if (keys.ArrowRight || keys.d || keys.D) {
        this.x += this.speed;
        this.direction = "right";
        this.moving = true;
      }

      // Limites do canvas
      if (this.x < 0) this.x = 0;
      if (this.x > canvas.width - this.width)
        this.x = canvas.width - this.width;
      if (this.y < 0) this.y = 0;
      if (this.y > canvas.height - this.height)
        this.y = canvas.height - this.height;

      // Animação do sprite
      if (this.moving) {
        if (this.frameTimer > this.frameInterval) {
          this.frameTimer = 0;
          this.frameX = (this.frameX + 1) % this.maxFrame;
        } else {
          this.frameTimer += 16; // ~60fps
        }
      } else {
        this.frameX = 0;
      }

      // Direção do sprite
      switch (this.direction) {
        case "up":
          this.frameY = 0;
          break;
        case "left":
          this.frameY = 1;
          break;
        case "right":
          this.frameY = 2;
          break;
        case "down":
          this.frameY = 3;
          break;
      }
    }

    draw() {
      // Desenhar o personagem como um círculo colorido com um indicador de direção
      const color = this.getCharacterColor().replace("%23", "#");

      // Corpo do personagem
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(
        this.x + this.width / 2,
        this.y + this.height / 2,
        this.width / 2,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Borda
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        this.x + this.width / 2,
        this.y + this.height / 2,
        this.width / 2,
        0,
        Math.PI * 2
      );
      ctx.stroke();

      // Indicador de direção
      ctx.fillStyle = "#FFFFFF";
      let dirX = 0,
        dirY = 0;

      switch (this.direction) {
        case "up":
          dirX = 0;
          dirY = -1;
          break;
        case "down":
          dirX = 0;
          dirY = 1;
          break;
        case "left":
          dirX = -1;
          dirY = 0;
          break;
        case "right":
          dirX = 1;
          dirY = 0;
          break;
      }

      const centerX = this.x + this.width / 2;
      const centerY = this.y + this.height / 2;

      ctx.beginPath();
      ctx.arc(
        centerX + (dirX * this.width) / 3,
        centerY + (dirY * this.height) / 3,
        this.width / 6,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // Classe dos Desafios
  class Challenge {
    constructor(x, y, type) {
      this.x = x;
      this.y = y;
      this.width = 60;
      this.height = 60;
      this.type = type; // 'math', 'logic'
      this.solved = false;
      this.interactionRadius = 80;
      this.pulseEffect = 0;
      this.pulseDirection = 1;

      // Dados do desafio
      this.data = this.generateChallenge();
    }

    generateChallenge() {
      // Gerar desafio baseado na dificuldade
      const difficulty = gameState.difficulty;
      let challenge = {
        question: "",
        equation: "",
        answer: "",
        hint: "",
      };

      if (this.type === "math") {
        switch (difficulty) {
          case "easy":
            // Operações básicas
            const operations = ["+", "-", "*", "/"];
            const op = operations[Math.floor(Math.random() * 4)];
            let a, b, result;

            if (op === "+") {
              a = Math.floor(Math.random() * 50) + 1;
              b = Math.floor(Math.random() * 50) + 1;
              result = a + b;
              challenge.equation = `${a} + ${b} = ?`;
              challenge.question = "Resolva a adição:";
            } else if (op === "-") {
              a = Math.floor(Math.random() * 50) + 30; // Garantir que a > b
              b = Math.floor(Math.random() * 30) + 1;
              result = a - b;
              challenge.equation = `${a} - ${b} = ?`;
              challenge.question = "Resolva a subtração:";
            } else if (op === "*") {
              a = Math.floor(Math.random() * 10) + 1;
              b = Math.floor(Math.random() * 10) + 1;
              result = a * b;
              challenge.equation = `${a} × ${b} = ?`;
              challenge.question = "Resolva a multiplicação:";
            } else {
              b = Math.floor(Math.random() * 10) + 1;
              result = Math.floor(Math.random() * 10) + 1;
              a = b * result; // Garantir divisão exata
              challenge.equation = `${a} ÷ ${b} = ?`;
              challenge.question = "Resolva a divisão:";
            }

            challenge.answer = result.toString();
            challenge.hint = "Tente calcular passo a passo.";
            break;

          case "medium":
            // Equações do 1º grau
            const x = Math.floor(Math.random() * 10) + 1;
            const c = Math.floor(Math.random() * 20) + 1;
            const d = x * c;

            challenge.equation = `${c}x = ${d}`;
            challenge.question = "Resolva a equação para x:";
            challenge.answer = x.toString();
            challenge.hint = "Isole a variável x dividindo ambos os lados.";
            break;

          case "hard":
            // Equações do 2º grau simples (x² = n)
            const root = Math.floor(Math.random() * 10) + 1;
            const square = root * root;

            challenge.equation = `x² = ${square}`;
            challenge.question = "Encontre o valor positivo de x:";
            challenge.answer = root.toString();
            challenge.hint = "Calcule a raiz quadrada de ambos os lados.";
            break;
        }
      } else {
        // Desafios lógicos (sequências)
        switch (difficulty) {
          case "easy":
            // Sequência aritmética simples
            const start = Math.floor(Math.random() * 5) + 1;
            const diff = Math.floor(Math.random() * 3) + 1;
            const seq = [
              start,
              start + diff,
              start + 2 * diff,
              start + 3 * diff,
              "?",
              start + 5 * diff,
            ];

            challenge.equation = seq.join(", ");
            challenge.question = "Qual é o próximo número na sequência?";
            challenge.answer = (start + 4 * diff).toString();
            challenge.hint = "Observe o padrão de incremento entre os números.";
            break;

          case "medium":
            // Sequência geométrica
            const firstTerm = Math.floor(Math.random() * 3) + 1;
            const ratio = Math.floor(Math.random() * 2) + 2;
            const geoSeq = [
              firstTerm,
              firstTerm * ratio,
              firstTerm * Math.pow(ratio, 2),
              firstTerm * Math.pow(ratio, 3),
              "?",
            ];

            challenge.equation = geoSeq.join(", ");
            challenge.question = "Qual é o próximo número na sequência?";
            challenge.answer = (firstTerm * Math.pow(ratio, 4)).toString();
            challenge.hint = "Observe a razão entre termos consecutivos.";
            break;

          case "hard":
            // Sequência de Fibonacci modificada
            const offset = Math.floor(Math.random() * 5) + 1;
            const fibSeq = [offset, offset + 1];

            for (let i = 2; i < 5; i++) {
              fibSeq.push(fibSeq[i - 1] + fibSeq[i - 2]);
            }

            const nextFib = fibSeq[4]; // Armazena o valor correto ANTES de substituir
            fibSeq[4] = "?"; // Substitui o último termo por "?"

            challenge.equation = fibSeq.join(", ");
            challenge.question = "Qual é o número que falta na sequência?";
            challenge.answer = nextFib.toString();
            challenge.hint = "Cada número é a soma dos dois anteriores.";
            break;
        }
      }

      return challenge;
    }

    update() {
      // Efeito de pulso
      this.pulseEffect += 0.05 * this.pulseDirection;
      if (this.pulseEffect > 1) {
        this.pulseEffect = 1;
        this.pulseDirection = -1;
      } else if (this.pulseEffect < 0) {
        this.pulseEffect = 0;
        this.pulseDirection = 1;
      }
    }

    draw() {
      // Desenhar o desafio como um objeto interativo
      let baseColor, glowColor;

      if (this.type === "math") {
        baseColor = this.solved ? "#4CD964" : "#FF2D55";
        glowColor = this.solved
          ? "rgba(76, 217, 100, 0.3)"
          : "rgba(255, 45, 85, 0.3)";
      } else {
        baseColor = this.solved ? "#4CD964" : "#5AC8FA";
        glowColor = this.solved
          ? "rgba(76, 217, 100, 0.3)"
          : "rgba(90, 200, 250, 0.3)";
      }

      // Círculo de interação (apenas se não estiver resolvido)
      if (!this.solved) {
        ctx.beginPath();
        ctx.arc(
          this.x + this.width / 2,
          this.y + this.height / 2,
          this.interactionRadius * (1 + this.pulseEffect * 0.2),
          0,
          Math.PI * 2
        );
        ctx.fillStyle = glowColor;
        ctx.fill();
      }

      // Objeto principal
      ctx.beginPath();
      ctx.arc(
        this.x + this.width / 2,
        this.y + this.height / 2,
        this.width / 2,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = baseColor;
      ctx.fill();

      // Borda
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Ícone interno
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "24px Orbitron";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (this.type === "math") {
        ctx.fillText("=", this.x + this.width / 2, this.y + this.height / 2);
      } else {
        ctx.fillText("?", this.x + this.width / 2, this.y + this.height / 2);
      }

      // Indicador de conclusão
      if (this.solved) {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(
          this.x + this.width / 2,
          this.y + this.height / 2,
          this.width / 4,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = baseColor;
        ctx.font = "16px Orbitron";
        ctx.fillText("✓", this.x + this.width / 2, this.y + this.height / 2);
      }
    }

    checkInteraction(player) {
      // Verificar se o jogador está próximo o suficiente para interagir
      const dx = this.x + this.width / 2 - (player.x + player.width / 2);
      const dy = this.y + this.height / 2 - (player.y + player.height / 2);
      const distance = Math.sqrt(dx * dx + dy * dy);

      return !this.solved && distance < this.interactionRadius;
    }
  }

  // Classe da Porta de Saída
  class ExitDoor {
    constructor() {
      this.width = 80;
      this.height = 100;
      this.x = canvas.width - this.width - 20;
      this.y = canvas.height / 2 - this.height / 2;
      this.unlocked = false;
      this.pulseEffect = 0;
      this.pulseDirection = 1;
    }

    update() {
      // Efeito de pulso quando desbloqueado
      if (this.unlocked) {
        this.pulseEffect += 0.05 * this.pulseDirection;
        if (this.pulseEffect > 1) {
          this.pulseEffect = 1;
          this.pulseDirection = -1;
        } else if (this.pulseEffect < 0) {
          this.pulseEffect = 0;
          this.pulseDirection = 1;
        }
      }
    }

    draw() {
      // Desenhar a porta
      let doorColor = this.unlocked ? "#4CD964" : "#FF2D55";

      // Glow effect quando desbloqueado
      if (this.unlocked) {
        ctx.beginPath();
        ctx.rect(this.x - 10, this.y - 10, this.width + 20, this.height + 20);
        ctx.fillStyle = `rgba(76, 217, 100, ${0.3 + this.pulseEffect * 0.2})`;
        ctx.fill();
      }

      // Porta principal
      ctx.beginPath();
      ctx.rect(this.x, this.y, this.width, this.height);
      ctx.fillStyle = doorColor;
      ctx.fill();

      // Borda
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Maçaneta
      ctx.beginPath();
      ctx.arc(
        this.x + this.width - 15,
        this.y + this.height / 2,
        8,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();

      // Ícone de cadeado/desbloqueado
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "24px Orbitron";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        this.unlocked ? "✓" : "🔒",
        this.x + this.width / 2,
        this.y + this.height / 2
      );
    }

    checkInteraction(player) {
      // Verificar se o jogador está tocando na porta
      return (
        this.unlocked &&
        player.x < this.x + this.width &&
        player.x + player.width > this.x &&
        player.y < this.y + this.height &&
        player.y + player.height > this.y
      );
    }
  }

  // Classe do Cenário
  class Room {
    constructor() {
      this.width = canvas.width;
      this.height = canvas.height;
      this.wallThickness = 20;

      // Gerar layout da sala
      this.generateLayout();
    }

    generateLayout() {
      // Definir posições dos desafios
      this.challenges = [];

      // Desafios matemáticos
      this.challenges.push(new Challenge(100, 100, "math"));
      this.challenges.push(new Challenge(100, canvas.height - 160, "math"));
      this.challenges.push(
        new Challenge(canvas.width / 2 - 30, canvas.height / 2 - 30, "math")
      );

      // Desafios lógicos
      this.challenges.push(new Challenge(canvas.width - 160, 100, "logic"));
      this.challenges.push(
        new Challenge(canvas.width - 160, canvas.height - 160, "logic")
      );

      // Porta de saída
      this.exitDoor = new ExitDoor();
    }

    update() {
      // Atualizar desafios
      this.challenges.forEach((challenge) => challenge.update());

      // Atualizar porta
      this.exitDoor.update();

      // Verificar se todos os desafios foram resolvidos
      const allSolved = this.challenges.every((challenge) => challenge.solved);
      if (allSolved && !this.exitDoor.unlocked) {
        this.exitDoor.unlocked = true;
      }
    }

    draw() {
      // Desenhar o fundo da sala
      ctx.fillStyle = "#f0f0f0";
      ctx.fillRect(0, 0, this.width, this.height);

      // Desenhar padrão de grade
      ctx.strokeStyle = "#e0e0e0";
      ctx.lineWidth = 1;

      // Linhas horizontais
      for (let y = 0; y < this.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }

      // Linhas verticais
      for (let x = 0; x < this.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }

      // Desenhar paredes
      ctx.fillStyle = "#8E44AD";

      // Parede superior
      ctx.fillRect(0, 0, this.width, this.wallThickness);

      // Parede inferior
      ctx.fillRect(
        0,
        this.height - this.wallThickness,
        this.width,
        this.wallThickness
      );

      // Parede esquerda
      ctx.fillRect(0, 0, this.wallThickness, this.height);

      // Parede direita (com espaço para a porta)
      ctx.fillRect(
        this.width - this.wallThickness,
        0,
        this.wallThickness,
        this.exitDoor.y - 10
      );
      ctx.fillRect(
        this.width - this.wallThickness,
        this.exitDoor.y + this.exitDoor.height + 10,
        this.wallThickness,
        this.height - (this.exitDoor.y + this.exitDoor.height + 10)
      );

      // Desenhar porta
      this.exitDoor.draw();

      // Desenhar desafios
      this.challenges.forEach((challenge) => challenge.draw());
    }
  }

  // Gerenciamento do jogo
  let player,
    room,
    keys = {};
  let nearbyChallenge = null;
  let currentChallenge = null;

  // Inicializar o jogo
  function initGame() {
    setupCanvas();
    player = new Player();
    room = new Room();

    // Resetar estado do jogo
    gameState.timer = 0;
    gameState.challengesSolved = 0;
    gameState.totalChallenges = room.challenges.length;
    gameState.attempts = 0;

    // Atualizar UI
    document.getElementById("total-challenges").textContent =
      gameState.totalChallenges;
    document.getElementById("challenges-solved").textContent =
      gameState.challengesSolved;
    document.getElementById("difficulty-display").textContent =
      gameState.difficulty.charAt(0).toUpperCase() +
      gameState.difficulty.slice(1);

    // Iniciar timer
    startTimer();

    // Iniciar loop do jogo
    gameLoop();
  }

  // Loop principal do jogo
  function gameLoop() {
    if (gameState.screen !== "game") return;

    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Atualizar elementos
    room.update();
    player.update(keys);

    // Verificar interações
    checkInteractions();

    // Desenhar elementos
    room.draw();
    player.draw();

    // Continuar loop
    requestAnimationFrame(gameLoop);
  }

  // Verificar interações do jogador com elementos do cenário
  function checkInteractions() {
    // Verificar interação com desafios
    nearbyChallenge = null;

    for (const challenge of room.challenges) {
      if (challenge.checkInteraction(player)) {
        nearbyChallenge = challenge;
        break;
      }
    }

    // Mostrar/esconder dica de interação
    const interactionHint = document.querySelector(".interaction-hint");
    if (nearbyChallenge) {
      interactionHint.classList.remove("hidden");
      interactionHint.classList.add("visible");
    } else {
      interactionHint.classList.remove("visible");
      interactionHint.classList.add("hidden");
    }

    // Verificar interação com a porta de saída
    if (room.exitDoor.checkInteraction(player)) {
      completeGame();
    }
  }

  // Abrir modal de desafio
  function openChallengeModal(challenge) {
    currentChallenge = challenge;

    // Preencher dados do desafio
    document.getElementById("challenge-title").textContent =
      challenge.type === "math" ? "Desafio Matemático" : "Desafio Lógico";
    document.getElementById("challenge-description").textContent =
      challenge.data.question;
    document.getElementById("challenge-equation").textContent =
      challenge.data.equation;
    document.querySelector(".challenge-difficulty").textContent =
      gameState.difficulty.charAt(0).toUpperCase() +
      gameState.difficulty.slice(1);

    // Resetar campos
    document.getElementById("challenge-answer").value = "";
    challengeFeedback.classList.add("hidden");

    // Mostrar modal
    challengeModal.classList.remove("hidden");
    challengeModal.classList.add("visible");

    // Focar no campo de resposta
    setTimeout(() => {
      document.getElementById("challenge-answer").focus();
    }, 300);
  }

  // Fechar modal de desafio
  function closeChallengeModal() {
    challengeModal.classList.remove("visible");
    challengeModal.classList.add("hidden");
    currentChallenge = null;
  }

  // Verificar resposta do desafio
  function checkAnswer() {
    if (!currentChallenge) return;

    const userAnswer = document.getElementById("challenge-answer").value.trim();
    gameState.attempts++;

    if (userAnswer === currentChallenge.data.answer) {
      // Resposta correta
      challengeFeedback.textContent = "Correto! Desafio resolvido.";
      challengeFeedback.classList.remove("error");
      challengeFeedback.classList.add("success");
      challengeFeedback.classList.remove("hidden");

      // Marcar desafio como resolvido
      currentChallenge.solved = true;
      gameState.challengesSolved++;

      // Atualizar UI
      document.getElementById("challenges-solved").textContent =
        gameState.challengesSolved;
      document.querySelector(".progress-fill").style.width =
        (gameState.challengesSolved / gameState.totalChallenges) * 100 + "%";

      // Fechar modal após um breve delay
      setTimeout(() => {
        closeChallengeModal();
      }, 1500);
    } else {
      // Resposta incorreta
      challengeFeedback.textContent =
        "Incorreto. Dica: " + currentChallenge.data.hint;
      challengeFeedback.classList.remove("success");
      challengeFeedback.classList.add("error");
      challengeFeedback.classList.remove("hidden");
    }
  }

  // Completar o jogo
  function completeGame() {
    // Parar o timer
    stopTimer();

    // Mudar para tela de fim de jogo
    changeScreen("gameOver");

    // Preencher estatísticas
    const finalTime = formatTime(gameState.timer);
    document.getElementById("final-time").textContent = finalTime;
    document.getElementById("final-challenges").textContent =
      gameState.challengesSolved + "/" + gameState.totalChallenges;
    document.getElementById("final-attempts").textContent = gameState.attempts;
    document.getElementById("final-difficulty").textContent =
      gameState.difficulty.charAt(0).toUpperCase() +
      gameState.difficulty.slice(1);

    // Salvar pontuação
    saveHighScore(gameState.timer);

    // Mostrar high scores
    displayHighScores();
  }

  // Salvar pontuação
  function saveHighScore(time) {
    const difficulty = gameState.difficulty;
    const scores = gameState.highScores[difficulty];

    // Adicionar nova pontuação
    scores.push(time);

    // Ordenar por tempo (menor é melhor)
    scores.sort((a, b) => a - b);

    // Manter apenas os 5 melhores
    if (scores.length > 5) {
      scores.length = 5;
    }

    // Salvar no localStorage
    gameState.highScores[difficulty] = scores;
    localStorage.setItem(
      "equascapeHighScores",
      JSON.stringify(gameState.highScores)
    );
  }

  // Mostrar high scores
  function displayHighScores() {
    const difficulty = gameState.difficulty;
    const scores = gameState.highScores[difficulty];
    const tbody = document.querySelector("#high-scores-table tbody");

    // Limpar tabela
    tbody.innerHTML = "";

    // Adicionar pontuações
    if (scores.length === 0) {
      const row = document.createElement("tr");
      row.innerHTML = '<td colspan="3">Nenhuma pontuação registrada</td>';
      tbody.appendChild(row);
    } else {
      scores.forEach((score, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
                    <td>${index + 1}º</td>
                    <td>${formatTime(score)}</td>
                    <td>${
                      difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
                    }</td>
                `;
        tbody.appendChild(row);
      });
    }
  }

  // Funções de timer
  function startTimer() {
    gameState.timer = 0;
    gameState.timerInterval = setInterval(() => {
      gameState.timer++;
      document.getElementById("timer").textContent = formatTime(
        gameState.timer
      );
    }, 1000);
  }

  function stopTimer() {
    clearInterval(gameState.timerInterval);
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  // Mudar entre telas do jogo
  function changeScreen(screen) {
    // Esconder todas as telas
    Object.values(screens).forEach((s) => {
      s.classList.remove("active");
    });

    // Mostrar tela selecionada
    screens[screen].classList.add("active");

    // Atualizar estado do jogo
    gameState.screen = screen;
  }

  // Event Listeners

  // Seleção de dificuldade
  difficultyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remover seleção anterior
      difficultyButtons.forEach((b) => b.classList.remove("selected"));

      // Adicionar seleção atual
      btn.classList.add("selected");

      // Atualizar estado do jogo
      gameState.difficulty = btn.dataset.difficulty;
    });
  });

  // Seleção de personagem
  characterOptions.forEach((option) => {
    option.addEventListener("click", () => {
      // Remover seleção anterior
      characterOptions.forEach((o) => o.classList.remove("selected"));

      // Adicionar seleção atual
      option.classList.add("selected");

      // Atualizar estado do jogo
      gameState.character = option.dataset.character;
    });
  });

  // Iniciar jogo
  startGameBtn.addEventListener("click", () => {
    changeScreen("game");
    initGame();
  });

  // Pausar jogo
  pauseBtn.addEventListener("click", () => {
    changeScreen("pause");
    stopTimer();
  });

  // Retomar jogo
  resumeBtn.addEventListener("click", () => {
    changeScreen("game");
    startTimer();
    gameLoop();
  });

  // Reiniciar jogo
  restartBtn.addEventListener("click", () => {
    changeScreen("game");
    initGame();
  });

  // Sair do jogo
  exitBtn.addEventListener("click", () => {
    changeScreen("start");
  });

  // Jogar novamente
  playAgainBtn.addEventListener("click", () => {
    changeScreen("game");
    initGame();
  });

  // Mudar dificuldade
  changeDifficultyBtn.addEventListener("click", () => {
    changeScreen("start");
  });

  // Voltar ao menu
  exitToMenuBtn.addEventListener("click", () => {
    changeScreen("start");
  });

  // Verificar resposta
  submitAnswerBtn.addEventListener("click", checkAnswer);

  // Fechar modal
  closeModalBtn.addEventListener("click", closeChallengeModal);

  // Permitir Enter para enviar resposta
  challengeAnswer.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      checkAnswer();
    }
  });

  // Controles de teclado
  window.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    // Tecla E para interagir com desafios
    if (e.key === "e" || e.key === "E") {
      if (nearbyChallenge && !nearbyChallenge.solved) {
        openChallengeModal(nearbyChallenge);
      }
    }

    // Tecla ESC para pausar/fechar modal
    if (e.key === "Escape") {
      if (challengeModal.classList.contains("visible")) {
        closeChallengeModal();
      } else if (gameState.screen === "game") {
        changeScreen("pause");
        stopTimer();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
  });

  // Inicializar
  changeScreen("start");

  // Selecionar opções padrão
  difficultyButtons.forEach((btn) => {
    if (btn.dataset.difficulty === gameState.difficulty) {
      btn.classList.add("selected");
    }
  });

  // Ajustar canvas quando a janela for redimensionada
  window.addEventListener("resize", () => {
    if (gameState.screen === "game") {
      setupCanvas();
      room = new Room(); // Recriar sala com novas dimensões
      player.x = canvas.width / 2 - player.width / 2;
      player.y = canvas.height / 2 - player.height / 2;
    }
  });
});
