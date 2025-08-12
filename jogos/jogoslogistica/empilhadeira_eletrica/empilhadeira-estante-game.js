class EmpilhadeiraEstanteGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    if (!this.canvas) {
      console.error("Canvas não encontrado!");
      return;
    }

    this.ctx = this.canvas.getContext("2d");
    this.canvas.width = 800;
    this.canvas.height = 400;

    // Estado do jogo
    this.gameState = "playing";
    this.currentTask = 0;
    this.tasks = [
      { item: "Televisores", shelf: 0, level: 2, color: "#4169E1" },
      { item: "Notebooks", shelf: 1, level: 1, color: "#32CD32" },
      { item: "Smartphones", shelf: 2, level: 0, color: "#FF69B4" },
    ];

    this.player = {
      x: 50,
      y: 320, // DESCEI UM POUCO O JOGADOR (antes era 280)
      width: 80,
      height: 60,
      speed: 4,
      forkHeight: 0,
      maxForkHeight: 160, // AUMENTEI O ALCANCE DO GARFO (antes 120)
      forkSpeed: 3,
      hasBox: false,
      carriedBox: null,
    };

    this.boxes = [
      {
        x: 100,
        y: 320,
        width: 30,
        height: 30,
        type: "Televisores",
        color: "#4169E1",
        placed: false,
      },
      {
        x: 150,
        y: 320,
        width: 30,
        height: 30,
        type: "Notebooks",
        color: "#32CD32",
        placed: false,
      },
      {
        x: 200,
        y: 320,
        width: 30,
        height: 30,
        type: "Smartphones",
        color: "#FF69B4",
        placed: false,
      },
    ];

    this.shelves = [
      { x: 400, y: 200, width: 80, height: 150, levels: 3 },
      { x: 500, y: 200, width: 80, height: 150, levels: 3 },
      { x: 600, y: 200, width: 80, height: 150, levels: 3 },
    ];

    this.keys = {};
    this.particles = [];
    this.sparkles = [];

    this.setupEventListeners();
    this.updateGameInfo();
    this.gameLoop();
  }

  setupEventListeners() {
    // Garantir que o canvas pode receber foco
    this.canvas.tabIndex = 0;
    this.canvas.focus();

    document.addEventListener("keydown", (e) => {
      this.keys[e.key] = true;

      if (e.key === " ") {
        e.preventDefault();
        this.handleAction();
        this.createSparkles(
          this.player.x + this.player.width / 2,
          this.player.y + this.player.height / 2
        );
      }

      // Prevenir comportamento padrão das setas
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
    });

    document.addEventListener("keyup", (e) => {
      this.keys[e.key] = false;
    });

    // ESC para voltar ao menu
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        window.location.href = "index.html";
      }
    });
  }

  updateGameInfo() {
    document.getElementById("game-title").textContent =
      "Empilhadeira Elétrica - Posicionamento em Estantes";
    document.getElementById("game-description").textContent =
      "Use a empilhadeira para posicionar os produtos nas estantes corretas";
    this.updateStatus();
  }

  updateStatus() {
    if (this.currentTask < this.tasks.length) {
      const task = this.tasks[this.currentTask];
      document.getElementById("status-text").textContent = `Tarefa ${
        this.currentTask + 1
      }/${this.tasks.length}: Coloque ${task.item} na Estante ${
        task.shelf + 1
      }, Nível ${task.level + 1}`;
    } else {
      document.getElementById("status-text").textContent =
        "✅ Todas as tarefas concluídas!";
    }
  }

  handleInput() {
    if (this.gameState !== "playing") return;

    let newX = this.player.x;
    let newY = this.player.y;
    let newForkHeight = this.player.forkHeight;
    let moved = false;

    // Movimento horizontal
    if (this.keys["ArrowLeft"]) {
      newX -= this.player.speed;
      moved = true;
      this.createMovementParticles(
        this.player.x,
        this.player.y + this.player.height
      );
    }
    if (this.keys["ArrowRight"]) {
      newX += this.player.speed;
      moved = true;
      this.createMovementParticles(
        this.player.x + this.player.width,
        this.player.y + this.player.height
      );
    }

    // Movimento vertical (apenas quando não está controlando o garfo)
    if (
      this.keys["ArrowUp"] &&
      (this.keys["ArrowLeft"] || this.keys["ArrowRight"])
    ) {
      newY -= this.player.speed;
      moved = true;
    }
    if (
      this.keys["ArrowDown"] &&
      (this.keys["ArrowLeft"] || this.keys["ArrowRight"])
    ) {
      newY += this.player.speed;
      moved = true;
    }

    // Controle da altura do garfo (seta para cima/baixo quando não está se movendo horizontalmente)
    if (
      this.keys["ArrowUp"] &&
      !this.keys["ArrowLeft"] &&
      !this.keys["ArrowRight"]
    ) {
      newForkHeight = Math.min(
        this.player.maxForkHeight,
        newForkHeight + this.player.forkSpeed
      );
      this.createForkParticles();
    }
    if (
      this.keys["ArrowDown"] &&
      !this.keys["ArrowLeft"] &&
      !this.keys["ArrowRight"]
    ) {
      newForkHeight = Math.max(0, newForkHeight - this.player.forkSpeed);
      this.createForkParticles();
    }

    // Limites da tela
    newX = Math.max(0, Math.min(this.canvas.width - this.player.width, newX));
    newY = Math.max(
      200,
      Math.min(this.canvas.height - this.player.height, newY)
    );

    this.player.x = newX;
    this.player.y = newY;
    this.player.forkHeight = newForkHeight;
    this.player.x = newX;
    this.player.y = newY;
    this.player.forkHeight = newForkHeight;

    // Move a caixa junto se estiver carregando
    if (this.player.hasBox && this.player.carriedBox) {
      this.player.carriedBox.x = this.player.x + this.player.width - 20;
      this.player.carriedBox.y =
        this.player.y - this.player.forkHeight - this.player.carriedBox.height;
    }
  }

  createMovementParticles(x, y) {
    for (let i = 0; i < 3; i++) {
      this.particles.push({
        x: x + Math.random() * 20 - 10,
        y: y + Math.random() * 10,
        vx: Math.random() * 4 - 2,
        vy: Math.random() * 2 - 1,
        life: 30,
        maxLife: 30,
        color: `hsl(${Math.random() * 60 + 30}, 70%, 60%)`,
      });
    }
  }

  createForkParticles() {
    const forkY = this.player.y - this.player.forkHeight;
    this.particles.push({
      x: this.player.x + this.player.width - 10,
      y: forkY,
      vx: Math.random() * 2 - 1,
      vy: Math.random() * 2 - 1,
      life: 20,
      maxLife: 20,
      color: "#00d4ff",
    });
  }

  createSparkles(x, y) {
    for (let i = 0; i < 8; i++) {
      this.sparkles.push({
        x: x,
        y: y,
        vx: Math.random() * 6 - 3,
        vy: Math.random() * 6 - 3,
        life: 40,
        maxLife: 40,
        size: Math.random() * 4 + 2,
        color: `hsl(${Math.random() * 60 + 180}, 80%, 70%)`,
      });
    }
  }

  updateParticles() {
    // Atualizar partículas de movimento
    this.particles = this.particles.filter((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life--;
      particle.vy += 0.1; // gravidade
      return particle.life > 0;
    });

    // Atualizar sparkles
    this.sparkles = this.sparkles.filter((sparkle) => {
      sparkle.x += sparkle.vx;
      sparkle.y += sparkle.vy;
      sparkle.life--;
      sparkle.vx *= 0.98;
      sparkle.vy *= 0.98;
      return sparkle.life > 0;
    });
  }

  handleAction() {
    if (this.gameState !== "playing") return;

    if (!this.player.hasBox) {
      // Tentar pegar uma caixa
      const nearbyBox = this.findNearbyBox();
      if (nearbyBox && !nearbyBox.placed && this.player.forkHeight <= 10) {
        this.player.hasBox = true;
        this.player.carriedBox = nearbyBox;
        this.createSparkles(
          nearbyBox.x + nearbyBox.width / 2,
          nearbyBox.y + nearbyBox.height / 2
        );
      }
    } else {
      // Tentar colocar a caixa na estante
      const targetShelf = this.findTargetShelf();
      if (targetShelf !== null) {
        this.placeBox(targetShelf);
      }
    }
  }

  findNearbyBox() {
    for (let box of this.boxes) {
      if (!box.placed) {
        const distance = Math.abs(this.player.x + this.player.width - box.x);
        if (distance < 50) {
          return box;
        }
      }
    }
    return null;
  }

  findTargetShelf() {
    const task = this.tasks[this.currentTask];
    if (!task) return null;

    const shelf = this.shelves[task.shelf];
    const shelfCenterX = shelf.x + shelf.width / 2;
    const playerCenterX = this.player.x + this.player.width / 2;

    // Verificar se está próximo da estante correta
    if (Math.abs(playerCenterX - shelfCenterX) < 40) {
      const levelY = shelf.y + shelf.height - (task.level + 1) * 50;
      const forkY = this.player.y - this.player.forkHeight;

      // Verificar se o garfo está na altura correta
      if (Math.abs(forkY - levelY) < 30) {
        return task.shelf;
      }
    }

    return null;
  }

  placeBox(shelfIndex) {
    const task = this.tasks[this.currentTask];
    const shelf = this.shelves[shelfIndex];

    // Verificar se é a caixa correta
    if (this.player.carriedBox.type === task.item) {
      // Posicionar a caixa na estante
      this.player.carriedBox.x =
        shelf.x + shelf.width / 2 - this.player.carriedBox.width / 2;
      this.player.carriedBox.y =
        shelf.y +
        shelf.height -
        (task.level + 1) * 50 -
        this.player.carriedBox.height;
      this.player.carriedBox.placed = true;

      // Criar efeito de sucesso
      this.createSparkles(
        this.player.carriedBox.x + this.player.carriedBox.width / 2,
        this.player.carriedBox.y + this.player.carriedBox.height / 2
      );

      this.player.hasBox = false;
      this.player.carriedBox = null;
      this.currentTask++;

      if (this.currentTask >= this.tasks.length) {
        this.completeGame();
      } else {
        this.updateStatus();
      }
    } else {
      // Posicionamento incorreto - mostrar feedback
      this.showError("Caixa incorreta! Verifique a tarefa atual.");
    }
  }

  showError(message) {
    document.getElementById("status-text").textContent = `❌ ${message}`;
    setTimeout(() => {
      this.updateStatus();
    }, 2000);
  }

  completeGame() {
    this.gameState = "completed";
    document.getElementById("status-text").textContent =
      "✅ Missão Concluída! Pressione ESC para voltar ao menu";

    // Criar celebração com partículas
    for (let i = 0; i < 50; i++) {
      this.sparkles.push({
        x: this.canvas.width / 2,
        y: this.canvas.height / 2,
        vx: Math.random() * 10 - 5,
        vy: Math.random() * 10 - 5,
        life: 60,
        maxLife: 60,
        size: Math.random() * 6 + 3,
        color: `hsl(${Math.random() * 360}, 80%, 70%)`,
      });
    }

    setTimeout(() => {
      if (
        confirm(
          "Parabéns! Você completou a simulação. Deseja voltar ao menu principal?"
        )
      ) {
        window.location.href = "../../../index.html";
      }
    }, 1000);
  }

  draw() {
    // Limpar canvas com gradiente
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, "#1a1a2e");
    gradient.addColorStop(0.5, "#16213e");
    gradient.addColorStop(1, "#0f0f23");
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Desenhar fundo do chão com textura
    const floorGradient = this.ctx.createLinearGradient(
      0,
      200,
      0,
      this.canvas.height
    );
    floorGradient.addColorStop(0, "#8B4513");
    floorGradient.addColorStop(1, "#654321");
    this.ctx.fillStyle = floorGradient;
    this.ctx.fillRect(0, 200, this.canvas.width, this.canvas.height - 200);

    // Adicionar linhas de grade no chão
    this.ctx.strokeStyle = "rgba(139, 69, 19, 0.3)";
    this.ctx.lineWidth = 1;
    for (let i = 0; i < this.canvas.width; i += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(i, 200);
      this.ctx.lineTo(i, this.canvas.height);
      this.ctx.stroke();
    }

    // Desenhar estantes com sombras
    this.shelves.forEach((shelf, index) => {
      this.drawShelfEnhanced(shelf, index);
    });

    // Desenhar caixas não carregadas
    this.boxes.forEach((box) => {
      if (!this.player.hasBox || this.player.carriedBox !== box) {
        this.drawBoxEnhanced(box);
      }
    });

    // Desenhar empilhadeira
    this.drawPlayerEnhanced();

    // Desenhar caixa carregada (se houver)
    if (this.player.hasBox && this.player.carriedBox) {
      this.drawBoxEnhanced(this.player.carriedBox);
    }

    // Desenhar partículas
    this.drawParticles();

    // Desenhar indicadores
    this.drawIndicatorsEnhanced();
  }

  drawShelfEnhanced(shelf, index) {
    // Sombra da estante
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    this.ctx.fillRect(shelf.x + 5, shelf.y + 5, shelf.width, shelf.height);

    // Estrutura da estante com gradiente
    const shelfGradient = this.ctx.createLinearGradient(
      shelf.x,
      0,
      shelf.x + shelf.width,
      0
    );
    shelfGradient.addColorStop(0, "#C0C0C0");
    shelfGradient.addColorStop(0.5, "#A0A0A0");
    shelfGradient.addColorStop(1, "#808080");
    this.ctx.fillStyle = shelfGradient;
    this.ctx.fillRect(shelf.x, shelf.y, shelf.width, shelf.height);

    // Borda com efeito 3D
    this.ctx.strokeStyle = "#E0E0E0";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(shelf.x, shelf.y, shelf.width, shelf.height);

    this.ctx.strokeStyle = "#606060";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(
      shelf.x + 1,
      shelf.y + 1,
      shelf.width - 2,
      shelf.height - 2
    );

    // Prateleiras com efeito 3D
    for (let level = 0; level < shelf.levels; level++) {
      const y = shelf.y + shelf.height - (level + 1) * 50;

      // Prateleira principal
      const levelGradient = this.ctx.createLinearGradient(0, y - 5, 0, y + 5);
      levelGradient.addColorStop(0, "#E0E0E0");
      levelGradient.addColorStop(0.5, "#C0C0C0");
      levelGradient.addColorStop(1, "#A0A0A0");
      this.ctx.fillStyle = levelGradient;
      this.ctx.fillRect(shelf.x, y - 5, shelf.width, 10);

      // Borda da prateleira
      this.ctx.strokeStyle = "#F0F0F0";
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(shelf.x, y - 5, shelf.width, 10);

      // Números dos níveis com efeito neon
      this.ctx.fillStyle = "#00d4ff";
      this.ctx.font = "bold 14px Arial";
      this.ctx.textAlign = "center";
      this.ctx.shadowColor = "#00d4ff";
      this.ctx.shadowBlur = 5;
      this.ctx.fillText((level + 1).toString(), shelf.x - 20, y + 5);
      this.ctx.shadowBlur = 0;
    }

    // Label da estante com efeito neon
    this.ctx.fillStyle = "#00d4ff";
    this.ctx.font = "bold 16px Arial";
    this.ctx.textAlign = "center";
    this.ctx.shadowColor = "#00d4ff";
    this.ctx.shadowBlur = 8;
    this.ctx.fillText(
      `Estante ${index + 1}`,
      shelf.x + shelf.width / 2,
      shelf.y - 15
    );
    this.ctx.shadowBlur = 0;
  }

  drawPlayerEnhanced() {
    // Sombra da empilhadeira
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    this.ctx.fillRect(
      this.player.x + 5,
      this.player.y + 5,
      this.player.width,
      this.player.height
    );

    // Corpo da empilhadeira com gradiente
    const bodyGradient = this.ctx.createLinearGradient(
      this.player.x,
      0,
      this.player.x + this.player.width,
      0
    );
    bodyGradient.addColorStop(0, "#FF6B47");
    bodyGradient.addColorStop(0.5, "#FF4500");
    bodyGradient.addColorStop(1, "#CC3500");
    this.ctx.fillStyle = bodyGradient;
    this.ctx.fillRect(
      this.player.x,
      this.player.y,
      this.player.width,
      this.player.height
    );

    // Borda com efeito 3D
    this.ctx.strokeStyle = "#FF8C69";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(
      this.player.x,
      this.player.y,
      this.player.width,
      this.player.height
    );

    this.ctx.strokeStyle = "#B22222";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(
      this.player.x + 1,
      this.player.y + 1,
      this.player.width - 2,
      this.player.height - 2
    );

    // Mastro com gradiente
    const mastGradient = this.ctx.createLinearGradient(
      0,
      this.player.y - 100,
      0,
      this.player.y
    );
    mastGradient.addColorStop(0, "#A0A0A0");
    mastGradient.addColorStop(1, "#606060");
    this.ctx.fillStyle = mastGradient;
    this.ctx.fillRect(
      this.player.x + this.player.width - 15,
      this.player.y - 100,
      10,
      100
    );

    // Borda do mastro
    this.ctx.strokeStyle = "#C0C0C0";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(
      this.player.x + this.player.width - 15,
      this.player.y - 100,
      10,
      100
    );

    // Garfo com efeito metálico
    const forkY = this.player.y - this.player.forkHeight;
    const forkGradient = this.ctx.createLinearGradient(
      0,
      forkY - 5,
      0,
      forkY + 5
    );
    forkGradient.addColorStop(0, "#808080");
    forkGradient.addColorStop(0.5, "#606060");
    forkGradient.addColorStop(1, "#404040");
    this.ctx.fillStyle = forkGradient;
    this.ctx.fillRect(
      this.player.x + this.player.width - 20,
      forkY - 5,
      25,
      10
    );

    // Borda do garfo
    this.ctx.strokeStyle = "#A0A0A0";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(
      this.player.x + this.player.width - 20,
      forkY - 5,
      25,
      10
    );

    // Rodas com efeito 3D
    this.ctx.fillStyle = "#2F4F4F";
    this.ctx.beginPath();
    this.ctx.arc(
      this.player.x + 20,
      this.player.y + this.player.height + 5,
      12,
      0,
      2 * Math.PI
    );
    this.ctx.fill();

    this.ctx.strokeStyle = "#4F6F6F";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(
      this.player.x + this.player.width - 20,
      this.player.y + this.player.height + 5,
      12,
      0,
      2 * Math.PI
    );
    this.ctx.fill();
    this.ctx.stroke();

    // Detalhes das rodas
    this.ctx.fillStyle = "#1F3F3F";
    this.ctx.beginPath();
    this.ctx.arc(
      this.player.x + 20,
      this.player.y + this.player.height + 5,
      6,
      0,
      2 * Math.PI
    );
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.arc(
      this.player.x + this.player.width - 20,
      this.player.y + this.player.height + 5,
      6,
      0,
      2 * Math.PI
    );
    this.ctx.fill();
  }

  drawBoxEnhanced(box) {
    // Sombra da caixa
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    this.ctx.fillRect(box.x + 3, box.y + 3, box.width, box.height);

    // Caixa com gradiente
    const boxGradient = this.ctx.createLinearGradient(
      box.x,
      box.y,
      box.x + box.width,
      box.y + box.height
    );
    boxGradient.addColorStop(0, box.color);
    boxGradient.addColorStop(1, this.darkenColor(box.color, 0.3));
    this.ctx.fillStyle = boxGradient;
    this.ctx.fillRect(box.x, box.y, box.width, box.height);

    // Borda com efeito 3D
    this.ctx.strokeStyle = this.lightenColor(box.color, 0.3);
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(box.x, box.y, box.width, box.height);

    this.ctx.strokeStyle = this.darkenColor(box.color, 0.5);
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(box.x + 1, box.y + 1, box.width - 2, box.height - 2);

    // Label do produto com efeito
    this.ctx.fillStyle = "#FFF";
    this.ctx.font = "bold 10px Arial";
    this.ctx.textAlign = "center";
    this.ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    this.ctx.shadowBlur = 2;
    this.ctx.fillText(
      box.type.substring(0, 3),
      box.x + box.width / 2,
      box.y + box.height / 2 + 3
    );
    this.ctx.shadowBlur = 0;
  }

  drawParticles() {
    // Desenhar partículas de movimento
    this.particles.forEach((particle) => {
      const alpha = particle.life / particle.maxLife;
      this.ctx.fillStyle = particle.color
        .replace(")", `, ${alpha})`)
        .replace("hsl", "hsla");
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, 2, 0, 2 * Math.PI);
      this.ctx.fill();
    });

    // Desenhar sparkles
    this.sparkles.forEach((sparkle) => {
      const alpha = sparkle.life / sparkle.maxLife;
      this.ctx.fillStyle = sparkle.color
        .replace(")", `, ${alpha})`)
        .replace("hsl", "hsla");
      this.ctx.beginPath();
      this.ctx.arc(sparkle.x, sparkle.y, sparkle.size * alpha, 0, 2 * Math.PI);
      this.ctx.fill();
    });
  }

  drawIndicatorsEnhanced() {
    // Indicador de altura do garfo com design moderno
    const indicatorGradient = this.ctx.createLinearGradient(10, 10, 10, 40);
    indicatorGradient.addColorStop(0, "rgba(0, 212, 255, 0.2)");
    indicatorGradient.addColorStop(1, "rgba(0, 212, 255, 0.1)");
    this.ctx.fillStyle = indicatorGradient;
    this.ctx.fillRect(10, 10, 220, 35);

    this.ctx.strokeStyle = "#00d4ff";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(10, 10, 220, 35);

    this.ctx.fillStyle = "#00d4ff";
    this.ctx.font = "bold 14px Arial";
    this.ctx.textAlign = "left";
    this.ctx.shadowColor = "#00d4ff";
    this.ctx.shadowBlur = 5;
    this.ctx.fillText(
      `Altura do Garfo: ${Math.round(this.player.forkHeight)}px`,
      20,
      32
    );
    this.ctx.shadowBlur = 0;

    // Indicador de ação quando próximo de uma caixa
    if (!this.player.hasBox) {
      const nearbyBox = this.findNearbyBox();
      if (nearbyBox && this.player.forkHeight <= 10) {
        this.ctx.fillStyle = "#ffff00";
        this.ctx.font = "bold 14px Arial";
        this.ctx.textAlign = "center";
        this.ctx.shadowColor = "#ffff00";
        this.ctx.shadowBlur = 8;
        this.ctx.fillText(
          "ESPAÇO para pegar",
          this.player.x + this.player.width / 2,
          this.player.y - 15
        );
        this.ctx.shadowBlur = 0;
      }
    }

    // Indicador de posicionamento na estante
    if (this.player.hasBox) {
      const targetShelf = this.findTargetShelf();
      if (targetShelf !== null) {
        this.ctx.fillStyle = "#00ff00";
        this.ctx.font = "bold 14px Arial";
        this.ctx.textAlign = "center";
        this.ctx.shadowColor = "#00ff00";
        this.ctx.shadowBlur = 8;
        this.ctx.fillText(
          "ESPAÇO para colocar",
          this.player.x + this.player.width / 2,
          this.player.y - 15
        );
        this.ctx.shadowBlur = 0;
      }
    }
  }

  // Funções auxiliares para cores
  darkenColor(color, factor) {
    const hex = color.replace("#", "");
    const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - factor));
    const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - factor));
    const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - factor));
    return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
  }

  lightenColor(color, factor) {
    const hex = color.replace("#", "");
    const r = Math.min(255, parseInt(hex.substr(0, 2), 16) * (1 + factor));
    const g = Math.min(255, parseInt(hex.substr(2, 2), 16) * (1 + factor));
    const b = Math.min(255, parseInt(hex.substr(4, 2), 16) * (1 + factor));
    return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
  }

  gameLoop() {
    this.handleInput();
    this.updateParticles();
    this.draw();

    if (this.gameState === "playing") {
      requestAnimationFrame(() => this.gameLoop());
    }
  }
}

// Inicializar o jogo quando o script for carregado
new EmpilhadeiraEstanteGame();
